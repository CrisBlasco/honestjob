import type { RoomView } from "@repo/contract";
import { lootPerRound } from "@repo/rules";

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
    const stub = env.GAME_ROOM.get(id);
    return stub.fetch(request);
  },
} satisfies ExportedHandler<Env>;

/**
 * 1 sala = 1 Durable Object.
 * Esqueleto: aquí vivirán la máquina de estados, el estado persistente y las DO Alarms.
 */
export class GameRoom {
  constructor(
    private ctx: DurableObjectState,
    private env: Env,
  ) {}

  async fetch(_request: Request): Promise<Response> {
    // De momento, una vista mínima de ejemplo (se devolverá vía serializeFor cuando haya jugadores).
    const view: Pick<RoomView, "phase" | "round" | "loot"> = {
      phase: "lobby",
      round: 0,
      loot: lootPerRound(10_000, 8),
    };
    return Response.json(view);
  }

  // async alarm(): Promise<void> { /* saltos de fase programados (DO Alarms) */ }
}
