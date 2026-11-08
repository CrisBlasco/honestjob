// Cliente HTTP del front. El cliente es TONTO: propone acciones (POST) y pinta su vista por rol (GET).
// - credentials:"include" SIEMPRE: la cookie de sesion `hsid` (HttpOnly) viaja en cada peticion.
// - base URL por env (VITE_API_URL); por defecto RELATIVA (mismo origen: dev via proxy de Vite, prod Pages+Workers).
// - manejo uniforme de errores {error} del Worker y del 401 (sesion ausente/caducada).

import type {
  BoardView,
  ClientAction,
  CompleteProfileInput,
  PlayerStatsView,
  RankingView,
  ReconMinigame,
  RequestLinkInput,
  RoomPreview,
  RoomView,
  ServerChatMessage,
} from "@repo/contract";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

/** Error de API que conserva el status y el mensaje seco del Worker ({error}). */
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("network", 0);
  }

  let body: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error: unknown }).error)
        : response.statusText || "error";
    throw new ApiError(message, response.status);
  }

  return body as T;
}

// --- AUTH ---

export interface AuthOkResponse {
  ok: true;
  /** Presente SOLO en dev (sin Resend): permite continuar el flujo sin correo real. */
  devLink?: string;
}

export interface MeResponse {
  userId: string;
  nickname: string;
}

export interface VerifyResponse {
  /** Presentes cuando ya hay cuenta (sesión abierta). Ausentes si `needsProfile`. */
  userId?: string;
  nickname?: string;
  roomCode?: string;
  /** `true` si el email no tiene cuenta todavía → el cliente pide nick + términos (completeProfile). */
  needsProfile?: boolean;
}

/** Clave publica VAPID (base64url) para `pushManager.subscribe`. `null` = push no configurado en el server. */
export interface PushKeyResponse {
  publicKey: string | null;
}

/** Suscripcion Web Push tal cual la serializa el navegador (`PushSubscription.toJSON()`). */
export interface PushSubscriptionBody {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export const api = {
  /** Primer paso del onboarding (crear/unirse/login): email → magic link. */
  requestLink: (input: RequestLinkInput) =>
    request<AuthOkResponse>("/auth/request-link", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  /** Completa el perfil de una cuenta nueva tras verificar el email (nick + términos). */
  completeProfile: (token: string, input: CompleteProfileInput) =>
    request<VerifyResponse>("/auth/complete-profile", {
      method: "POST",
      body: JSON.stringify({ token, ...input }),
    }),

  verify: (token: string) =>
    request<VerifyResponse>(`/auth/verify?token=${encodeURIComponent(token)}`, {
      method: "GET",
    }),

  logout: () => request<{ ok: true }>("/auth/logout", { method: "POST" }),

  /** Borrado de cuenta (RGPD art. 17). Autenticado por sesión; el server limpia la cookie al borrar. */
  deleteAccount: () => request<{ ok: true }>("/auth/account/delete", { method: "POST" }),

  me: () => request<MeResponse>("/auth/me", { method: "GET" }),

  /** Config pública del entorno: `{dev}` (true en local/staging, false en producción). Para atajos de testeo. */
  config: () => request<{ dev: boolean }>("/auth/config", { method: "GET" }),

  // --- WEB PUSH --- (autenticado por cookie de sesion, como el resto)
  /** Clave publica VAPID; `{publicKey:null}` si el push NO esta configurado en el servidor. */
  pushKey: () => request<PushKeyResponse>("/auth/push/key", { method: "GET" }),

  pushSubscribe: (body: PushSubscriptionBody) =>
    request<{ ok: true }>("/auth/push/subscribe", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  pushUnsubscribe: (body: { endpoint: string }) =>
    request<{ ok: true }>("/auth/push/unsubscribe", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // --- ROOM ---
  /** Vista pública mínima por código (sin sesión): nick del anfitrión + estado. Para la pantalla de unirse. */
  roomPreview: (code: string) => request<RoomPreview>(`/room/${code}/preview`, { method: "GET" }),

  // (POST /room/:code con una `op`)
  createRoom: (
    code: string,
    config: {
      phaseDurationMinutes?: number;
      lookoutEnabled?: boolean;
      reconMinigame?: ReconMinigame;
    },
  ) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "create", ...config }),
    }),

  joinRoom: (code: string) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "join" }),
    }),

  /** El jugador abandona el lobby (la sala sigue para el resto). El host usa `closeRoom`. */
  leaveRoom: (code: string) =>
    request<{ ok: true }>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "leave" }),
    }),

  /** El anfitrión cierra la sala en el lobby: libera a todos (nadie puede ya entrar ni retomarla). */
  closeRoom: (code: string) =>
    request<{ ok: true }>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "close" }),
    }),

  // `disableLookout`: el host arranca quitando el Vigía (lo tenía ON pero no llegan a 8). El servidor sigue
  // siendo la autoridad: apaga el Vigía en la config antes de validar y empezar.
  startGame: (code: string, opts?: { disableLookout?: boolean }) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "start", disableLookout: opts?.disableLookout }),
    }),

  viewRoom: (code: string) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "view" }),
    }),

  /** Propone una accion de juego (op:"action"). El DO valida fase/paso/rol/vivo y devuelve la vista nueva. */
  action: (code: string, action: ClientAction) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "action", action }),
    }),

  /** El Tablón (historial público); lectura sin filtrado por rol. */
  viewBoard: (code: string) =>
    request<BoardView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "board" }),
    }),

  /** Solo DEV: rellena la sala con jugadores de pega (hasta el minimo, o `count`). El backend lo bloquea en prod. */
  seedBots: (code: string, count?: number) =>
    request<RoomView>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "seedBots", ...(count != null ? { count } : {}) }),
    }),

  // --- CHAT GENERAL por polling (fuera del WebSocket del ajuste) ---
  chatHistory: (code: string) =>
    request<{ messages: ServerChatMessage[] }>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "chatHistory" }),
    }),

  chatSend: (code: string, text: string) =>
    request<{ message: ServerChatMessage }>(`/room/${code}`, {
      method: "POST",
      body: JSON.stringify({ op: "chatSend", text }),
    }),

  // --- RANKING Y ESTADÍSTICAS (lecturas públicas) ---
  /** Ranking general: top 10 por ingresos + (si hay sesión) la línea del propio jugador. */
  ranking: () => request<RankingView>("/ranking", { method: "GET" }),

  /** Estadísticas públicas de un jugador por `userId` (también el perfil propio). */
  playerStats: (userId: string) =>
    request<PlayerStatsView>(`/players/${encodeURIComponent(userId)}/stats`, { method: "GET" }),
};

/**
 * El `devLink` (solo dev) lo arma el Worker con su propio origen (`APP_URL`, p. ej. :8787).
 * Para que abra la SPA (pantalla Verify) en el origen de la app —y la cookie quede en el
 * origen correcto— lo reescribimos a ruta RELATIVA (misma `/auth/verify?token=...`), que
 * resuelve contra `window.location.origin` y dispara el bypass del proxy de Vite.
 */
export function devVerifyHref(devLink: string): string {
  try {
    const u = new URL(devLink);
    return `${u.pathname}${u.search}`;
  } catch {
    return devLink;
  }
}
