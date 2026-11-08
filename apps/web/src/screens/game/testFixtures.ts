import type { PublicPlayer, ReconSelfView, RoomView } from "@repo/contract";

/** Fabrica una lista de jugadores vivos de ejemplo. */
export function makePlayers(n: number): PublicPlayer[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `u${i + 1}`,
    nickname: `Jugador ${i + 1}`,
    status: "alive" as const,
  }));
}

/** Fabrica un RoomView con valores por defecto sensatos; sobreescribe lo que necesites por test. */
export function makeRoomView(overrides?: Partial<RoomView>): RoomView {
  return {
    code: "AB9Z4Q",
    phase: "night",
    step: "recon",
    round: 1,
    deadline: null,
    config: {
      vulturesCount: 2,
      phaseDurationMinutes: 480,
      crewsEnabled: false,
      lookoutEnabled: false,
      reconMinigame: "trivia",
      minPlayers: 5,
    },
    loot: 0,
    self: {
      id: "u1",
      role: "loyal",
      isLookout: false,
      stashTotal: 0,
      heatTotal: 0,
      informantProbability: 0,
    },
    players: makePlayers(6),
    heist: null,
    votes: [],
    dossier: null,
    ...overrides,
  };
}

/** Un bloque `self.recon` de ejemplo (El Plano + preguntas). */
export function makeRecon(overrides?: Partial<ReconSelfView>): ReconSelfView {
  return {
    questions: [
      { id: "q1", text: "¿Quién conduce el Seat gris?", options: ["Ana", "Luis", "Marta", "Dani"] },
      { id: "q2", text: "¿En qué planta está Legal?", options: ["2", "5", "3", "1"] },
    ],
    dossier: {
      roleLabel: "departamento",
      floorLabel: "planta",
      heistTarget: "la caja fuerte",
      employees: [
        {
          id: "e1",
          name: "Karen",
          lastName: "Cuilla",
          department: "Finanzas",
          entryTime: "06:00",
          exitTime: "14:00",
          floor: 4,
          size: "M",
          clave: "A1",
          carModel: "León",
          carColor: "gris",
          plate: "1234ABC",
          accessLevel: 2,
          seniority: 5,
        },
      ],
      rooms: [{ name: "Archivo", floor: 3 }],
    },
    timerSeconds: 10,
    submitted: false,
    ...overrides,
  };
}
