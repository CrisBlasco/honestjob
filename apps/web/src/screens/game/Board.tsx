import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { useBoard, useRoom } from "@/hooks/useRoom";
import { cn } from "@/lib/utils";
import type { BoardRoundVotes, BoardView, PublicPlayer } from "@repo/contract";
// `Handcuffs` no existe en lucide-react 1.63.0 → usamos `Lock` para "presos/detenidos".
import { ChevronLeft, Loader2, Lock, UserX, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Segmented } from "../mockups/BoardMock";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, nickOf } from "./gameCopy";

type Lens = "timeline" | "votes" | "band" | "box" | "recon";

/** Iniciales para el avatar (2 letras, sin artículo). */
function initials(nick: string): string {
  const words = nick.replace(/^(el|la|los|las)\s+/i, "").split(/\s+/);
  const a = words[0]?.[0] ?? "";
  const b = words[1]?.[0] ?? words[0]?.[1] ?? "";
  return (a + b).toUpperCase();
}

/**
 * S19 — El Tablón (historial público). Lectura siempre disponible (salvo lobby/roleAssignment) vía
 * `useBoard` (BoardView). Montado como ruta /room/:code/board; "Volver" regresa al juego.
 */
export function Board() {
  const navigate = useNavigate();
  const { code = "" } = useParams();
  const { data: board, isLoading, isError } = useBoard(code);
  // El HUD (fase, reloj, pasos, guía) también aquí: el Tablón se consulta en mitad de la ronda.
  const { data: room } = useRoom(code);
  const inRound = room?.phase === "night" || room?.phase === "day";
  const [lens, setLens] = useState<Lens>("timeline");

  if (isLoading) {
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden />
          <p>{mt("Cargando el Tablón…", "Loading the Board…")}</p>
        </div>
      </Screen>
    );
  }

  if (isError || !board) {
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-muted-foreground">
            {mt("El Tablón aún no tiene nada que contar.", "The Board has nothing to tell yet.")}
          </p>
          <Button variant="outline" onClick={() => navigate(`/room/${code}/play`)}>
            {mt("Volver al juego", "Back to the game")}
          </Button>
        </div>
      </Screen>
    );
  }

  const lenses: { id: Lens; label: string }[] = [
    { id: "timeline", label: mt("Línea", "Timeline") },
    { id: "recon", label: mt("Recon", "Recon") },
    { id: "votes", label: mt("Votos", "Votes") },
    { id: "band", label: mt("Banda", "Crew") },
    { id: "box", label: mt("La caja", "The box") },
  ];

  const alive = board.roster.filter((p) => p.status === "alive").length;
  const detained = board.roster.filter((p) => p.status === "detained").length;
  const out = board.roster.filter(
    (p) => p.status === "expelled" || p.status === "abandoned",
  ).length;

  return (
    <Screen>
      {room && inRound && <GameHud room={room} showRole showBoard={false} />}
      <header className="flex flex-col gap-3 rounded-xl border border-border bg-card/70 px-4 py-3">
        {/* Fila superior: botón atrás DISCRETO + título. La info manda sobre "volver". */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/room/${code}/play`)}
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
            value={alive}
            label={mt("vivos", "alive")}
          />
          <BoardStat
            icon={<Lock className="h-4 w-4 text-intel" aria-hidden />}
            value={detained}
            label={mt("presos", "held")}
          />
          <BoardStat
            icon={<UserX className="h-4 w-4 text-destructive" aria-hidden />}
            value={out}
            label={mt("fuera", "out")}
          />
        </div>
      </header>

      <HowToPlay screen="tablon" />

      <Segmented
        items={lenses.map((l) => ({ id: l.id, label: l.label }))}
        active={lens}
        onChange={(id) => setLens(id as Lens)}
      />

      {lens === "timeline" && <Timeline board={board} />}
      {lens === "recon" && <ReconTable board={board} />}
      {lens === "votes" && <Votes board={board} />}
      {lens === "band" && <BandList roster={board.roster} />}
      {lens === "box" && <Box board={board} />}
    </Screen>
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

function Timeline({ board }: { board: BoardView }) {
  if (board.timeline.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        {mt("Nada todavía. La historia se escribe sola.", "Nothing yet. The story writes itself.")}
      </p>
    );
  }
  // Agrupa por ronda, descendente (lo más reciente arriba).
  const byRound = new Map<number, BoardView["timeline"]>();
  for (const ev of board.timeline) {
    const list = byRound.get(ev.round) ?? [];
    list.push(ev);
    byRound.set(ev.round, list);
  }
  const rounds = [...byRound.keys()].sort((a, b) => b - a);
  return (
    <div className="flex flex-col gap-4">
      {rounds.map((n) => (
        <div key={n}>
          <p className="mb-1 font-display text-sm uppercase tracking-wide text-muted-foreground">
            ▌ {mt("Ronda", "Round")} {n}
          </p>
          <ul className="flex flex-col gap-1.5 border-l border-border pl-3">
            {(byRound.get(n) ?? []).map((e) => (
              <li
                key={`${e.round}-${e.timestamp}-${e.type}`}
                className="text-sm text-muted-foreground"
              >
                {mt(e.summary, e.summaryEn)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Votes({ board }: { board: BoardView }) {
  if (board.votesByRound.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        {mt("Aún no se ha votado.", "No votes yet.")}
      </p>
    );
  }
  const rounds = [...board.votesByRound].sort((a, b) => b.round - a.round);
  return (
    <div className="flex flex-col gap-4">
      {rounds.map((r) => (
        <RoundVotes key={r.round} roster={board.roster} data={r} />
      ))}
    </div>
  );
}

function RoundVotes({ roster, data }: { roster: PublicPlayer[]; data: BoardRoundVotes }) {
  // Agrupa votos por objetivo.
  const byTarget = new Map<string, string[]>();
  for (const v of data.votes) {
    if (!v.targetId) continue;
    const list = byTarget.get(v.targetId) ?? [];
    list.push(nickOf(roster, v.voterId));
    byTarget.set(v.targetId, list);
  }
  const rows = [...byTarget.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-xs text-muted-foreground">
        {mt("VOTOS · RONDA", "VOTES · ROUND")} {data.round}
      </p>
      {rows.map(([targetId, voters]) => (
        <div key={targetId} className="rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">{nickOf(roster, targetId)}</span>
            <span className="tabular text-sm text-primary">◄ {voters.length}</span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">{voters.join(" · ")}</p>
        </div>
      ))}
    </div>
  );
}

const STATUS_META: Record<PublicPlayer["status"], { icon: string }> = {
  alive: { icon: "●" },
  detained: { icon: "⛓" },
  expelled: { icon: "✖" },
  abandoned: { icon: "⚑" },
};

function BandList({ roster }: { roster: PublicPlayer[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {roster.map((p) => (
        <li
          key={p.id}
          className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-gradient-to-br from-secondary to-muted font-display text-xs">
            {initials(p.nickname)}
          </span>
          <div className="flex-1">
            <p className="font-medium">
              {STATUS_META[p.status].icon} {p.nickname}
            </p>
            {p.revealedRole && (
              <p className="font-mono text-xs">
                <span className={p.revealedRole === "vulture" ? "text-stash" : "text-loyal"}>
                  {p.revealedRole === "vulture" ? "🦅 BUITRE" : "🛡 HONRADO"}
                </span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** TAB-01 — Tabla resumen del Reconocimiento por jugador (agrega todas las rondas). Señal pública ruidosa. */
function ReconTable({ board }: { board: BoardView }) {
  if (board.reconByRound.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        {mt("Aún no hay reconocimientos.", "No recon yet.")}
      </p>
    );
  }
  // Agrega aciertos/total por jugador a lo largo de las rondas.
  const agg = new Map<string, { hits: number; asked: number }>();
  for (const r of board.reconByRound) {
    for (const p of r.byPlayer) {
      const a = agg.get(p.playerId) ?? { hits: 0, asked: 0 };
      a.hits += p.hits;
      a.asked += p.asked;
      agg.set(p.playerId, a);
    }
  }
  const rows = [...agg.entries()]
    .map(([playerId, a]) => ({
      playerId,
      nick: nickOf(board.roster, playerId),
      hits: a.hits,
      misses: a.asked - a.hits,
      pct: a.asked > 0 ? Math.round((100 * a.hits) / a.asked) : 0,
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
            <tr key={r.playerId} className="border-t border-border">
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

function Box({ board }: { board: BoardView }) {
  if (board.deficitByRound.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        {mt("Aún no hay golpes registrados.", "No jobs on record yet.")}
      </p>
    );
  }
  const rows = [...board.deficitByRound].sort((a, b) => a.round - b.round);
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 font-mono text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">{mt("Ronda", "Round")}</th>
            <th className="px-3 py-2 text-left">{mt("Déficit", "Deficit")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.round} className="border-t border-border">
              <td className="px-3 py-2">{r.round}</td>
              <td className="tabular px-3 py-2 text-destructive">
                {r.totalDeficit == null ? mt("a ciegas", "blind") : `−${r.totalDeficit}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs italic text-muted-foreground">
        {mt(
          "El déficit es la MAGNITUD sisada, nunca por persona.",
          "The deficit is the skimmed MAGNITUDE, never per person.",
        )}
      </p>
    </div>
  );
}
