// Catálogo de packs del recon en código (capa temática por pack; todos heredan UNIVERSAL_POOLS).
// Contenido de ideation/Contenido-Recon-Packs.md §4–§5 (autorado por el subagente `contenido`).
//
// MVP · nivel "reskin universal": aquí van los packs que encajan con el motor actual (atributos
// universales + eje vertical NUMÉRICO). Yate (4), Tren (9) y Gala (16) se reescribieron al contrato §7
// (eje categórico → numérico; coche mantenido; sin estrellas/atributos temáticos): su sabor temático
// pleno (cubiertas/vagones/estrellas, llave maestra, etc.) vuelve con el PR de contenido temático.
// Hechos aquí: 1-9, 10-20 del catálogo (todos salvo 21-22, pendientes). 20 packs activos.

import type { ReconPack } from "../recon";
import { PACK_VANTOR } from "./pack-vantor";

/** Pack #2 — Banco "Arístides" (§5.4). */
const PACK_BANCO: ReconPack = {
  id: "banco",
  name: "Banco Arístides",
  roleLabel: "puesto",
  floorLabel: "nivel",
  floorRange: [-3, 4],
  departments: [
    "Dirección",
    "Subdirección",
    "Gestoría",
    "Caja",
    "Seguridad",
    "Vigilancia",
    "Cámara",
    "Limpieza",
  ],
  rooms: [
    "Cámara A",
    "Cámara B",
    "Antecámara",
    "Sala de Cajas",
    "Ventanillas",
    "Despacho de Dirección",
    "Sala de Control",
    "Recibidor",
  ],
  heistTarget: "los lingotes de la cámara acorazada (nivel −3)",
};

/** Pack #3 — Museo "Pinacoteca Oriol" (§5.1). */
const PACK_MUSEO: ReconPack = {
  id: "museo",
  name: "Pinacoteca Oriol",
  roleLabel: "departamento",
  floorLabel: "planta",
  floorRange: [0, 3],
  departments: [
    "Dirección",
    "Conservación",
    "Vigilancia de sala",
    "Restauración",
    "Taquilla",
    "Limpieza nocturna",
    "Seguridad",
  ],
  rooms: [
    "Sala Goya",
    "Sala Flamenca",
    "Galería de Escultura",
    "Sala Egipcia",
    "Gabinete de Dibujos",
    "Taller de Restauración",
    "Almacén de Obra",
    "Control de Seguridad",
  ],
  heistTarget: "el óleo «La dama del velo» (Sala Goya)",
};

/** Pack #5 — Joyería "Castellane" (§5.6). */
const PACK_JOYERIA: ReconPack = {
  id: "joyeria",
  name: "Joyería Castellane",
  roleLabel: "puesto",
  floorLabel: "planta",
  floorRange: [-1, 1],
  departments: [
    "Dirección",
    "Tasación",
    "Ventas",
    "Seguridad",
    "Vigilancia",
    "Taller",
    "Recepción",
  ],
  rooms: [
    "Vitrina Principal",
    "Salón Privado",
    "Cámara",
    "Taller",
    "Trastienda",
    "Recepción",
    "Sala de Control",
  ],
  heistTarget: "el diamante «Medianoche» de la cámara",
};

/** Pack #6 — Casino "Montecarlo Real" (§5.2). */
const PACK_CASINO: ReconPack = {
  id: "casino",
  name: "Casino Montecarlo Real",
  roleLabel: "puesto",
  floorLabel: "planta",
  floorRange: [0, 2],
  departments: [
    "Gerencia",
    "Jefatura de sala",
    "Crupieres",
    "Caja",
    "Seguridad",
    "Anfitriones VIP",
    "Vigilancia",
  ],
  rooms: [
    "Sala Principal",
    "Sala VIP «Mónaco»",
    "la Jaula",
    "Sala de Póker",
    "Sala de Cámaras",
    "Bar Central",
    "Guardarropa",
    "Office",
  ],
  heistTarget: "la recaudación de la jaula",
};

/** Pack #8 — Gran Hotel "Lumière" (§5.7). */
const PACK_HOTEL: ReconPack = {
  id: "hotel",
  name: "Gran Hotel Lumière",
  roleLabel: "departamento",
  floorLabel: "piso",
  floorRange: [0, 10],
  departments: [
    "Dirección",
    "Conserjería",
    "Botones",
    "Gobernanta",
    "Recepción",
    "Seguridad",
    "Cocina",
    "Limpieza de pisos",
  ],
  rooms: [
    "Recepción",
    "Suite Imperial",
    "Suites VIP",
    "Restaurante",
    "Spa",
    "Cocina",
    "Lencería",
    "Sala de Seguridad",
    "Garaje",
  ],
  heistTarget: "la caja fuerte de la Suite Imperial (piso 10)",
};

/** Pack #10 — Laboratorio biotech "NovaGen" (§5.9). */
const PACK_LAB: ReconPack = {
  id: "lab",
  name: "Laboratorio NovaGen",
  roleLabel: "departamento",
  floorLabel: "nivel",
  floorRange: [-1, 3],
  departments: [
    "Dirección científica",
    "Investigación",
    "Técnicos de laboratorio",
    "Seguridad",
    "Bioseguridad",
    "IT/sistemas",
    "Limpieza",
  ],
  rooms: [
    "Cámara Fría",
    "Laboratorio BSL-3",
    "Laboratorio BSL-2",
    "Sala de Cultivos",
    "Sala de Servidores",
    "Despacho de Dirección",
    "Vestíbulo",
    "Vestuarios",
  ],
  heistTarget: "la muestra sellada de la cámara fría (BSL-3)",
};

/** Pack #4 — Yate "Serena IV" (§5.5). Reescrito al contrato §7: cubiertas numeradas, coche mantenido. */
const PACK_YATE: ReconPack = {
  id: "yate",
  name: "Yate Serena IV",
  roleLabel: "puesto",
  floorLabel: "cubierta",
  floorRange: [0, 5],
  departments: [
    "Capitanía",
    "Oficialidad",
    "Marinería",
    "Escolta",
    "Cocina",
    "Servicio",
    "Máquinas",
  ],
  rooms: [
    "Puente",
    "Camarote Principal",
    "Camarotes de Invitados",
    "Salón",
    "Cocina",
    "Sala de Máquinas",
    "Pañol",
    "Cubierta de Sol",
  ],
  heistTarget: "la caja fuerte del camarote principal (cubierta 5)",
};

/** Pack #9 — Tren "Expreso del Norte" (§5.8). Reescrito al contrato §7: vagones numerados. */
const PACK_TREN: ReconPack = {
  id: "tren",
  name: "Expreso del Norte",
  roleLabel: "puesto",
  floorLabel: "vagón",
  floorRange: [1, 8],
  departments: [
    "Jefatura de tren",
    "Maquinistas",
    "Servicio de a bordo",
    "Seguridad",
    "Cocina",
    "Mozos",
    "Furgón",
  ],
  rooms: [
    "Locomotora",
    "Vagón Restaurante",
    "Coche-cama A",
    "Coche-cama B",
    "Salón",
    "Furgón Blindado",
    "Cocina",
    "Compartimento 3",
  ],
  heistTarget: "el envío sellado del furgón blindado",
};

/** Pack #16 — Gala "Noche de los Astros" (§5.3). Reescrito al contrato §7: zonas numeradas, sin estrellas. */
const PACK_GALA: ReconPack = {
  id: "gala",
  name: "Gala Noche de los Astros",
  roleLabel: "puesto",
  floorLabel: "zona",
  floorRange: [1, 6],
  departments: [
    "Dirección de gala",
    "Estilismo",
    "Seguridad",
    "Prensa",
    "Catering",
    "Protocolo",
    "Técnicos de backstage",
  ],
  rooms: [
    "Backstage",
    "Photocall",
    "Salón de Gala",
    "Camerinos",
    "Control",
    "Acceso VIP",
    "Sala de Prensa",
  ],
  heistTarget: "las joyas prestadas de la alfombra roja (camerinos)",
};

/** Pack #7 — Casa de subastas "Hensley & Roe" (§5.10). */
const PACK_SUBASTAS: ReconPack = {
  id: "subastas",
  name: "Casa de Subastas Hensley & Roe",
  roleLabel: "puesto",
  floorLabel: "planta",
  floorRange: [-1, 4],
  departments: [
    "Dirección",
    "Tasación",
    "Catalogación",
    "Martillo",
    "Recepción",
    "Seguridad",
    "Logística",
  ],
  rooms: [
    "Sala de Subastas",
    "Depósito",
    "Sala de Tasación",
    "Catalogación",
    "Recepción",
    "Almacén Blindado",
    "Sala de Control",
  ],
  heistTarget: "el lote estrella del depósito (Lote 88)",
};

/** Pack #11 — Estudio de cine "Astoria" (§5.11). */
const PACK_ESTUDIO: ReconPack = {
  id: "estudio",
  name: "Estudios Astoria",
  roleLabel: "departamento",
  floorLabel: "plató",
  floorRange: [1, 6],
  departments: [
    "Producción",
    "Dirección",
    "Técnicos",
    "Vestuario",
    "Catering",
    "Seguridad",
    "Iluminación",
  ],
  rooms: [
    "Nave de Decorados",
    "Sala de Montaje",
    "Vestuario",
    "Almacén de Attrezzo",
    "Camerinos",
    "Control",
    "Caja Fuerte",
  ],
  heistTarget: "los premios y la recaudación de la gala (caja del plató 1)",
};

/** Pack #12 — Mansión "Villa Sforza" (§5.12). */
const PACK_MANSION: ReconPack = {
  id: "mansion",
  name: "Villa Sforza",
  roleLabel: "puesto",
  floorLabel: "planta",
  floorRange: [-1, 3],
  departments: [
    "Mayordomía",
    "Servicio",
    "Cocina",
    "Jardinería",
    "Chófer",
    "Seguridad privada",
    "Mantenimiento",
  ],
  rooms: [
    "Biblioteca",
    "Galería de Arte",
    "Despacho",
    "Bodega",
    "Dormitorio Principal",
    "Cocina",
    "Garaje",
    "Sala de Control",
  ],
  heistTarget: "la colección privada de la biblioteca (caja de la planta −1)",
};

/** Pack #13 — Estadio "Coliseo Atlántico" (§5.13). */
const PACK_ESTADIO: ReconPack = {
  id: "estadio",
  name: "Coliseo Atlántico",
  roleLabel: "puesto",
  floorLabel: "nivel",
  floorRange: [0, 5],
  departments: [
    "Dirección",
    "Taquilla",
    "Azafatas",
    "Mantenimiento",
    "Seguridad",
    "Limpieza",
    "Megafonía",
  ],
  rooms: [
    "Taquilla Central",
    "Palco VIP",
    "Sala de Prensa",
    "Vestuarios",
    "Sala de Control",
    "Almacén",
    "Caja de Recaudación",
    "Grada Norte",
  ],
  heistTarget: "la recaudación de taquilla y palcos VIP (día de final)",
};

/** Pack #14 — Terminal de carga "Hangar 7" (§5.14). */
const PACK_TERMINAL: ReconPack = {
  id: "terminal",
  name: "Terminal de Carga Hangar 7",
  roleLabel: "puesto",
  floorLabel: "nave",
  floorRange: [1, 5],
  departments: ["Pista", "Aduana", "Logística", "Seguridad", "Pilotaje", "Carga", "Mantenimiento"],
  rooms: [
    "Pista",
    "Aduana",
    "Almacén Blindado",
    "Torre de Control",
    "Zona de Carga",
    "Oficinas",
    "Hangar 7",
    "Sala de Control",
  ],
  heistTarget: "el cargamento de oro y diamantes en tránsito (Hangar 7)",
};

/** Pack #15 — Casa de la Moneda "Real Fábrica" (§5.15). */
const PACK_MONEDA: ReconPack = {
  id: "moneda",
  name: "Real Fábrica de la Moneda",
  roleLabel: "puesto",
  floorLabel: "nivel",
  floorRange: [-1, 3],
  departments: [
    "Dirección",
    "Imprenta",
    "Grabado",
    "Control de calidad",
    "Seguridad",
    "Vigilancia",
    "Mantenimiento",
  ],
  rooms: [
    "Nave de Imprenta",
    "Taller de Grabado",
    "Cámara de Planchas",
    "Control de Calidad",
    "Almacén Blindado",
    "Dirección",
    "Sala de Control",
  ],
  heistTarget: "las planchas y los billetes nuevos de la cámara",
};

/** Pack #17 — Crucero "Odisea" (§5.16). */
const PACK_CRUCERO: ReconPack = {
  id: "crucero",
  name: "Crucero Odisea",
  roleLabel: "puesto",
  floorLabel: "cubierta",
  floorRange: [0, 8],
  departments: [
    "Capitanía",
    "Oficialidad",
    "Animación",
    "Servicio",
    "Seguridad",
    "Cocina",
    "Máquinas",
  ],
  rooms: [
    "Puente",
    "Casino de a Bordo",
    "Joyería",
    "Salón Principal",
    "Camarotes VIP",
    "Cocina",
    "Sala de Máquinas",
    "Sala de Control",
  ],
  heistTarget: "la caja del casino de a bordo (cubierta principal)",
};

/** Pack #18 — Bodega "Pagos de Lúculo" (§5.17). */
const PACK_BODEGA: ReconPack = {
  id: "bodega",
  name: "Pagos de Lúculo",
  roleLabel: "puesto",
  floorLabel: "nivel",
  floorRange: [-2, 2],
  departments: [
    "Dirección",
    "Enología",
    "Bodegueros",
    "Sumillería",
    "Seguridad",
    "Vigilancia",
    "Mantenimiento",
  ],
  rooms: [
    "Cava de Añadas",
    "Sala de Barricas",
    "Sala de Cata",
    "Embotellado",
    "Despacho de Dirección",
    "Almacén",
    "Sala de Control",
  ],
  heistTarget: "las añadas de culto de la cava (nivel −2)",
};

/** Pack #19 — Startup "Quantia" (§5.18). */
const PACK_STARTUP: ReconPack = {
  id: "startup",
  name: "Startup Quantia",
  roleLabel: "departamento",
  floorLabel: "planta",
  floorRange: [0, 6],
  departments: [
    "Dirección",
    "Ingeniería",
    "Soporte",
    "Diseño",
    "Seguridad",
    "Operaciones",
    "Datos",
  ],
  rooms: [
    "Open Space",
    "Sala de Servidores",
    "Sala de Juntas",
    "Laboratorio",
    "Despacho de Dirección",
    "Office",
    "Sala de Control",
  ],
  heistTarget: "el prototipo y la cartera de criptomonedas (sala de servidores)",
};

/** Pack #20 — Tesoro de la catedral "San Cristóbal" (§5.19). */
const PACK_CATEDRAL: ReconPack = {
  id: "catedral",
  name: "Catedral de San Cristóbal",
  roleLabel: "puesto",
  floorLabel: "nivel",
  floorRange: [-1, 3],
  departments: [
    "Cabildo",
    "Sacristía",
    "Guías",
    "Restauración",
    "Coro",
    "Seguridad",
    "Mantenimiento",
  ],
  rooms: [
    "Capilla Mayor",
    "Nave Central",
    "Cripta",
    "Tesoro",
    "Sacristía",
    "Claustro",
    "Sala de Control",
  ],
  heistTarget: "la reliquia y la custodia del tesoro de la cripta",
};

/** Packs disponibles para generar el recon (todos compatibles con el motor universal). */
export const RECON_PACKS: ReconPack[] = [
  PACK_VANTOR,
  PACK_BANCO,
  PACK_MUSEO,
  PACK_JOYERIA,
  PACK_CASINO,
  PACK_HOTEL,
  PACK_LAB,
  PACK_YATE,
  PACK_TREN,
  PACK_GALA,
  PACK_SUBASTAS,
  PACK_ESTUDIO,
  PACK_MANSION,
  PACK_ESTADIO,
  PACK_TERMINAL,
  PACK_MONEDA,
  PACK_CRUCERO,
  PACK_BODEGA,
  PACK_STARTUP,
  PACK_CATEDRAL,
];

/** Elige un pack de forma determinista a partir de la semilla de la ronda (auditable). */
export function pickPack(seed: number): ReconPack {
  const index = Math.abs(seed) % RECON_PACKS.length;
  return RECON_PACKS[index] as ReconPack;
}
