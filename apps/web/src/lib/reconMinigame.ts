import type { ReconMinigame } from "@repo/contract";
import { t } from "./i18n";

/** Opciones del anfitrión para el minijuego del recon (orden del selector). */
export const RECON_MINIGAME_OPTIONS: readonly ReconMinigame[] = [
  "mixed",
  "trivia",
  "codeLock",
  "getaway",
];

/** Etiqueta visible de cada opción. */
export function reconMinigameLabel(minigame: ReconMinigame): string {
  if (minigame === "trivia") return t("ui.onboarding.reconPlano");
  if (minigame === "codeLock") return t("ui.onboarding.reconCombinacion");
  if (minigame === "getaway") return t("ui.onboarding.reconHuida");
  return t("ui.onboarding.reconMezcla");
}
