// Datos y copys de las MAQUETAS (primera versión visual de las pantallas de juego).
// OJO: esto es solo para iterar el look — NO está cableado al backend ni al contrato.
// El copy final de El Perista y los strings viven en diseno/i18n-Strings.md (se wirea al implementar).

import { getLocale } from "@/lib/i18n";
import type { ReconDossierView, RoomView } from "@repo/contract";

/** Mini-i18n local de las maquetas: elige ES/EN por locale sin tocar el diccionario global. */
export function mt(es: string, en: string): string {
  return getLocale() === "es" ? es : en;
}

export type Band = "loyal" | "vulture";
export type PlayerStatus = "alive" | "detained" | "voted-out";

export interface MockPlayer {
  id: string;
  nick: string;
  status: PlayerStatus;
  band: Band;
  isLookout?: boolean;
  reconHits: number;
  reconAsked: number;
  /** Alijo acumulado (solo buitres); para el Expediente. */
  stash?: number;
}

/** La banda de ejemplo (nicks con sabor, como en los wireframes). */
export const PLAYERS: MockPlayer[] = [
  { id: "p1", nick: "El Cerebro", status: "alive", band: "loyal", reconHits: 13, reconAsked: 15 },
  {
    id: "p2",
    nick: "El Relojero",
    status: "alive",
    band: "loyal",
    isLookout: true,
    reconHits: 14,
    reconAsked: 15,
  },
  { id: "p3", nick: "La Gata", status: "alive", band: "loyal", reconHits: 11, reconAsked: 15 },
  {
    id: "p4",
    nick: "La Sombra",
    status: "alive",
    band: "vulture",
    reconHits: 10,
    reconAsked: 15,
    stash: 540,
  },
  {
    id: "p5",
    nick: "El Chófer",
    status: "alive",
    band: "vulture",
    reconHits: 9,
    reconAsked: 15,
    stash: 410,
  },
  {
    id: "p6",
    nick: "La Viuda",
    status: "detained",
    band: "vulture",
    reconHits: 9,
    reconAsked: 15,
    stash: 180,
  },
  {
    id: "p7",
    nick: "El Fontanero",
    status: "detained",
    band: "loyal",
    reconHits: 7,
    reconAsked: 10,
  },
  { id: "p8", nick: "El Nene", status: "voted-out", band: "loyal", reconHits: 5, reconAsked: 6 },
];

/** Iniciales para el avatar (2 letras, sin artículo). */
export function initials(nick: string): string {
  const words = nick.replace(/^(el|la|los|las)\s+/i, "").split(/\s+/);
  const a = words[0]?.[0] ?? "";
  const b = words[1]?.[0] ?? words[0]?.[1] ?? "";
  return (a + b).toUpperCase();
}

/**
 * Dossier del recon (Reconocimiento) con la MISMA forma que el real (`ReconDossierView`), para que la
 * maqueta reutilice el componente `DossierList` del front y no se desincronice (regla en CLAUDE.md).
 */
export const RECON_DOSSIER: ReconDossierView = {
  roleLabel: "departamento",
  floorLabel: "planta",
  heistTarget: "la caja fuerte de Dirección (planta 12)",
  employees: [
    {
      id: "e0",
      name: "Karen",
      lastName: "Cuilla",
      department: "Finanzas",
      entryTime: "06:00",
      exitTime: "14:00",
      floor: 4,
      size: "M",
      clave: "cuilla42",
      carModel: "Seat León",
      carColor: "gris",
      plate: "4821",
      accessLevel: 5,
      seniority: 12,
      familiar: { kind: "hija", name: "Lucía" },
    },
    {
      id: "e1",
      name: "Roberto",
      lastName: "Salas",
      department: "IT",
      entryTime: "09:00",
      exitTime: "18:00",
      floor: 2,
      size: "L",
      clave: "salas17",
      carModel: "Audi A3",
      carColor: "negro",
      plate: "7733",
      accessLevel: 3,
      seniority: 4,
      managerId: "e0",
    },
    {
      id: "e2",
      name: "Marta",
      lastName: "Venta",
      department: "Legal",
      entryTime: "08:30",
      exitTime: "16:30",
      floor: 5,
      size: "S",
      clave: "venta88",
      carModel: "Mini",
      carColor: "rojo",
      plate: "1290",
      accessLevel: 4,
      seniority: 7,
    },
    {
      id: "e3",
      name: "Luis",
      lastName: "Prado",
      department: "Seguridad",
      entryTime: "22:00",
      exitTime: "06:00",
      floor: 1,
      size: "XL",
      clave: "prado31",
      carModel: "Furgoneta",
      carColor: "blanca",
      plate: "5540",
      accessLevel: 2,
      seniority: 9,
    },
    {
      id: "e4",
      name: "Ana",
      lastName: "Ruiz",
      department: "RRHH",
      entryTime: "07:45",
      exitTime: "15:45",
      floor: 3,
      size: "M",
      clave: "ruiz55",
      carModel: "Renault Clio",
      carColor: "azul",
      plate: "6612",
      accessLevel: 4,
      seniority: 6,
      familiar: { kind: "hijo", name: "Mateo" },
    },
    {
      id: "e5",
      name: "Dani",
      lastName: "Mota",
      department: "Limpieza",
      entryTime: "05:30",
      exitTime: "13:30",
      floor: 0,
      size: "M",
      clave: "mota23",
      carModel: "Moto",
      carColor: "negra",
      plate: "0099",
      accessLevel: 5,
      seniority: 2,
    },
  ],
  rooms: [
    { name: "Archivo", floor: 3 },
    { name: "Sala de servidores", floor: 2 },
    { name: "Bóveda", floor: 0 },
    { name: "Despacho de dirección", floor: 5 },
  ],
};

export interface ReconQuestion {
  text: string;
  options: string[];
  correctIndex: number;
}

export const RECON_QUESTIONS: ReconQuestion[] = [
  {
    text: mtText("¿Quién conduce el Seat León gris?", "Who drives the grey Seat León?"),
    options: ["Karen Cuilla", "Roberto Salas", "Marta Venta", "Luis Prado"],
    correctIndex: 0,
  },
  {
    text: mtText("¿En qué planta trabaja Legal?", "Which floor is Legal on?"),
    options: ["Planta 2", "Planta 5", "Planta 3", "Planta 1"],
    correctIndex: 1,
  },
  {
    text: mtText("¿Quién entra más temprano?", "Who clocks in earliest?"),
    options: ["Karen", "Dani Mota", "Ana Ruiz", "Luis Prado"],
    correctIndex: 1,
  },
  {
    text: mtText("¿Quién tiene las llaves del archivo?", "Who holds the archive keys?"),
    options: ["Marta Venta", "Ana Ruiz", "Roberto Salas", "Dani Mota"],
    correctIndex: 1,
  },
  {
    text: mtText("¿Quién hace la ronda nocturna?", "Who does the night round?"),
    options: ["Dani Mota", "Roberto Salas", "Luis Prado", "Karen Cuilla"],
    correctIndex: 2,
  },
];

// Helper usable en nivel de módulo (mt() lee locale en runtime; aquí fijamos al evaluar).
function mtText(es: string, en: string): string {
  return mt(es, en);
}

/**
 * TIP-01 — `RoomView` MÍNIMO para alimentar el chip real `HowToPlay` desde las maquetas sin cablear el
 * backend. `helpText` solo lee `self.role`, `self.isLookout` y `vulture?.{allyIds,canRecruit}`; el resto
 * del contrato no se consulta para la ayuda, así que un parcial casteado es seguro AQUÍ (solo maquetas).
 * Variantes: honrado, buitre (con cómplices) y vigía (honrado con poder).
 */
export type MockHelpRole = "loyal" | "vulture" | "lookout";

export function mockHelpRoom(role: MockHelpRole): RoomView {
  const isVulture = role === "vulture";
  const base = {
    self: {
      role: isVulture ? "vulture" : "loyal",
      isLookout: role === "lookout",
    },
  } as unknown as RoomView;
  if (isVulture) {
    (base as { vulture?: { allyIds: string[]; canRecruit: boolean } }).vulture = {
      allyIds: ["p5"], // El Chófer — un cómplice (variante "buitre acompañado")
      canRecruit: false,
    };
  }
  return base;
}

export const HEIST_PITCH = {
  es: "El Serena IV. Mar abierto, un magnate dormido y una caja en el camarote de proa.",
  en: "The Serena IV. Open sea, a sleeping tycoon and a safe in the forward cabin.",
};

/** Reveal del golpe (S10, antes de estudiar): titular + ambiente, sin datos que memorizar. */
export const HEIST_REVEAL = {
  title: { es: "El Serena IV", en: "The Serena IV" },
  // objetivoDelGolpe del pack, en voz de El Perista.
  pitch: {
    es: "Mar abierto, un magnate dormido y una caja en el camarote de proa. Dentro, el botín de esta noche.",
    en: "Open sea, a sleeping tycoon and a safe in the forward cabin. Inside, tonight's haul.",
  },
  // recon-reveal: qué buscamos y por qué estudiar (copy fijo).
  framing: {
    es: "Lo que buscamos: esa caja. Para llegar hay que conocer a la tripulación — quién entra, cuándo y con qué llave. Eso es lo que vas a estudiar en El Plano.",
    en: "What we're after: that safe. To reach it you need to know the crew — who goes in, when, and with which key. That's what you'll study in The Blueprint.",
  },
  note: {
    es: "La banda entra junta: lo que no sepas, lo paga todo el mundo.",
    en: "The crew goes in together: whatever you miss, everyone pays for.",
  },
};
