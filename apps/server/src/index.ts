import type { D1Database, Fetcher } from "@cloudflare/workers-types";
import {
  ALL_TIME_SEASON,
  type ClientAction,
  DEV_PHASE_DURATION_PRESET,
  PHASE_DURATION_PRESETS,
  type PlayerStatsView,
  RANKING_MIN_GAMES,
  type RankingSelfLine,
  type RankingView,
  type ReconMinigame,
  clientAction,
  completeProfileInput,
  reconMinigame,
  requestLinkInput,
} from "@repo/contract";
import {
  type RoomState,
  addPlayer,
  advance,
  advanceStep,
  assignRoles,
  createRoom,
  deriveGameResults,
  minPlayersFor,
  openRecon,
  recordCodeLockFinish,
  recordCodeLockGuess,
  recordCodeLockStart,
  recordCut,
  recordDawnAck,
  recordGetawayFinish,
  recordGetawayStart,
  recordRecon,
  recordRecruitmentOffer,
  recordRecruitmentResponse,
  recordTipOff,
  recordVote,
  recordWatchTarget,
  removePlayer,
  serializeBoard,
  serializeFor,
  startGame,
  stepComplete,
} from "@repo/rules";
import { buildSessionCookie, clearSessionCookie, parseSessionCookie } from "./auth/cookies";
import { selectEmailSender } from "./auth/email";
import {
  consumeMagicLink,
  createUser,
  deleteMagicLinksByUser,
  deletePushSubscription,
  deletePushSubscriptionsByUser,
  deleteSession,
  deleteSessionsByUser,
  deleteUser,
  findMagicLink,
  findUserByEmail,
  findUserById,
  findValidSessionUserId,
  getRoomIndex,
  insertMagicLink,
  insertRoomIndex,
  insertSession,
  markEmailVerified,
  setRoomStatus,
  upsertPushSubscription,
} from "./auth/repository";
import { MAGIC_LINK_TTL_MS, SESSION_TTL_MS, generateToken, hashToken } from "./auth/tokens";
import { RoomChat } from "./chat/room-chat";
import { notifyTransitions } from "./notify";
import {
  type PlayerStatsRow,
  deleteGameResultsByUser,
  deletePlayerStatsByUser,
  getPlayerStats,
  getRanking,
  getRankingSelfLine,
  persistGameResults,
} from "./stats/repository";

export interface Env {
  GAME_ROOM: DurableObjectNamespace;
  DB: D1Database;
  APP_URL: string;
  /** Secreto: si falta, el correo cae al stub de consola (dev/test). */
  RESEND_API_KEY?: string;
  /** Remitente del correo (dominio verificado en Resend); opcional, usa el default de email.ts si falta. */
  EMAIL_FROM?: string;
  // --- Web Push (VAPID). Secretos (`wrangler secret put`); si falta alguno, push DESACTIVADO (solo email). ---
  /** Clave pública VAPID (base64url). `wrangler secret put VAPID_PUBLIC_KEY`. */
  VAPID_PUBLIC_KEY?: string;
  /** Clave privada VAPID (base64url). `wrangler secret put VAPID_PRIVATE_KEY`. */
  VAPID_PRIVATE_KEY?: string;
  /** Contacto del remitente VAPID (`mailto:...`). `wrangler secret put VAPID_SUBJECT`. */
  VAPID_SUBJECT?: string;
  /**
   * Static Assets: la SPA del front servida por el PROPIO Worker (mismo origen, sin dominio) en los
   * entornos remotos (dev/pro) que declaran `[assets]` en wrangler.toml. OPCIONAL a propósito: en local
   * (`wrangler dev`) y en los tests NO se monta — el front lo sirve Vite y aquí solo vive la API, así que
   * este binding queda `undefined` y el `fetch` cae al comportamiento de siempre ("honor-server: ok").
   */
  ASSETS?: Fetcher;
}

/**
 * El Worker de delante enruta: `/auth/*` (cuentas, magic link, sesión) y `/room/:code` (la sala, que
 * delega en su Durable Object). La identidad se resuelve SIEMPRE por cookie de sesión aquí; al DO solo
 * le llega un `userId` ya verificado (cabecera interna), nunca uno del cuerpo del cliente.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // `/auth/*` y `/room/:code` son A LA VEZ endpoints del Worker (llamadas de DATOS, fetch JSON) y rutas
    // de la SPA (NAVEGACIONES de página: /auth/verify del enlace mágico, /room/:code al entrar). Igual que
    // el proxy de Vite en dev local: una navegación (Accept: text/html) sirve la SPA; el resto es API.
    const isNavigation = (request.headers.get("Accept") ?? "").includes("text/html");

    if (!isNavigation) {
      if (url.pathname.startsWith("/auth/")) return handleAuth(request, env, url);
      // Ranking general y estadísticas por jugador: lecturas PÚBLICAS (sin sesión). El ranking usa la
      // sesión, si la hay, solo para añadir la "línea del jugador" (su posición propia).
      if (url.pathname === "/ranking") return handleRanking(request, env);
      const statsMatch = url.pathname.match(/^\/players\/([A-Za-z0-9_-]+)\/stats$/);
      if (statsMatch) return handlePlayerStats(env, statsMatch[1] as string);
      // Chat en vivo: upgrade a WebSocket en `/room/:code/ws` (conclave y ajuste). El resto por POST JSON.
      const wsMatch = url.pathname.match(/^\/room\/([A-Za-z0-9]+)\/ws$/);
      if (wsMatch && request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
        return handleRoomWs(request, env, wsMatch[1] as string);
      }
      // Vista PÚBLICA mínima de una sala por código (sin sesión): el nick del anfitrión, para la pantalla
      // de "unirse". No expone secretos (solo nick del host + estado); va antes del match genérico.
      const previewMatch = url.pathname.match(/^\/room\/([A-Za-z0-9]+)\/preview$/);
      if (previewMatch) return handleRoomPreview(env, previewMatch[1] as string);
      const match = url.pathname.match(/^\/room\/([A-Za-z0-9]+)/);
      if (match) return handleRoom(request, env, match[1] as string);
    }

    // Sin API que atender. Si este entorno monta la SPA (dev/pro con `[assets]`), la servimos nosotros
    // (mismo origen): las navegaciones a rutas de cliente van al index.html; el resto, al asset pedido.
    // Los ficheros estáticos (JS/CSS/íconos) ya los sirve la plataforma antes de llegar aquí.
    if (env.ASSETS) {
      // Páginas estáticas PROPIAS (no son rutas de la SPA): se sirven tal cual, sin reescribir al shell.
      // P. ej. la guía bilingüe "Cómo se juega" vive como asset independiente en /como-se-juega(.html).
      // Normalizamos barra final y extensión, y pedimos la ruta "limpia"; si el manejo de assets la sirviera
      // con extensión, caemos a `.html` (ambos son fetch directos al binding: no reentran en el Worker).
      const staticPage = url.pathname.replace(/\/+$/, "").replace(/\.html$/, "");
      if (staticPage === "/como-se-juega") {
        const clean = await env.ASSETS.fetch(new Request(new URL("/como-se-juega", url), request));
        if (clean.status !== 404) return clean;
        return env.ASSETS.fetch(new Request(new URL("/como-se-juega.html", url), request));
      }
      if (isNavigation) {
        // Pedimos la raíz `/` (no `/index.html`): el servidor de assets redirige (307) `/index.html`→`/`
        // por las URL "limpias", así que pedir el index directamente rebotaría. `/` devuelve el shell 200.
        return env.ASSETS.fetch(new Request(new URL("/", url), request));
      }
      return env.ASSETS.fetch(request);
    }

    // Local/test: aquí solo vive la API (el front lo sirve Vite). Comportamiento de siempre.
    return new Response("honor-server: ok", { status: 200 });
  },
} satisfies ExportedHandler<Env>;

// ----------------------------------------------------------------------------
// AUTH
// ----------------------------------------------------------------------------

async function handleAuth(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method;
  try {
    if (method === "POST" && path === "/auth/request-link") return await requestLink(request, env);
    if (method === "POST" && path === "/auth/complete-profile")
      return await completeProfile(request, env);
    if (method === "GET" && path === "/auth/verify") return await verify(url, env);
    if (method === "POST" && path === "/auth/logout") return await logout(request, env);
    if (method === "GET" && path === "/auth/me") return await me(request, env);
    if (method === "POST" && path === "/auth/account/delete")
      return await deleteAccount(request, env);
    if (method === "GET" && path === "/auth/config") return envConfig(env);
    if (method === "GET" && path === "/auth/push/key") return pushKey(env);
    if (method === "POST" && path === "/auth/push/subscribe")
      return await pushSubscribe(request, env);
    if (method === "POST" && path === "/auth/push/unsubscribe")
      return await pushUnsubscribe(request, env);
    return json({ error: "ruta no encontrada" }, 404);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "error de auth" }, 500);
  }
}

/**
 * Primer paso de TODO el onboarding (crear/unirse/login): email → magic link. NO crea la cuenta (eso pasa
 * al completar el perfil). Para que el enlace lleve siempre un `userId` (columna NOT NULL) sin crear la
 * cuenta, usamos el id existente o uno PROSPECTIVO. Anti-enumeración: responde igual exista o no la cuenta.
 */
async function requestLink(request: Request, env: Env): Promise<Response> {
  const parsed = requestLinkInput.safeParse(await request.json());
  if (!parsed.success) return json({ error: firstIssue(parsed.error) }, 400);
  const { email, roomCode } = parsed.data;

  const existing = await findUserByEmail(env.DB, email);
  const userId = existing?.id ?? crypto.randomUUID();
  const devLink = await issueMagicLink(env, { userId, email, roomCode: roomCode ?? null });
  return json({ ok: true, devLink }, 200);
}

/** Crea un magic link (24 h, un solo uso), lo envía por email y devuelve el enlace SOLO en dev (sin Resend). */
async function issueMagicLink(
  env: Env,
  args: { userId: string; email: string; roomCode: string | null },
): Promise<string | undefined> {
  const now = Date.now();
  const token = generateToken();
  const tokenHash = await hashToken(token);
  await insertMagicLink(env.DB, {
    tokenHash,
    userId: args.userId,
    email: args.email,
    roomCode: args.roomCode,
    expiresAt: now + MAGIC_LINK_TTL_MS,
  });
  const link = `${env.APP_URL}/auth/verify?token=${token}`;
  await selectEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM).sendMagicLink({
    to: args.email,
    link,
  });
  // En producción (con Resend) el enlace NUNCA vuelve al cliente; en dev sí, para poder testear.
  return env.RESEND_API_KEY ? undefined : link;
}

/**
 * Verifica el magic link. Bifurca SIN crear sesión para cuentas nuevas: hace un PEEK (sin consumir) y mira
 * si el email ya tiene cuenta. Existente → consume el enlace + sesión (directo a la sala). Nueva →
 * `needsProfile` (el cliente pide nick + términos y llama a `/auth/complete-profile` con el mismo token).
 */
async function verify(url: URL, env: Env): Promise<Response> {
  const token = url.searchParams.get("token");
  if (!token) return json({ error: "falta el token" }, 400);
  const now = Date.now();
  const tokenHash = await hashToken(token);

  const link = await findMagicLink(env.DB, tokenHash, now); // peek: aún no lo consumimos
  if (!link) return json({ error: "enlace caducado o ya usado" }, 400);

  const user = await findUserByEmail(env.DB, link.email);
  if (!user) {
    // Cuenta NUEVA: no consumimos el enlace ni abrimos sesión; el cliente completa el perfil con el token.
    return json({ needsProfile: true, roomCode: link.roomCode ?? undefined }, 200);
  }

  // Cuenta EXISTENTE: consumo atómico del enlace, email verificado y sesión → entra directo.
  const consumed = await consumeMagicLink(env.DB, tokenHash, now);
  if (!consumed) return json({ error: "enlace caducado o ya usado" }, 400);
  await markEmailVerified(env.DB, user.id);
  return sessionResponse(env, user.id, user.nickname, consumed.roomCode);
}

/**
 * Completa el perfil de una cuenta NUEVA tras verificar el email: consume el magic link (prueba de
 * propiedad del email) y crea la cuenta con el nick + consentimiento de términos (RGPD, ahora). Si por una
 * carrera la cuenta ya existe, solo inicia sesión.
 */
async function completeProfile(request: Request, env: Env): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : null;
  if (!token) return json({ error: "falta el token" }, 400);
  const parsed = completeProfileInput.safeParse(body);
  if (!parsed.success) return json({ error: firstIssue(parsed.error) }, 400);

  const now = Date.now();
  const link = await consumeMagicLink(env.DB, await hashToken(token), now); // consumo atómico (un solo uso)
  if (!link) return json({ error: "enlace caducado o ya usado" }, 400);

  // Carrera: si la cuenta se creó entre medias (otro enlace del mismo email), solo iniciamos sesión.
  const existing = await findUserByEmail(env.DB, link.email);
  if (existing) return sessionResponse(env, existing.id, existing.nickname, link.roomCode);

  // Crea la cuenta con el id prospectivo del enlace + el consentimiento de términos (RGPD) ahora.
  await createUser(env.DB, {
    id: link.userId,
    email: link.email,
    nickname: parsed.data.nickname,
    createdAt: now,
    consentedTermsAt: now,
    emailOptIn: false,
  });
  await markEmailVerified(env.DB, link.userId);
  return sessionResponse(env, link.userId, parsed.data.nickname, link.roomCode);
}

/** Abre sesión (cookie) para `userId` y devuelve el payload de identidad que consume el cliente. */
async function sessionResponse(
  env: Env,
  userId: string,
  nickname: string,
  roomCode: string | null,
): Promise<Response> {
  const now = Date.now();
  const sessionToken = generateToken();
  await insertSession(env.DB, {
    tokenHash: await hashToken(sessionToken),
    userId,
    expiresAt: now + SESSION_TTL_MS,
    createdAt: now,
  });
  return new Response(JSON.stringify({ userId, nickname, roomCode: roomCode ?? undefined }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": buildSessionCookie(sessionToken, SESSION_TTL_MS),
    },
  });
}

async function logout(request: Request, env: Env): Promise<Response> {
  const token = parseSessionCookie(request.headers.get("Cookie"));
  if (token) await deleteSession(env.DB, await hashToken(token));
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": clearSessionCookie() },
  });
}

async function me(request: Request, env: Env): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);
  const user = await findUserById(env.DB, userId);
  if (!user) return json({ error: "no autenticado" }, 401);
  return json({ userId: user.id, nickname: user.nickname }, 200);
}

/**
 * Borrado de cuenta (RGPD art. 17 — derecho de supresión). Autenticado por sesión.
 * Borrado REAL en cascada en D1: suscripciones push, resultados/estadísticas de ranking, magic links,
 * sesiones y, por último, el `User` (se dejan los dependientes primero para no dejar huérfanos a medias).
 * Tras borrar, se limpia la cookie de sesión. El estado de juego vivo en los Durable Objects es efímero y
 * se purga al terminar/expirar la sala (ver tecnico/Privacidad-y-Datos.md); no se alcanza aquí en el MVP.
 */
async function deleteAccount(request: Request, env: Env): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);

  await deletePushSubscriptionsByUser(env.DB, userId);
  await deleteGameResultsByUser(env.DB, userId);
  await deletePlayerStatsByUser(env.DB, userId);
  await deleteMagicLinksByUser(env.DB, userId);
  await deleteSessionsByUser(env.DB, userId);
  await deleteUser(env.DB, userId);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": clearSessionCookie() },
  });
}

// --- Config pública del entorno (sin sesión): el front sabe si es dev para mostrar atajos de testeo ---

/**
 * Señal de entorno: `dev=true` cuando NO hay `RESEND_API_KEY` (local y staging), `false` en producción.
 * Es la MISMA señal que gobierna los bots y la sala de 4 (`devSmallGame`). La usa el front para ofrecer
 * la ventana de 2 min (DEV-01) solo en dev. No expone secretos (solo un booleano del entorno).
 */
function envConfig(env: Env): Response {
  return json({ dev: !env.RESEND_API_KEY }, 200);
}

// --- Web Push: clave pública + alta/baja de suscripciones (autenticado por cookie de sesión) ---

/** La clave pública VAPID (base64url) o `null` si el push no está configurado (el front oculta la UI). */
function pushKey(env: Env): Response {
  return json({ publicKey: env.VAPID_PUBLIC_KEY ?? null }, 200);
}

async function pushSubscribe(request: Request, env: Env): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);
  const parsed = parsePushSubscription(await request.json().catch(() => null));
  if (!parsed) return json({ error: "suscripción inválida" }, 400);
  await upsertPushSubscription(env.DB, {
    userId,
    endpoint: parsed.endpoint,
    p256dh: parsed.keys.p256dh,
    auth: parsed.keys.auth,
    createdAt: Date.now(),
  });
  return json({ ok: true }, 200);
}

async function pushUnsubscribe(request: Request, env: Env): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);
  const body = (await request.json().catch(() => null)) as { endpoint?: unknown } | null;
  const endpoint = typeof body?.endpoint === "string" ? body.endpoint : null;
  if (!endpoint) return json({ error: "falta el endpoint" }, 400);
  await deletePushSubscription(env.DB, endpoint);
  return json({ ok: true }, 200);
}

/** Validación de forma de una suscripción Web Push, sin dependencias (zod local a mano). */
function parsePushSubscription(
  input: unknown,
): { endpoint: string; keys: { p256dh: string; auth: string } } | null {
  if (typeof input !== "object" || input === null) return null;
  const obj = input as { endpoint?: unknown; keys?: unknown };
  if (typeof obj.endpoint !== "string" || obj.endpoint.length === 0) return null;
  // El endpoint debe ser una URL absoluta (de ahí sale el `aud` del JWT de VAPID).
  try {
    new URL(obj.endpoint);
  } catch {
    return null;
  }
  if (typeof obj.keys !== "object" || obj.keys === null) return null;
  const keys = obj.keys as { p256dh?: unknown; auth?: unknown };
  if (typeof keys.p256dh !== "string" || keys.p256dh.length === 0) return null;
  if (typeof keys.auth !== "string" || keys.auth.length === 0) return null;
  return { endpoint: obj.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}

/** Resuelve la cookie de sesión → `userId` verificado, o `null`. */
async function resolveSession(request: Request, env: Env): Promise<string | null> {
  const token = parseSessionCookie(request.headers.get("Cookie"));
  if (!token) return null;
  return findValidSessionUserId(env.DB, await hashToken(token), Date.now());
}

// ----------------------------------------------------------------------------
// SALA (delega en el Durable Object, con identidad ya verificada)
// ----------------------------------------------------------------------------

type RoomRequest =
  | {
      op: "create";
      phaseDurationMinutes?: number;
      lookoutEnabled?: boolean;
      reconMinigame?: ReconMinigame;
    }
  | { op: "join" }
  | { op: "leave" } // jugador abandona el lobby (la sala sigue); el host no, usa `close`
  | { op: "close" } // el anfitrión cierra la sala en el lobby (libera a todos)
  | { op: "start"; disableLookout?: boolean }
  | { op: "view" }
  | { op: "board" } // el tablón (historial público); lectura, sin filtrado por rol
  // Acción de juego (fase night/day): el `action` lo valida el zod del contrato; el DO aplica las reglas.
  | { op: "action"; action: ClientAction }
  // Solo DEV (sin Resend): rellena la sala con jugadores de pega para testear sin abrir N navegadores.
  | { op: "seedBots"; count?: number }
  // Chat general por POLLING (fuera del WebSocket del ajuste): leer historial / enviar un mensaje.
  | { op: "chatHistory" }
  | { op: "chatSend"; text?: unknown };

/**
 * Upgrade del WebSocket del chat en vivo. Resuelve la sesión por cookie (401 si no hay) e inyecta la
 * identidad ya verificada (`X-User-Id`/`X-User-Nickname`) al reenviar el upgrade al DO, PRESERVANDO el
 * WebSocket (`new Request(request, …)` conserva la cabecera `Upgrade`). Devuelve el 101 del DO tal cual.
 */
/**
 * Vista pública mínima de una sala por código (SIN sesión): el nick del anfitrión y el estado. La usa la
 * pantalla de "unirse" para titular «Únete a la banda de {nick}». No cruza ningún secreto de juego: el
 * código ya lo tiene quien recibió la invitación, y el existir/estado ya se revela al unirse (Flujo S5).
 */
async function handleRoomPreview(env: Env, code: string): Promise<Response> {
  const idx = await getRoomIndex(env.DB, code);
  if (!idx) return json({ error: "el código no existe" }, 404);
  const host = await findUserById(env.DB, idx.hostUserId);
  return json({ hostNickname: host?.nickname ?? null, status: idx.status }, 200);
}

// ----------------------------------------------------------------------------
// RANKING Y ESTADÍSTICAS (lecturas públicas de D1; no tocan ninguna sala)
// ----------------------------------------------------------------------------

/** 0..1 seguro: denominador 0 → 0 (sin NaN). */
const ratio = (numerator: number, denominator: number): number =>
  denominator > 0 ? numerator / denominator : 0;

/** Deriva la vista pública de estadísticas (ratios normalizados) desde el agregado crudo. */
function toPlayerStatsView(row: PlayerStatsRow): PlayerStatsView {
  return {
    userId: row.userId,
    nickname: row.nickname,
    seasonId: row.seasonId,
    gamesPlayed: row.gamesPlayed,
    income: row.income,
    averageIncome: ratio(row.income, row.gamesPlayed),
    vultureStashShare: ratio(row.vultureStash, row.income),
    loyalWinRate: ratio(row.loyalWins, row.loyalGames),
    vultureWinRate: ratio(row.vultureWins, row.vultureGames),
    reconAccuracy: ratio(row.reconHits, row.reconAsked),
  };
}

/**
 * Ranking general: TOP 10 por ingresos acumulados (solo usuarios con `>= RANKING_MIN_GAMES`). Si hay
 * sesión, añade la "línea del jugador" (posición propia + cuánto falta para subir). Sin secretos.
 */
async function handleRanking(request: Request, env: Env): Promise<Response> {
  const top = await getRanking(env.DB, ALL_TIME_SEASON, RANKING_MIN_GAMES, 10);
  let self: RankingSelfLine | null = null;
  const userId = await resolveSession(request, env);
  if (userId) {
    self = await getRankingSelfLine(env.DB, ALL_TIME_SEASON, RANKING_MIN_GAMES, userId);
  }
  const view: RankingView = { seasonId: ALL_TIME_SEASON, top, minGames: RANKING_MIN_GAMES, self };
  return json(view, 200);
}

/** Estadísticas públicas de un jugador por `userId` (también las ve su dueño desde el perfil). */
async function handlePlayerStats(env: Env, userId: string): Promise<Response> {
  const row = await getPlayerStats(env.DB, ALL_TIME_SEASON, userId);
  if (!row) return json({ error: "el jugador no tiene estadísticas" }, 404);
  return json(toPlayerStatsView(row), 200);
}

async function handleRoomWs(request: Request, env: Env, code: string): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);
  const user = await findUserById(env.DB, userId);
  if (!user) return json({ error: "no autenticado" }, 401);

  const headers = new Headers(request.headers);
  headers.set("X-User-Id", userId);
  headers.set("X-User-Nickname", encodeURIComponent(user.nickname));
  const forwarded = new Request(request, { headers });

  const id = env.GAME_ROOM.idFromName(code);
  return env.GAME_ROOM.get(id).fetch(forwarded);
}

async function handleRoom(request: Request, env: Env, code: string): Promise<Response> {
  const userId = await resolveSession(request, env);
  if (!userId) return json({ error: "no autenticado" }, 401);
  const user = await findUserById(env.DB, userId);
  if (!user) return json({ error: "no autenticado" }, 401);

  const body = (await request.json()) as RoomRequest;

  // Atajo de testing (op:seedBots): solo en dev. En prod (con Resend) no existe. Ver DO para el relleno.
  if (body.op === "seedBots" && env.RESEND_API_KEY) {
    return json({ error: "no disponible" }, 403);
  }

  // Validación de forma de la acción de juego (zod compartido); las reglas las aplica el DO.
  if (body.op === "action") {
    const parsed = clientAction.safeParse(body.action);
    if (!parsed.success) return json({ error: firstIssue(parsed.error) }, 400);
  }

  // Validación del índice de salas antes de molestar al DO (errores secos del diseño, Flujo S5).
  if (body.op === "join") {
    const idx = await getRoomIndex(env.DB, code);
    if (!idx) return json({ error: "el código no existe" }, 404);
    if (idx.status === "closed") return json({ error: "la sala se cerró" }, 404);
    if (idx.status !== "lobby") return json({ error: "la partida ya empezó" }, 409);
  }

  const id = env.GAME_ROOM.idFromName(code);
  const doResponse = await env.GAME_ROOM.get(id).fetch(
    new Request(request.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
        "X-User-Nickname": encodeURIComponent(user.nickname),
      },
      body: JSON.stringify(body),
    }),
  );

  // Mantener el índice de salas al día tras una operación con éxito.
  if (doResponse.ok && body.op === "create") {
    await insertRoomIndex(env.DB, {
      code,
      durableObjectId: id.toString(),
      hostUserId: userId,
      status: "lobby",
      createdAt: Date.now(),
    });
  } else if (doResponse.ok && body.op === "start") {
    await setRoomStatus(env.DB, code, "active");
  } else if (doResponse.ok && body.op === "close") {
    // El host cerró la sala en el lobby: marca el índice para que no se pueda entrar ni retomar.
    await setRoomStatus(env.DB, code, "closed");
  }

  return doResponse;
}

// ----------------------------------------------------------------------------
// DURABLE OBJECT: 1 sala = 1 objeto. Identidad verificada vía cabeceras del Worker.
// ----------------------------------------------------------------------------

export class GameRoom {
  /** Chat en vivo (WebSocket + Hibernation); lee el estado vivo del storage para filtrar por conexión. */
  private readonly chat: RoomChat;

  constructor(
    private ctx: DurableObjectState,
    private env: Env,
  ) {
    this.chat = new RoomChat(ctx, () =>
      this.ctx.storage.get<RoomState>("room").then((s) => s ?? null),
    );
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const code = (url.pathname.match(/^\/room\/([A-Za-z0-9]+)/)?.[1] ?? "") as string;
    const userId = request.headers.get("X-User-Id") ?? "";
    const nickname = decodeURIComponent(request.headers.get("X-User-Nickname") ?? "");

    // Upgrade del chat en vivo (Hibernation): acepta el socket y envía el historial que ese usuario puede ver.
    if (
      url.pathname.endsWith("/ws") &&
      request.headers.get("Upgrade")?.toLowerCase() === "websocket"
    ) {
      return this.chat.accept(request, userId, nickname);
    }

    const body = (await request.json()) as RoomRequest;

    // Chat general por polling: no toca el estado de juego (lo resuelve el módulo de chat del DO).
    if (body.op === "chatHistory") return this.chat.restHistory(userId);
    if (body.op === "chatSend") return this.chat.restSend(userId, nickname, body.text);

    try {
      let state = (await this.ctx.storage.get<RoomState>("room")) ?? null;
      // Instantánea del estado ANTES del avance: los disparadores comparan before/after (notifyTransitions).
      const before = state;

      switch (body.op) {
        case "create": {
          if (state) return json({ error: "la sala ya existe" }, 409);
          // Solo DEV (sin Resend, igual que seedBots): permite empezar con 4 jugadores y la ventana de 2 min.
          const devSmallGame = !this.env.RESEND_API_KEY;
          state = createRoom({
            code,
            hostUserId: userId,
            config: {
              // El host solo elige duración + Vigía; vulturesCount lo DERIVA `assignRoles` de la tabla.
              vulturesCount: 0,
              lookoutEnabled: body.lookoutEnabled ?? false,
              crewsEnabled: false,
              // Valida la duración: un preset de producción, o el preset dev de 2 min SOLO en dev (DEV-01).
              // Cualquier otra cosa (incluido 2 min en producción) cae al default seguro de 480.
              phaseDurationMinutes: allowedPhaseDuration(body.phaseDurationMinutes, devSmallGame),
              // En producción (con Resend) queda `false` → mínimo normal de 5, sin ventana de 2 min.
              devSmallGame,
              // Minijuegos del recon: por defecto se sortea cada noche (El Plano / La Combinación).
              reconMinigame: reconMinigame.catch("mixed").parse(body.reconMinigame),
            },
          });
          state = addPlayer(state, { id: userId, userId, nickname });
          break;
        }
        case "join": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          state = addPlayer(state, { id: userId, userId, nickname });
          break;
        }
        case "leave": {
          // Un jugador abandona el lobby: la sala SIGUE (los demás continúan); solo él queda libre.
          if (!state) return json({ error: "la sala no existe" }, 404);
          if (state.phase !== "lobby")
            return json({ error: "solo se puede abandonar en el lobby" }, 409);
          if (userId === state.hostUserId)
            return json({ error: "el anfitrión cierra la sala, no la abandona" }, 409);
          state = removePlayer(state, userId);
          await this.ctx.storage.put("room", state);
          return Response.json({ ok: true }); // el que se va ya no es miembro: no se le serializa vista
        }
        case "close": {
          // El anfitrión cierra la sala en el lobby: se borra el estado → todos quedan liberados (el Worker
          // marca el índice D1 como `closed`). Solo el host, y solo antes de empezar.
          if (!state) return json({ error: "la sala no existe" }, 404);
          if (userId !== state.hostUserId)
            return json({ error: "solo el anfitrión puede cerrar la sala" }, 403);
          if (state.phase !== "lobby")
            return json({ error: "la partida ya empezó: no se puede cerrar" }, 409);
          await this.ctx.storage.delete("room");
          return Response.json({ ok: true });
        }
        case "start": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          // El host arranca quitando el Vigía (lo tenía ON pero no llegan a 8): apagamos el dial en la config
          // ANTES de validar, para que `validateRoleSetup` (dentro de startGame) deje empezar.
          if (body.disableLookout && state.config.lookoutEnabled) {
            state = { ...state, config: { ...state.config, lookoutEnabled: false } };
          }
          // El DO aporta la aleatoriedad (impura); `assignRoles`/`openRecon` son puros con esa semilla.
          // startGame (valida+roleAssignment) → assignRoles → advance → night (ronda 1).
          state = advance(assignRoles(startGame(state), { seed: this.newSeed() }), Date.now());
          // Abre el recon: genera el dossier de la 1ª noche (semilla propia, auditable).
          state = openRecon(state, this.newSeed());
          await this.scheduleAlarm(state);
          break;
        }
        case "action": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          state = this.applyAction(state, userId, body.action);
          // La acción puede haber cerrado la noche → reprograma el reloj (idempotente si no cambió).
          await this.scheduleAlarm(state);
          break;
        }
        case "seedBots": {
          // Solo DEV (el Worker ya bloqueó en prod): añade jugadores de pega hasta el mínimo jugable,
          // o `count` si se pide. Los bots viven solo en el estado del DO (no son usuarios de D1 ni
          // tienen sesión): sirven para rellenar el lobby y poder arrancar/avanzar la partida solo.
          if (!state) return json({ error: "la sala no existe" }, 404);
          const want =
            body.count ??
            Math.max(0, minPlayersFor(state.config.devSmallGame ?? false) - state.players.length);
          for (let i = 0; i < want; i++) {
            const botId = crypto.randomUUID();
            // Índice basado en el total actual: al rellenar en varias tandas no se repiten alias.
            const nickname = botNickname(state.players.length);
            state = addPlayer(state, { id: botId, userId: botId, nickname });
          }
          break;
        }
        case "view":
          if (!state) return json({ error: "la sala no existe" }, 404);
          break;
        case "board": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          return Response.json(serializeBoard(state)); // lectura pública; no persiste ni serializa por rol
        }
      }

      await this.ctx.storage.put("room", state);
      // Avisos "te toca" por transición de ventana (noche/día/reclutamiento/fin). `before` puede ser null
      // (sala recién creada); solo hay transiciones que notificar si antes ya existía el estado.
      if (before && state) {
        this.ctx.waitUntil(notifyTransitions(this.env, before, state));
      }
      this.persistIfFinished(before, state);
      return Response.json(serializeFor(state, userId));
    } catch (err) {
      return json({ error: err instanceof Error ? err.message : "solicitud inválida" }, 400);
    }
  }

  /**
   * Aplica una acción de juego ya validada (forma zod). Las reglas puras validan fase/paso/rol/vivo y
   * lanzan si no procede (el `catch` del `fetch` lo convierte en 400). Tras registrarla, avanza los pasos
   * de la noche que hayan quedado completos (recon→vault→conclave→día), sin esperar al reloj.
   */
  private applyAction(state: RoomState, userId: string, action: ClientAction): RoomState {
    let next = state;
    const now = Date.now();
    switch (action.type) {
      case "submitRecon":
        next = recordRecon(next, userId, action.answers);
        break;
      case "startCodeLock":
        next = recordCodeLockStart(next, userId, now);
        break;
      case "submitCodeLockGuess":
        next = recordCodeLockGuess(next, userId, action.guess, now);
        break;
      case "finishCodeLock":
        next = recordCodeLockFinish(next, userId);
        break;
      case "startGetaway":
        next = recordGetawayStart(next, userId, now);
        break;
      case "finishGetaway":
        next = recordGetawayFinish(next, userId, action.inputs, now);
        break;
      case "chooseWatchTarget":
        next = recordWatchTarget(next, userId, action.targetPlayerId);
        break;
      case "setCut":
        next = recordCut(next, userId, action.amount);
        break;
      case "proposeTipOff":
        next = recordTipOff(next, userId, action.targetPlayerId);
        break;
      case "offerRecruitment":
        next = recordRecruitmentOffer(next, userId, action.targetPlayerId);
        break;
      case "respondRecruitment":
        next = recordRecruitmentResponse(next, userId, action.accept);
        break;
      case "acknowledgeDawn":
        next = recordDawnAck(next, userId);
        break;
      case "castVote":
        next = recordVote(next, userId, action.targetPlayerId);
        break;
      default:
        // Resto de acciones (sendChat…): transversales, fuera de este slice.
        throw new Error("acción no disponible todavía");
    }
    // Avanza los pasos (noche o día) que hayan quedado completos, sin esperar al reloj.
    while (stepComplete(next)) next = advanceStep(next, now, this.newSeed());
    return next;
  }

  /** La DO Alarm: al vencer el reloj de la ventana, fuerza los pasos pendientes hasta la siguiente ventana. */
  async alarm(): Promise<void> {
    const state = await this.ctx.storage.get<RoomState>("room");
    if (!state) return;
    const now = Date.now();
    let next = state;
    if (state.phase === "night" || state.phase === "day") {
      // Resuelve los pasos que falten de ESTA ventana (lo no actuado = por defecto) hasta cambiar de fase.
      while (next.phase === state.phase) next = advanceStep(next, now, this.newSeed());
    } else {
      next = advance(state, now);
    }
    await this.ctx.storage.put("room", next);
    await this.scheduleAlarm(next);
    // La alarma también avanza ventanas (noche→día, fin de partida…): emite sus avisos "te toca".
    this.ctx.waitUntil(notifyTransitions(this.env, state, next));
    this.persistIfFinished(state, next);
  }

  /**
   * Al terminar la partida (transición → `finished`), persiste los resultados en D1 para el ranking.
   * Idempotente aguas abajo (PK por partida/usuario), así que reintentos o doble alarma no doblan nada;
   * va en `waitUntil` para no bloquear la respuesta (el Expediente es puro y no depende de D1).
   */
  private persistIfFinished(before: RoomState | null, after: RoomState | null): void {
    if (before?.phase !== "finished" && after?.phase === "finished") {
      this.ctx.waitUntil(persistGameResults(this.env.DB, deriveGameResults(after, Date.now())));
    }
  }

  // --- Hibernation API: handlers del chat en vivo. El runtime los invoca por socket aun tras hibernar. ---

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    await this.chat.onMessage(ws, message);
  }

  async webSocketClose(
    ws: WebSocket,
    code: number,
    _reason: string,
    _wasClean: boolean,
  ): Promise<void> {
    // Cierre limpio; el attachment desaparece con el socket. 1005 = sin código → se cierra sin eco.
    try {
      ws.close(code === 1005 ? 1000 : code);
    } catch {
      // Ya estaba cerrado.
    }
  }

  async webSocketError(ws: WebSocket, _error: unknown): Promise<void> {
    try {
      ws.close(1011, "error");
    } catch {
      // Ya estaba cerrado.
    }
  }

  private newSeed(): number {
    return crypto.getRandomValues(new Uint32Array(1))[0] as number;
  }

  private async scheduleAlarm(state: RoomState): Promise<void> {
    if (state.deadline != null) await this.ctx.storage.setAlarm(state.deadline);
  }
}

// ----------------------------------------------------------------------------

// Alias de ladrón para los bots de testing (op:seedBots). Puro cosmético; solo se ven en dev.
const BOT_ALIASES = [
  "Garfio",
  "Lima",
  "Ganzúa",
  "Navaja",
  "Comadreja",
  "Percal",
  "Tuerto",
  "Fantasma",
  "Pinza",
  "Sombra",
  "Alambre",
  "Chueco",
  "Correa",
  "Maruja",
  "Chivato",
];

function botNickname(index: number): string {
  const alias = BOT_ALIASES[index % BOT_ALIASES.length] as string;
  const round = Math.floor(index / BOT_ALIASES.length);
  return round === 0 ? `${alias} (bot)` : `${alias} ${round + 1} (bot)`;
}

function firstIssue(error: { issues: Array<{ message: string }> }): string {
  return error.issues[0]?.message ?? "entrada inválida";
}

/**
 * Duración de fase válida para crear una sala: un preset de producción, o el preset DEV de 2 min SOLO si el
 * entorno es dev (sin Resend; DEV-01). Cualquier otro valor (p. ej. 2 min en producción, o uno inventado)
 * cae al default seguro de 480 min. Garantiza que la ventana de 2 min NUNCA se cuele en producción.
 */
function allowedPhaseDuration(requested: number | undefined, dev: boolean): number {
  if (requested == null) return 480;
  if ((PHASE_DURATION_PRESETS as readonly number[]).includes(requested)) return requested;
  if (dev && requested === DEV_PHASE_DURATION_PRESET) return requested;
  return 480;
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}
