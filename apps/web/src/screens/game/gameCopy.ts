// Copy local de las pantallas VIVAS del juego (MVP). Como en los mockups (screens/mockups/mock.ts),
// usamos un mini-i18n local `mt(es,en)`; es aceptable para este MVP (no migramos todo a i18n.ts).
// El copy final de El Perista vive en diseno/i18n-Strings.md; se consolidará más adelante.

import { getLocale } from "@/lib/i18n";

/** Mini-i18n local: elige ES/EN por locale sin tocar el diccionario global. */
export function mt(es: string, en: string): string {
  return getLocale() === "es" ? es : en;
}

/**
 * Formatea un `deadline` (ms epoch) como tiempo restante legible: "5 h 12 m", "48 m", "0:45".
 * `null` si no hay deadline o ya venció (el llamante decide qué pintar).
 */
export function formatCountdown(deadline: number | null, now: number): string | null {
  if (deadline == null) return null;
  const remaining = deadline - now;
  if (remaining <= 0) return null;
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours} h ${minutes} m`;
  if (minutes >= 10) return `${minutes} m`;
  // Último tramo: formato mm:ss (la urgencia se nota).
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Nick de un jugador por id (o un guion si no está). */
export function nickOf(players: { id: string; nickname: string }[], id: string | null | undefined) {
  if (!id) return "—";
  return players.find((p) => p.id === id)?.nickname ?? "—";
}

// --- VAULT-01: feedback del Reconocimiento (propio en el Vault; de banda en el Amanecer) ---

/**
 * Feedback del recon PROPIO del jugador (en el Vault/LoyalVault), según SUS aciertos y rol. No usa datos de
 * banda (el buitre apuesta "a ciegas"). `null` si aún no hay resultado. Tono invertido para el buitre.
 */
export function ownReconFeedback(
  results: { chosenIndex: number | null; correctIndex: number }[] | undefined,
  isVulture: boolean,
): string | null {
  if (!results || results.length === 0) return null;
  const hits = results.filter((r) => r.chosenIndex === r.correctIndex).length;
  const good = hits / results.length >= 0.6;
  if (isVulture) {
    return good
      ? mt(
          "Lo clavaste. Mala jugada para ti: si la banda también miró, la bóveda queda nítida y tu tajada canta.",
          "You nailed it. Bad play for you: if the crew looked too, the vault turns crystal clear and your cut will show.",
        )
      : mt(
          "Fallaste de lo lindo. Y eso, carroña, te viene bien: cuanto más se emborrona el plano, más a oscuras se roba.",
          "You botched it. And that, scavenger, suits you fine: the blurrier the blueprint, the darker the stealing.",
        );
  }
  return good
    ? mt(
        "Lo clavaste: más dinero para el golpe y más papeletas para la coartada. Si la banda también acierta, se sabrá cuánto se roba.",
        "You nailed it: more money for the job and more alibi tickets. If the crew does well too, you'll know how much gets stolen.",
      )
    : mt(
        "Se te escapó medio plano. Esperemos que el resto mirara mejor que tú.",
        "Half the blueprint slipped past you. Let's hope the rest looked harder than you did.",
      );
}

/** Etiqueta de calidad del recon de banda por `reconTeamScore` (0–1) — VAULT-01 (amanecer). */
export function reconQualityLabel(teamScore: number): string {
  if (teamScore >= 0.8) return mt("Plano impecable", "Flawless blueprint");
  if (teamScore >= 0.6) return mt("Buen plano", "Solid blueprint");
  if (teamScore >= 0.4) return mt("Plano justito", "Shaky blueprint");
  return mt("Plano chapucero", "Botched blueprint");
}

/** Efecto del recon en el bote (cualitativo), por `reconTeamScore` — VAULT-01 (amanecer). */
export function reconLootEffect(teamScore: number): string {
  if (teamScore >= 0.6)
    return mt(
      "El plano cundió: el botín engordó bien.",
      "The blueprint paid off: the haul grew nicely.",
    );
  if (teamScore >= 0.4)
    return mt(
      "El plano cumplió a medias: el botín subió lo justo.",
      "The blueprint half-delivered: the haul rose just a bit.",
    );
  return mt(
    "Con ese plano, al botín le entró poco.",
    "With that blueprint, little made it into the haul.",
  );
}

/**
 * Consecuencia del recon de banda, por rol y visibilidad de la bóveda — VAULT-01 (amanecer). La frontera
 * clara/a ciegas la decide el servidor (`vaultBlind`); el tono se invierte para el buitre.
 */
export function bandReconConsequence(vaultBlind: boolean, isVulture: boolean): string {
  if (isVulture) {
    return vaultBlind
      ? mt(
          "La bóveda guardó bien el secreto. Buena noche para quien supo aprovecharla.",
          "The vault kept its secret well. A good night for whoever made the most of it.",
        )
      : mt(
          "Bóveda nítida: todos ven cuánto se robó entre todos (no quién). Robar mucho aquí sube la sospecha.",
          "Clear vault: everyone sees how much was stolen in total (not by whom). Stealing a lot here raises suspicion.",
        );
  }
  return vaultBlind
    ? mt(
        "Se robó a oscuras. Si alguien picó, cualquiera sabe cuánto.",
        "Stealing in the dark. If someone skimmed, who knows how much.",
      )
    : mt(
        "La bóveda quedó clara: sabéis exactamente cuánto se robó, aunque no quién.",
        "The vault came out clear: you know exactly how much was stolen, though not by whom.",
      );
}
