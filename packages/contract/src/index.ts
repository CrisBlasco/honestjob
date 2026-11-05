// Contrato compartido entre cliente y servidor (v1).
// - phases: la máquina de estados y los enums de dominio.
// - views:  lo que serializeFor(player) devuelve por rol (público / privado / extras de buitre).
// - actions: lo que el cliente propone, validado con zod (el servidor es la autoridad).
// - auth: alta/login sin contraseña (magic link).
//
// REGLA DE ORO: la "verdad" completa vive en el servidor; al cliente solo viaja la "vista" filtrada.

export * from "./phases";
export * from "./views";
export * from "./actions";
export * from "./chat";
export * from "./auth";
export * from "./stats";
