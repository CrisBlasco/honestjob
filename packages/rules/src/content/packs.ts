// Catálogo de packs del recon en código (capa temática por pack; todos heredan UNIVERSAL_POOLS).
// Contenido de ideation/Contenido-Recon-Packs.md §4–§5 (autorado por el subagente `contenido`).
//
// MVP · nivel "reskin universal": aquí van los packs que encajan con el motor actual (atributos
// universales + eje vertical NUMÉRICO). Los packs con eje categórico o que alteran atributos base —
// Yate (4, cubiertas, sin coche), Tren (9, vagones), Gala (16, zonas + estrellas) — esperan al soporte
// de atributos temáticos (PR de contenido temático). Hechos aquí: 1, 2, 3, 5, 6, 8, 10.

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

/** Packs disponibles para generar el recon (todos compatibles con el motor universal). */
export const RECON_PACKS: ReconPack[] = [
  PACK_VANTOR,
  PACK_BANCO,
  PACK_MUSEO,
  PACK_JOYERIA,
  PACK_CASINO,
  PACK_HOTEL,
  PACK_LAB,
];

/** Elige un pack de forma determinista a partir de la semilla de la ronda (auditable). */
export function pickPack(seed: number): ReconPack {
  const index = Math.abs(seed) % RECON_PACKS.length;
  return RECON_PACKS[index] as ReconPack;
}
