import { Screen } from "@/components/Screen";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { mt } from "./mock";

interface Entry {
  to: string;
  code: string;
  title: { es: string; en: string };
  desc: { es: string; en: string };
}

const ENTRIES: Entry[] = [
  {
    to: "hud",
    code: "HUD",
    title: { es: "HUD (barra de juego)", en: "HUD (game bar)" },
    desc: {
      es: "Fase, reloj de ventana y chip de rol en los tres roles.",
      en: "Phase, window clock and role chip across the three roles.",
    },
  },
  {
    to: "reveal",
    code: "S8",
    title: { es: "Reveal de rol", en: "Role reveal" },
    desc: {
      es: "Carta que giras; buitre en dos tiempos.",
      en: "Card you flip; vulture in two beats.",
    },
  },
  {
    to: "recon",
    code: "S10",
    title: { es: "Reconocimiento (recon)", en: "Recon" },
    desc: { es: "Estudio del dossier → test contrarreloj.", en: "Study the dossier → timed quiz." },
  },
  {
    to: "codelock",
    code: "PoC",
    title: { es: "La Combinación (PoC)", en: "The Combination (PoC)" },
    desc: {
      es: "Recon alternativo tipo Mastermind: código de la alarma + papeletas de coartada.",
      en: "Mastermind-style alternative recon: alarm code + alibi tickets.",
    },
  },
  {
    to: "getaway",
    code: "PoC",
    title: { es: "La Huida (PoC)", en: "The Getaway (PoC)" },
    desc: {
      es: "Recon tipo carrera: esquiva vallas en 3 carriles; cada control es una papeleta.",
      en: "Racing recon: dodge barriers on 3 lanes; each checkpoint is a ticket.",
    },
  },
  {
    to: "lookout",
    code: "S15",
    title: { es: "Vigía: elegir objetivo", en: "Lookout: pick a target" },
    desc: { es: "A quién vigilar esta noche.", en: "Who to watch tonight." },
  },
  {
    to: "vault-loyal",
    code: "S11",
    title: { es: "La Bóveda (honrado)", en: "The Vault (loyal)" },
    desc: { es: "Solo aportas tu parte entera.", en: "You just hand in your full share." },
  },
  {
    to: "vault",
    code: "S12",
    title: { es: "La Bóveda (buitre)", en: "The Vault (vulture)" },
    desc: {
      es: "El dial de tajada y el olfato del confidente.",
      en: "The cut dial and the informant's nose.",
    },
  },
  {
    to: "conclave",
    code: "S13",
    title: { es: "El Conclave", en: "The Roost" },
    desc: { es: "Los buitres deciden a quién delatar.", en: "Vultures pick who to tip off." },
  },
  {
    to: "recruitment",
    code: "S14",
    title: { es: "Reclutamiento", en: "Recruitment" },
    desc: {
      es: "La oferta privada de cambiar de bando.",
      en: "The private offer to switch sides.",
    },
  },
  {
    to: "dawn",
    code: "S16",
    title: { es: "El Amanecer", en: "Dawn" },
    desc: {
      es: "El recuento: botín, caídas y tu sobre.",
      en: "The count: haul, who fell, your envelope.",
    },
  },
  {
    to: "reckoning",
    code: "S17",
    title: { es: "Ajuste de cuentas", en: "The Reckoning" },
    desc: { es: "Debate y voto público a quién expulsar.", en: "Debate and public vote to expel." },
  },
  {
    to: "board",
    code: "S19",
    title: { es: "El Tablón", en: "The Board" },
    desc: { es: "Las 4 lentes de deducción pública.", en: "The 4 lenses of public deduction." },
  },
  {
    to: "chat",
    code: "S20",
    title: { es: "Chat general", en: "General chat" },
    desc: {
      es: "Canal abierto toda la partida (drawer desde la cabecera) + menciones.",
      en: "Channel open all game (drawer from the header) + mentions.",
    },
  },
  {
    to: "expulsion-reveal",
    code: "R-04",
    title: { es: "Reveal de expulsión", en: "Expulsion reveal" },
    desc: {
      es: "Recuento → tarjeta con el nombre → al tocarla, el bando.",
      en: "Vote count → card with the name → tap to reveal the side.",
    },
  },
  {
    to: "finale",
    code: "F-01",
    title: { es: "Secuencia de fin", en: "Finale sequence" },
    desc: {
      es: "Último amanecer (como siempre) → desenlace → ganador y quiénes eran los buitres.",
      en: "Last dawn (as always) → ending → winner and who the vultures were.",
    },
  },
  {
    to: "fallen",
    code: "S22",
    title: { es: "El caído", en: "The fallen" },
    desc: {
      es: "Por qué has caído, qué cobras y qué puedes seguir haciendo.",
      en: "Why you fell, what you get and what you can still do.",
    },
  },
  {
    to: "dossier",
    code: "S24",
    title: { es: "El Expediente", en: "The Dossier" },
    desc: {
      es: "El gran reveal: reparto y la verdad.",
      en: "The big reveal: payout and the truth.",
    },
  },
];

/**
 * Fecha y hora de la última actualización de las maquetas (último commit que tocó `mockups/` o `game/`,
 * fijado en el build por `vite.config.ts`), en la hora local de quien mira. `null` si no hay dato.
 */
function mockupsUpdatedAt(): { iso: string; label: string } | null {
  const iso = import.meta.env.VITE_MOCKUPS_UPDATED_AT as string | undefined;
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const label = new Intl.DateTimeFormat(mt("es-ES", "en-GB"), {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
  return { iso, label };
}

/** Galería de maquetas: punto de entrada para revisar la primera versión de cada pantalla. */
export function MockupsIndex() {
  const updatedAt = mockupsUpdatedAt();
  return (
    <Screen>
      <Reveal>
        <header className="text-center">
          <p className="font-display text-2xl font-extrabold uppercase tracking-tight">
            <span className="text-foreground">{mt("Maquetas", "Mockups")}</span>{" "}
            <span className="text-gold">· An Honest Job</span>
          </p>
          <p className="mt-1 text-balance text-sm text-muted-foreground">
            {mt(
              "Primera versión visual de las pantallas de juego. Datos de ejemplo, aún sin cablear.",
              "First visual pass of the game screens. Sample data, not wired yet.",
            )}
          </p>
          {updatedAt && (
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              {mt("Última actualización: ", "Last updated: ")}
              <time dateTime={updatedAt.iso}>{updatedAt.label}</time>
            </p>
          )}
        </header>
      </Reveal>

      <Stagger className="flex flex-col gap-2">
        {ENTRIES.map((e) => (
          <StaggerItem key={e.to}>
            <Link
              to={`/mockups/${e.to}`}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/50"
            >
              <span className="grid h-10 w-12 shrink-0 place-items-center rounded-md border border-primary/30 font-mono text-xs text-primary">
                {e.code}
              </span>
              <div className="flex-1">
                <p className="font-medium">{mt(e.title.es, e.title.en)}</p>
                <p className="text-xs text-muted-foreground">{mt(e.desc.es, e.desc.en)}</p>
              </div>
              <ChevronRight
                className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden
              />
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </Screen>
  );
}
