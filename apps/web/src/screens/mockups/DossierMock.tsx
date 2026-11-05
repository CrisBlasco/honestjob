import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { motion, useReducedMotion } from "framer-motion";
import { Feather, Share2, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";
import { Segmented } from "./BoardMock";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Tab = "split" | "truth" | "you";

/** S24 — El Expediente: el Tablón desclasificado (🙈→🌐) + Reparto · La verdad · Tu partida. */
export function DossierMock() {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("split");

  const tabs = [
    { id: "split", label: mt("Reparto", "Payout") },
    { id: "truth", label: mt("La verdad", "The truth") },
    { id: "you", label: mt("Tu partida", "Your game") },
  ];

  return (
    <Screen>
      <MockTopBar title={mt("Expediente · S24", "The Dossier · S24")} />

      <motion.header
        initial={reduce ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-xl border border-primary/30 bg-card/70 p-4"
      >
        <span className="absolute right-3 top-3 -rotate-12 rounded border-2 border-destructive/60 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-widest text-destructive/80">
          {mt("Desclasificado", "Declassified")}
        </span>
        <p className="font-display text-lg uppercase tracking-wide text-gold">
          {mt("Expediente", "The Dossier")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {mt(
            "Honrados GANAN · 5 cobran · botín 3.300 · 2 buitres",
            "Loyal WIN · 5 paid · haul 3,300 · 2 vultures",
          )}
        </p>
      </motion.header>

      <Segmented items={tabs} active={tab} onChange={(id) => setTab(id as Tab)} />

      {tab === "split" && <Split />}
      {tab === "truth" && <Truth />}
      {tab === "you" && <YouTab />}
    </Screen>
  );
}

function Split() {
  const loyal = [
    {
      nick: "El Relojero",
      tag: mt("🛡 Vigía", "🛡 Lookout"),
      base: 330,
      merit: 298,
      total: 628,
      medal: "star" as const,
    },
    { nick: "El Cerebro", tag: mt("honrado", "loyal"), base: 330, merit: 205, total: 535 },
    { nick: "La Gata", tag: mt("honrado", "loyal"), base: 330, merit: 150, total: 480 },
    { nick: "El Nene", tag: mt("honrado ✖", "loyal ✖"), base: 330, merit: 122, total: 452 },
  ];
  const vultures = [
    {
      nick: "El Chófer",
      tag: mt("buitre (perdió)", "vulture (lost)"),
      stash: 410,
      medal: "feather" as const,
    },
    { nick: "La Viuda", tag: mt("buitre (cazada R2)", "vulture (caught R2)"), stash: 180 },
  ];
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted-foreground">
        {mt(
          "EL REPARTO · botín 3.300 (base 50% + mérito 50%)",
          "THE PAYOUT · haul 3,300 (base 50% + merit 50%)",
        )}
      </p>
      <div className="flex flex-col gap-2">
        {loyal.map((p, i) => (
          <div
            key={p.nick}
            className="flex items-center gap-3 rounded-lg border border-loyal/20 bg-card px-4 py-3"
          >
            <span className="w-6 text-center text-lg">{["🥇", "🥈", "🥉"][i] ?? ""}</span>
            <div className="flex-1">
              <p className="flex items-center gap-1.5 font-medium">
                {p.nick}
                {p.medal === "star" && (
                  <span className="inline-flex items-center gap-1 text-xs text-primary">
                    <Star className="h-3 w-3" aria-hidden />{" "}
                    {mt("mejor detective", "top detective")}
                  </span>
                )}
              </p>
              <p className="font-mono text-xs text-muted-foreground">{p.tag}</p>
            </div>
            <div className="tabular text-right text-sm">
              <span className="text-muted-foreground">
                {p.base} + {p.merit}
              </span>
              <br />
              <span className="font-bold text-loyal">= {p.total}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex flex-col gap-2">
        {vultures.map((v) => (
          <div
            key={v.nick}
            className="flex items-center gap-3 rounded-lg border border-stash/20 bg-card px-4 py-3"
          >
            <Feather className="h-5 w-5 text-stash" aria-hidden />
            <div className="flex-1">
              <p className="flex items-center gap-1.5 font-medium">
                {v.nick}
                {v.medal === "feather" && (
                  <span className="text-xs text-stash">
                    {mt("🪶 mejor buitre", "🪶 top vulture")}
                  </span>
                )}
              </p>
              <p className="font-mono text-xs text-muted-foreground">{v.tag}</p>
            </div>
            <span className="tabular text-sm text-stash">
              {mt("alijo", "stash")} {v.stash}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs italic text-muted-foreground">
        {mt(
          "ⓘ Mérito = recon + puntería de voto. ⚡ Bono de golpe limpio: no aplicó (hubo reclutamiento).",
          "ⓘ Merit = recon + voting accuracy. ⚡ Clean-job bonus: didn't apply (there was recruiting).",
        )}
      </p>
    </div>
  );
}

/** Crónica mock golpe a golpe, agrupada por ronda (EXP-01). Cada línea revela un secreto del final:
 *  tajadas, confidente, coartada, delación, reclutamiento, voto. */
const CHRONICLE: { round: number; lines: { es: string; en: string }[] }[] = [
  {
    round: 1,
    lines: [
      {
        es: "💰 Tajadas: La Viuda picoteó 120 · El Chófer 60",
        en: "💰 Skims: La Viuda took 120 · El Chófer 60",
      },
      {
        es: "🐦 El confidente apuntó a La Viuda (la que más picoteó)",
        en: "🐦 The informant pointed at La Viuda (skimmed the most)",
      },
      {
        es: "🛡 Coartada: La Gata (nadie la delató esa noche)",
        en: "🛡 Alibi: La Gata (no one tipped her off that night)",
      },
      {
        es: "🚔 Delación: El Fontanero (honrado) → detenido",
        en: "🚔 Tip-off: El Fontanero (loyal) → held",
      },
    ],
  },
  {
    round: 2,
    lines: [
      {
        es: "💰 Tajadas: El Chófer picoteó 180 (déficit visible)",
        en: "💰 Skims: El Chófer took 180 (visible deficit)",
      },
      {
        es: "🚔 Delación: La Gata (coartada activa) → la delación falló",
        en: "🚔 Tip-off: La Gata (alibi active) → the tip-off failed",
      },
      {
        es: "🗳️ Ajuste: El Nene expulsado (4 votos) → era HONRADO",
        en: "🗳️ Reckoning: El Nene voted out (4 votes) → was LOYAL",
      },
    ],
  },
  {
    round: 3,
    lines: [
      {
        es: "🤝 Reclutamiento: El Chófer → La Sombra: ACEPTÓ (nuevo buitre)",
        en: "🤝 Recruiting: El Chófer → La Sombra: ACCEPTED (new vulture)",
      },
      {
        es: "🛡 Coartada: El Cerebro",
        en: "🛡 Alibi: El Cerebro",
      },
      {
        es: "🗳️ Ajuste: El Chófer expulsado (3 votos) → era BUITRE",
        en: "🗳️ Reckoning: El Chófer voted out (3 votes) → was VULTURE",
      },
    ],
  },
];

/** TAB-01 — Resumen de recon por jugador (mock), agregado de todas las rondas, ordenado por % acierto. */
const RECON_ROWS = [
  { nick: "El Relojero", hits: 14, misses: 1, pct: 93 },
  { nick: "El Cerebro", hits: 13, misses: 2, pct: 87 },
  { nick: "La Gata", hits: 11, misses: 4, pct: 73 },
  { nick: "La Sombra", hits: 10, misses: 5, pct: 67 },
  { nick: "El Chófer", hits: 9, misses: 6, pct: 60 },
  { nick: "La Viuda", hits: 9, misses: 6, pct: 60 },
  { nick: "El Nene", hits: 5, misses: 1, pct: 83 },
];

function Truth() {
  const rows: { label: string; value: string }[] = [
    {
      label: mt("Los buitres eran…", "The vultures were…"),
      value: "🦅 La Viuda · 🦅 El Chófer · 🦅 La Sombra (R3)",
    },
    {
      label: mt("Los honrados eran…", "The loyal were…"),
      value: "🛡 El Cerebro · 🛡 El Relojero · 🛡 La Gata · 🛡 El Nene",
    },
    { label: mt("El Vigía era…", "The Lookout was…"), value: "🛡 El Relojero" },
  ];
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted-foreground">{mt("LA VERDAD", "THE TRUTH")}</p>
      {rows.map((r) => (
        <div key={r.label} className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{r.label}</p>
          <p className="mt-0.5 text-sm">{r.value}</p>
        </div>
      ))}

      {/* Cómo acabó: motivo del fin (EXP-01), en voz de El Perista. */}
      <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {mt("Cómo acabó", "How it ended")}
        </p>
        <p className="mt-0.5 text-sm">
          {mt(
            "No quedó ningún buitre en pie: la banda quedó limpia.",
            "No vulture left standing: the crew came out clean.",
          )}
        </p>
      </div>

      {/* TAB-01 — Resumen del Reconocimiento por jugador, también en el Expediente (agrega las rondas). */}
      <div className="overflow-hidden rounded-lg border border-border">
        <p className="bg-muted/30 px-4 py-2 font-mono text-xs text-muted-foreground">
          {mt("RECONOCIMIENTO · por jugador", "RECON · per player")}
        </p>
        <table className="w-full text-sm">
          <thead className="font-mono text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-1.5 text-left">{mt("Jugador", "Player")}</th>
              <th className="px-2 py-1.5 text-right">{mt("Acert.", "Hits")}</th>
              <th className="px-2 py-1.5 text-right">{mt("Fall.", "Miss")}</th>
              <th className="px-4 py-1.5 text-right">{mt("% ac.", "Acc.")}</th>
            </tr>
          </thead>
          <tbody>
            {RECON_ROWS.map((r) => (
              <tr key={r.nick} className="border-t border-border">
                <td className="px-4 py-1.5">{r.nick}</td>
                <td className="tabular px-2 py-1.5 text-right text-loyal">{r.hits}</td>
                <td className="tabular px-2 py-1.5 text-right text-destructive">{r.misses}</td>
                <td className="tabular px-4 py-1.5 text-right font-semibold">{r.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Crónica golpe a golpe, agrupada por ronda (EXP-01). */}
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          {mt("LA CRÓNICA — golpe a golpe", "THE CHRONICLE — job by job")}
        </p>
        {CHRONICLE.map((r) => (
          <div key={r.round} className="rounded-lg border border-border bg-card px-4 py-3">
            <p className="mb-1.5 font-display text-xs uppercase tracking-wide text-primary">
              {mt(`Ronda ${r.round}`, `Round ${r.round}`)}
            </p>
            <ul className="flex flex-col gap-1">
              {r.lines.map((line) => (
                <li key={line.es} className="flex gap-2 text-sm text-muted-foreground">
                  <span aria-hidden className="select-none text-primary/50">
                    ·
                  </span>
                  <span>{mt(line.es, line.en)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function YouTab() {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-loyal/30 bg-loyal/5 p-4">
        <div className="mb-2 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-loyal" aria-hidden />
          <span className="font-display text-sm uppercase tracking-wide">
            {mt("Tu partida · El Relojero", "Your game · El Relojero")}
          </span>
        </div>
        <dl className="flex flex-col gap-1 text-sm">
          <Row
            k={mt("Fuiste", "You were")}
            v={mt("🛡 Vigía (honrado) · tu banda GANÓ", "🛡 Lookout (loyal) · your crew WON")}
          />
          <Row
            k={mt("Cobraste", "You earned")}
            v={mt("628 — 🥇 1.º · ⭐ mejor detective", "628 — 🥇 1st · ⭐ top detective")}
          />
          <Row k={mt("Tu recon", "Your recon")} v="14/15" />
          <Row k={mt("Tu voto", "Your vote")} v={mt("2/2 a buitres", "2/2 on vultures")} />
          <Row
            k={mt("Momento", "Highlight")}
            v={mt("«R1 cazaste a La Viuda con la vigilancia»", "«R1 you caught La Viuda on watch»")}
          />
        </dl>
      </div>
      <div className="flex items-center gap-2">
        <Button className="flex-1">
          <Share2 className="h-4 w-4" aria-hidden /> {mt("Compartir", "Share")}
        </Button>
        <Button variant="outline" className="flex-1">
          {mt("Revancha", "Rematch")}
        </Button>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
