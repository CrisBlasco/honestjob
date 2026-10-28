// Constantes de DOMINIO que el cliente usa solo para GATING de UI.
// El Durable Object es la UNICA autoridad y valida de verdad (Convenciones §3); esto es "cliente tonto".
// Valores fijados en diseno (packages/rules roles.ts: MIN=5, MAX=20; Vigia solo con N>=8).

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 20;

/** El Vigía solo es válido con 8+ jugadores (validateRoleSetup lo rechaza por debajo). */
export const LOOKOUT_MIN_PLAYERS = 8;
