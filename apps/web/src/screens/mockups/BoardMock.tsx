import { Screen } from "@/components/Screen";
import { cn } from "@/lib/utils";
import type { PublicPlayer, RoomView } from "@repo/contract";
// `Handcuffs` no existe en lucide-react 1.63.0 → usamos `Lock` para "presos/detenidos".
import { ChevronLeft, Lock, UserX, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { GameHud } from "../game/GameHud";
import { makePlayers, makeRoomView } from "../game/testFixtures";
import { MockTopBar } from "./MockShell";
import { PLAYERS, type PlayerStatus, initials, mt } from "./mock";

type Lens = "timeline" | "recon" | "votes" | "band" | "box";

/** Partida de ejemplo para el HUD del Tablón: día de la ronda 3, 5 vivos, 2 presos y 1 fuera. */
function boardRoom(): RoomView {
  const players: PublicPlayer[] = makePlayers(8).map((p, i) => {
    if (i === 5) return { ...p, status: "detained", revealedRole: "loyal", fallenRound: 1 };
    if (i === 6) return { ...p, status: "detained", revealedRole: "vulture", fallenRound: 2 };
    if (i === 7) return { ...p, status: "expelled", revealedRole: "loyal", fallenRound: 2 };
    return p;
  });
  const base = makeRoomView();
  return makeRoomView({
    code: "MOCK19",
    phase: "day",
    step: "amanecer",
    round: 3,
    deadline: Date.now() + 2 * 60 * 60 * 1000,
    players,
    self: { ...base.self, dawnAcked: true, reckoningToday: true },
  });
}

/** S19 — El Tablón del detective: verdad pública/revelada en 5 lentes. */
export function BoardMock() {
  const [lens, setLens] = useState<Lens>("timeline");

  const lenses: { id: Lens; label: string }[] = [
    { id: "timeline", label: mt("Línea", "Timeline") },
    { id: "recon", label: mt("Recon", "Recon") },
    { id: "votes", label: mt("Votos", "Votes") },
    { id: "band", label: mt("Banda", "Crew") },
    { id: "box", label: mt("La caja", "The box") },
  ];

  return (
    <Screen>
      <MockTopBar title={mt("Tablón · S19", "The Board · S19")} />
      {/* Como el Tablón real: el HUD REAL (fase, reloj, pasos, «?») también aquí, en mitad de la ronda. */}
      <GameHud room={boardRoom()} showRole showBoard={false} />

      <header className="flex flex-col gap-3 rounded-xl border border-border bg-card/70 px-4 py-3">
        {/* Fila superior: botón atrás DISCRETO + título. La info manda sobre "volver" (UX-02). */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
            aria-label={mt("Volver al juego", "Back to the game")}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("El Tablón", "The Board")}
          </span>
        </div>

        {/* Métricas: icono + número protagonista + etiqueta textual (no solo color). */}
        <div className="grid grid-cols-3 gap-2">
          <BoardStat
            icon={<Users className="h-4 w-4 text-loyal" aria-hidden />}
            value={5}
            label={mt("vivos", "alive")}
          />
          <BoardStat
            icon={<Lock className="h-4 w-4 text-intel" aria-hidden />}
            value={2}
            label={mt("presos", "held")}
          />
          <BoardStat
            icon={<UserX className="h-4 w-4 text-destructive" aria-hidden />}
            value={1}
            label={mt("fuera", "out")}
          />
        </div>
      </header>

      <Segmented
        items={lenses.map((l) => ({ id: l.id, label: l.label }))}
        active={lens}
        onChange={(id) => setLens(id as Lens)}
      />

      {lens === "timeline" && <Timeline />}
      {lens === "recon" && <ReconTable />}
      {lens === "votes" && <Votes />}
      {lens === "band" && <BandList />}
      {lens === "box" && <Box />}
    </Screen>
  );
}

export function Segmented({
  items,
  active,
  onChange,
}: {
  items: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-muted/30 p-1">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          onClick={() => onChange(it.id)}
          className={cn(
            "whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors",
            active === it.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Métrica de la tarjeta superior: icono + número protagonista + etiqueta textual (AA, no solo color). */
function BoardStat({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
      {icon}
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="tabular text-base font-semibold text-foreground">{value}</span>
        <span className="text-[11px] text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}

function Timeline() {
  // TAB-02: copy PÚBLICO con más flow, verbatim de packages/rules/src/board.ts
  // (recordNightOutcome / recordDayOutcome). Solo desenlaces públicos (caídas, voto, noche tranquila).
  const rounds = [
    {
      n: 3,
      events: [
        mt(
          "Alguien dio un nombre a la policía: El Fontanero amaneció en comisaría. Sangre fría, esa.",
          "Someone gave the police a name: El Fontanero woke up in a cell. Cold blood, that.",
        ),
        mt(
          "Nadie se mojó a tiempo: la policía se cansó de esperar y se llevó a La Viuda (un buitre). Uno menos; a por el próximo golpe.",
          "Nobody committed in time: the police tired of waiting and took La Viuda (a vulture). One fewer; on to the next job.",
        ),
      ],
    },
    {
      n: 2,
      events: [
        mt(
          "Noche tranquila: nadie faltó al recuento. Demasiado tranquila, diría yo.",
          "A quiet night: nobody missed the count. Too quiet, I'd say.",
        ),
        mt(
          "La banda se reunió y entregó a El Nene (un honrado). El dedo apuntó, y no hubo vuelta atrás.",
          "The crew gathered and handed over El Nene (loyal). The finger pointed, and there was no turning back.",
        ),
      ],
    },
    {
      n: 1,
      events: [
        mt(
          "Chivatazo nocturno: el confidente cantó y la poli se llevó a La Viuda. Una pluma menos en la mesa.",
          "A whisper in the night: the informant sang and the cops took La Viuda. One feather fewer at the table.",
        ),
      ],
    },
  ];
  return (
    <div className="flex flex-col gap-4">
      {rounds.map((r) => (
        <div key={r.n}>
          <p className="mb-1 font-display text-sm uppercase tracking-wide text-muted-foreground">
            ▌ {mt("Ronda", "Round")} {r.n}
          </p>
          <ul className="flex flex-col gap-1.5 border-l border-border pl-3">
            {r.events.map((e) => (
              <li key={e} className="text-sm text-muted-foreground">
                {e}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Votes() {
  const rows = [
    {
      target: "El Nene",
      count: 4,
      voters: "Gata · Chófer · Sombra · Relojero",
      out: mt("EXPULSADO · HONRADO", "VOTED OUT · LOYAL"),
    },
    { target: "La Viuda", count: 2, voters: "Relojero · Cerebro", out: "" },
    { target: "La Gata", count: 1, voters: "Nene", out: "" },
  ];
  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-xs text-muted-foreground">
        {mt("VOTOS · RONDA 2", "VOTES · ROUND 2")}
      </p>
      {rows.map((r) => (
        <div key={r.target} className="rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">{r.target}</span>
            <span className="tabular text-sm text-primary">◄ {r.count}</span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">{r.voters}</p>
          {r.out && <p className="mt-1 text-xs font-semibold text-loyal">→ {r.out}</p>}
        </div>
      ))}
    </div>
  );
}

/** TAB-01 — Tabla resumen del Reconocimiento por jugador (agrega las rondas). Señal pública RUIDOSA. */
function ReconTable() {
  const rows = [...PLAYERS]
    .map((p) => ({
      nick: p.nick,
      hits: p.reconHits,
      misses: p.reconAsked - p.reconHits,
      pct: p.reconAsked > 0 ? Math.round((100 * p.reconHits) / p.reconAsked) : 0,
    }))
    .sort((x, y) => y.pct - x.pct);
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 font-mono text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">{mt("Jugador", "Player")}</th>
            <th className="px-3 py-2 text-right">{mt("Acertadas", "Hits")}</th>
            <th className="px-3 py-2 text-right">{mt("Falladas", "Misses")}</th>
            <th className="px-3 py-2 text-right">{mt("% acierto", "Accuracy")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.nick} className="border-t border-border">
              <td className="px-3 py-2">{r.nick}</td>
              <td className="tabular px-3 py-2 text-right text-loyal">{r.hits}</td>
              <td className="tabular px-3 py-2 text-right text-destructive">{r.misses}</td>
              <td className="tabular px-3 py-2 text-right font-semibold">{r.pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs italic text-muted-foreground">
        {mt(
          "El recon es una señal RUIDOSA: hasta los honrados fallan.",
          "Recon is a NOISY signal: even the loyal miss.",
        )}
      </p>
    </div>
  );
}

const STATUS_META: Record<PlayerStatus, { icon: string; label: string }> = {
  alive: { icon: "●", label: mt("vivo", "alive") },
  detained: { icon: "⛓", label: mt("preso", "detained") },
  "voted-out": { icon: "✖", label: mt("fuera", "out") },
};

function BandList() {
  return (
    <ul className="flex flex-col gap-2">
      {PLAYERS.map((p) => {
        const revealed = p.status !== "alive";
        return (
          <li
            key={p.id}
            className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-gradient-to-br from-secondary to-muted font-display text-xs">
              {initials(p.nick)}
            </span>
            <div className="flex-1">
              <p className="font-medium">
                {STATUS_META[p.status].icon} {p.nick}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                recon {p.reconHits}/{p.reconAsked}
                {revealed && (
                  <span className={p.band === "vulture" ? "text-stash" : "text-loyal"}>
                    {" · "}
                    {p.band === "vulture" ? "🦅 BUITRE" : "🛡 HONRADO"}
                  </span>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Box() {
  const rows = [
    { n: 1, recon: mt("CLARA", "CLEAR"), deficit: "−120", acc: "1.080" },
    { n: 2, recon: mt("CLARA", "CLEAR"), deficit: "−180", acc: "2.100" },
    { n: 3, recon: mt("A CIEGAS", "BLIND"), deficit: "¿?", acc: "~3.300" },
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 font-mono text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">{mt("Ronda", "Round")}</th>
            <th className="px-3 py-2 text-left">Recon</th>
            <th className="px-3 py-2 text-left">{mt("Déficit", "Deficit")}</th>
            <th className="px-3 py-2 text-right">{mt("Botín", "Haul")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n} className="border-t border-border">
              <td className="px-3 py-2">{r.n}</td>
              <td className="px-3 py-2">{r.recon}</td>
              <td className="tabular px-3 py-2 text-destructive">{r.deficit}</td>
              <td className="tabular px-3 py-2 text-right">{r.acc}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs italic text-muted-foreground">
        {mt(
          "En juego: ~3.300 · el déficit es la MAGNITUD sisada, nunca por persona",
          "In play: ~3,300 · deficit is the skimmed MAGNITUDE, never per person",
        )}
      </p>
    </div>
  );
}
