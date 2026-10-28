import {
  type RoomState,
  addPlayer,
  advance,
  assignRoles,
  createRoom,
  serializeFor,
  startGame,
} from "@repo/rules";

export interface Env {
  GAME_ROOM: DurableObjectNamespace;
}

/**
 * El Worker de delante: por cada petición averigua a qué sala va y se la pasa
 * al Durable Object correcto. El mismo código de sala → SIEMPRE el mismo DO.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/room\/([A-Za-z0-9]+)/);
    if (!match) {
      return new Response("honor-server: ok", { status: 200 });
    }
    const code = match[1] as string;
    const id = env.GAME_ROOM.idFromName(code); // mismo nombre → mismo objeto
    return env.GAME_ROOM.get(id).fetch(request);
  },
} satisfies ExportedHandler<Env>;

// Protocolo mínimo de la capa 1 (sin auth real todavía: el DO confía en `userId` del cuerpo;
// la verificación por magic link llega en una capa posterior).
type DoRequest =
  | {
      op: "create";
      userId: string;
      nickname: string;
      phaseDurationMinutes?: number;
      lookoutEnabled?: boolean;
    }
  | { op: "join"; userId: string; nickname: string }
  | { op: "start"; userId: string }
  | { op: "view"; userId: string };

/**
 * 1 sala = 1 Durable Object. Orquesta: lee estado → llama a la lógica pura (@repo/rules) →
 * persiste → serializa. Las transiciones de fase las dispara una DO Alarm (el reloj de la ventana).
 */
export class GameRoom {
  constructor(
    private ctx: DurableObjectState,
    private env: Env,
  ) {}

  async fetch(request: Request): Promise<Response> {
    const code = (new URL(request.url).pathname.match(/^\/room\/([A-Za-z0-9]+)/)?.[1] ??
      "") as string;
    const body = (await request.json()) as DoRequest;

    try {
      let state = (await this.ctx.storage.get<RoomState>("room")) ?? null;

      switch (body.op) {
        case "create": {
          if (state) return json({ error: "la sala ya existe" }, 409);
          state = createRoom({
            code,
            hostUserId: body.userId,
            config: {
              // El host solo elige duración + Vigía; vulturesCount lo DERIVA `assignRoles` de la tabla.
              vulturesCount: 0,
              lookoutEnabled: body.lookoutEnabled ?? false,
              crewsEnabled: false,
              phaseDurationMinutes: body.phaseDurationMinutes ?? 480,
            },
          });
          state = addPlayer(state, {
            id: body.userId,
            userId: body.userId,
            nickname: body.nickname,
          });
          break;
        }
        case "join": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          state = addPlayer(state, {
            id: body.userId,
            userId: body.userId,
            nickname: body.nickname,
          });
          break;
        }
        case "start": {
          if (!state) return json({ error: "la sala no existe" }, 404);
          // El DO aporta la aleatoriedad (impura); `assignRoles` es puro con esa semilla.
          const seed = crypto.getRandomValues(new Uint32Array(1))[0] as number;
          // startGame (valida+roleAssignment) → assignRoles → advance → night (ronda 1, paso `reveal`).
          state = advance(assignRoles(startGame(state), { seed }), Date.now());
          await this.scheduleAlarm(state);
          break;
        }
        case "view":
          if (!state) return json({ error: "la sala no existe" }, 404);
          break;
      }

      await this.ctx.storage.put("room", state);
      return Response.json(serializeFor(state, body.userId));
    } catch (err) {
      // La lógica pura lanza errores explícitos (fase incorrecta, mínimo no alcanzado…).
      return json({ error: err instanceof Error ? err.message : "solicitud inválida" }, 400);
    }
  }

  /** La DO Alarm: al vencer el reloj de la ventana, avanza a la siguiente y reprograma. */
  async alarm(): Promise<void> {
    const state = await this.ctx.storage.get<RoomState>("room");
    if (!state) return;
    const next = advance(state, Date.now());
    await this.ctx.storage.put("room", next);
    await this.scheduleAlarm(next);
  }

  private async scheduleAlarm(state: RoomState): Promise<void> {
    if (state.deadline != null) await this.ctx.storage.setAlarm(state.deadline);
  }
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}
