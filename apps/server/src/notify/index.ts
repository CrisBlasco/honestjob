// Notificaciones "te toca" del juego asíncrono: Web Push (RFC 8291/8292) con email de respaldo (Resend).
//
// REGLA DE ORO (no negociable): el cuerpo de las notificaciones NUNCA lleva información oculta — ni roles,
// ni tajadas, ni alijo, ni respuestas del recon, ni quién es buitre. Solo mensajes genéricos ("te toca el
// recon", "amanece", "tienes una propuesta", "fin de la partida") + roomCode + nº de ronda + enlace a la sala.
//
// Los disparadores viven en el Durable Object (ver notifyTransitions): comparan el estado ANTES/DESPUÉS de
// cada avance y emiten UNA notificación por transición de ventana.

import type { D1Database } from "@cloudflare/workers-types";
import type { RoomState } from "@repo/rules";
import { type EmailSender, selectEmailSender } from "../auth/email";
import {
  deletePushSubscriptionsByEndpoint,
  findUserById,
  listPushSubscriptionsByUser,
} from "../auth/repository";
import { type VapidKeys, readVapidKeys, sendWebPush } from "./push";

/** Tipos de aviso. Cada uno mapea a un copy corto SIN secretos (ver `buildNotification`). */
export type NotificationKind = "night" | "day" | "recruitment" | "finished";

/** La forma que viaja al cliente (push) o al email: título, cuerpo y enlace. Sin secretos. */
export interface Notification {
  title: string;
  body: string;
  url: string;
}

/** Subconjunto del `Env` que necesitan las notificaciones (desacoplado del Worker). */
export interface NotifyEnv {
  DB: D1Database;
  APP_URL: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}

/** `waitUntil` para no bloquear la respuesta; aceptamos cualquier contexto que lo ofrezca. */
export interface WaitUntilCtx {
  waitUntil(promise: Promise<unknown>): void;
}

/**
 * Construye el contenido de un aviso SIN secretos. El copy es corto y genérico; lo único específico es el
 * `roomCode`, la ronda y el enlace a la sala. Un test asegura que nunca aparecen role/cut/stash/correctIndex.
 */
export function buildNotification(
  kind: NotificationKind,
  args: { roomCode: string; round: number; appUrl: string },
): Notification {
  const url = `${args.appUrl}/room/${args.roomCode}/play`;
  switch (kind) {
    case "night":
      return {
        title: "Nueva noche en An Honest Job",
        body: `Te toca preparar el golpe (ronda ${args.round}).`,
        url,
      };
    case "day":
      return {
        title: "Amanece en An Honest Job",
        body: `Entra a ver qué pasó anoche y al ajuste de cuentas (ronda ${args.round}).`,
        url,
      };
    case "recruitment":
      return {
        title: "Tienes una propuesta",
        body: "Hay algo esperándote en la sala. Entra para responder.",
        url,
      };
    case "finished":
      return {
        title: "Fin de la partida",
        body: "La partida ha terminado. Entra a ver el expediente.",
        url,
      };
  }
}

/** El `payload` JSON (bytes) que viaja cifrado por push; lo lee el service worker del front. Sin secretos. */
function notificationPayloadBytes(notif: Notification): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(notif));
}

/**
 * Avisa a UN usuario: intenta todas sus suscripciones push (purga las muertas 404/410); si no tenía
 * ninguna o todas fallaron, y el usuario tiene `emailOptIn=1`, manda el email de respaldo. Los bots (userId
 * aleatorio sin fila en `User` ni suscripción) no encuentran nada → no hace ruido, que es lo correcto.
 */
export async function notifyUser(
  env: NotifyEnv,
  userId: string,
  notif: Notification,
  deps?: { vapid?: VapidKeys | null; fetchImpl?: typeof fetch; emailSender?: EmailSender },
): Promise<void> {
  const vapid = deps?.vapid !== undefined ? deps.vapid : readVapidKeys(env);
  const subscriptions = (await listPushSubscriptionsByUser(env.DB, userId)).results;

  let delivered = false;
  if (vapid && subscriptions.length > 0) {
    const payload = notificationPayloadBytes(notif);
    for (const sub of subscriptions) {
      try {
        const status = await sendWebPush(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          payload,
          vapid,
          { fetchImpl: deps?.fetchImpl },
        );
        if (status === 404 || status === 410) {
          await deletePushSubscriptionsByEndpoint(env.DB, sub.endpoint);
        } else if (status >= 200 && status < 300) {
          delivered = true;
        }
      } catch {
        // Un fallo de red/cifrado en un dispositivo no debe tumbar el resto ni la respuesta del DO.
      }
    }
  }

  if (delivered) return;

  // Respaldo por email: SIEMPRE que el push no llegó y el usuario existe en D1 (los bots no existen → no
  // se envía). El email es el respaldo permanente, NO opcional (decidido 2026-10-29); lo único opt-in es
  // activar las push. Como va tras `if (delivered) return`, solo cae al email cuando el push no llegó.
  const user = await findUserById(env.DB, userId);
  if (!user) return;
  const sender = deps?.emailSender ?? selectEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM);
  try {
    await sender.sendNotification({
      to: user.email,
      title: notif.title,
      body: notif.body,
      url: notif.url,
    });
  } catch {
    // El respaldo es best-effort; no propagamos el error al DO.
  }
}

/** Difunde el mismo aviso a varios usuarios (p. ej. todos los vivos). */
export async function notifyUsers(
  env: NotifyEnv,
  userIds: string[],
  notif: Notification,
  deps?: { vapid?: VapidKeys | null; fetchImpl?: typeof fetch; emailSender?: EmailSender },
): Promise<void> {
  // Deps compartidas (una sola lectura de VAPID) para no releer los secretos por usuario.
  const vapid = deps?.vapid !== undefined ? deps.vapid : readVapidKeys(env);
  await Promise.all(userIds.map((id) => notifyUser(env, id, notif, { ...deps, vapid })));
}

// ----------------------------------------------------------------------------
// Disparadores: una notificación por transición de ventana.
// ----------------------------------------------------------------------------

const alive = (state: RoomState): RoomState["players"] =>
  state.players.filter((p) => p.status === "alive");

const userIdsOf = (players: RoomState["players"]): string[] => players.map((p) => p.userId);

/** `true` cuando se acaba de ABRIR la noche en su paso inicial de recon (noche nueva jugable). */
function openedNight(before: RoomState, after: RoomState): boolean {
  const wasNightRecon = before.phase === "night" && before.step === "recon";
  const isNightRecon = after.phase === "night" && after.step === "recon";
  // Noche nueva = pasamos a (night, recon) viniendo de otra ventana, o cambió la ronda.
  return isNightRecon && (!wasNightRecon || before.round !== after.round);
}

/** `true` cuando se acaba de ABRIR el día (amanecer). */
function openedDay(before: RoomState, after: RoomState): boolean {
  const wasDayDawn = before.phase === "day" && before.step === "amanecer";
  const isDayDawn = after.phase === "day" && after.step === "amanecer";
  return isDayDawn && !wasDayDawn;
}

/** El `targetId` de la oferta de reclutamiento pendiente, o `null` si no la hay. */
function pendingRecruitmentTarget(state: RoomState): string | null {
  const r = state.heist?.recruitment;
  return r && r.response === "pending" ? r.targetId : null;
}

/** `userId` de un jugador por su `id` interno; `null` si no está (no debería pasar). */
function userIdForPlayer(state: RoomState, playerId: string): string | null {
  return state.players.find((p) => p.id === playerId)?.userId ?? null;
}

/**
 * Compara el estado ANTES/DESPUÉS de un avance (sea por acción o por alarma) y emite las notificaciones de
 * las transiciones que hayan ocurrido. Idempotente por transición: se llama una vez por avance.
 */
export async function notifyTransitions(
  env: NotifyEnv,
  before: RoomState,
  after: RoomState,
  deps?: { vapid?: VapidKeys | null; fetchImpl?: typeof fetch; emailSender?: EmailSender },
): Promise<void> {
  const appUrl = env.APP_URL;
  const code = after.code;
  const vapid = deps?.vapid !== undefined ? deps.vapid : readVapidKeys(env);
  const sharedDeps = { ...deps, vapid };

  const tasks: Promise<void>[] = [];

  if (openedNight(before, after)) {
    tasks.push(
      notifyUsers(
        env,
        userIdsOf(alive(after)),
        buildNotification("night", { roomCode: code, round: after.round, appUrl }),
        sharedDeps,
      ),
    );
  }

  if (openedDay(before, after)) {
    tasks.push(
      notifyUsers(
        env,
        userIdsOf(alive(after)),
        buildNotification("day", { roomCode: code, round: after.round, appUrl }),
        sharedDeps,
      ),
    );
  }

  // Oferta de reclutamiento NUEVA: antes no había pendiente, ahora sí (y para otro target).
  const beforeTarget = pendingRecruitmentTarget(before);
  const afterTarget = pendingRecruitmentTarget(after);
  if (afterTarget && afterTarget !== beforeTarget) {
    const userId = userIdForPlayer(after, afterTarget);
    if (userId) {
      tasks.push(
        notifyUser(
          env,
          userId,
          buildNotification("recruitment", { roomCode: code, round: after.round, appUrl }),
          sharedDeps,
        ),
      );
    }
  }

  // Fin de partida: avisa a TODOS los jugadores (vivos y caídos).
  if (before.phase !== "finished" && after.phase === "finished") {
    tasks.push(
      notifyUsers(
        env,
        userIdsOf(after.players),
        buildNotification("finished", { roomCode: code, round: after.round, appUrl }),
        sharedDeps,
      ),
    );
  }

  await Promise.all(tasks);
}
