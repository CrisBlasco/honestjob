import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { DossierPayout, DossierView, RoomView } from "@repo/contract";
import { motion, useReducedMotion } from "framer-motion";
import { Feather, Share2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Segmented } from "../mockups/BoardMock";
import { mt } from "./gameCopy";

type Tab = "split" | "truth" | "you";

/** S24 — El Expediente final: pinta view.dossier real (winner, loot, cleanHeistBonus, payouts). */
export function Dossier({ room }: { room: RoomView }) {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("split");
  const dossier = room.dossier;

  if (!dossier) {
    return (
      <Screen className="justify-center">
        <p className="text-center text-muted-foreground">
          {mt("Cerrando el expediente…", "Closing the dossier…")}
        </p>
      </Screen>
    );
  }

  const loyalsWin = dossier.winner === "loyals";
  const vulturesCount = dossier.payouts.filter((p) => p.role === "vulture").length;
  const paid = dossier.payouts.filter((p) => p.total > 0).length;

  const tabs = [
    { id: "split", label: mt("Reparto", "Payout") },
    { id: "truth", label: mt("La verdad", "The truth") },
    { id: "you", label: mt("Tu partida", "Your game") },
  ];

  return (
    <Screen>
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
          {loyalsWin
            ? mt(
                `Honrados GANAN · botín ${dossier.loot} · ${vulturesCount} buitres`,
                `Loyal WIN · haul ${dossier.loot} · ${vulturesCount} vultures`,
              )
            : mt(
                `Buitres GANAN · ${paid} cobran · ${vulturesCount} buitres`,
                `Vultures WIN · ${paid} paid · ${vulturesCount} vultures`,
              )}
        </p>
      </motion.header>

      <Segmented items={tabs} active={tab} onChange={(id) => setTab(id as Tab)} />

      {tab === "split" && <Split dossier={dossier} />}
      {tab === "truth" && <Truth dossier={dossier} />}
      {tab === "you" && <YouTab room={room} dossier={dossier} />}

      <div className="flex items-center gap-2">
        <Button variant="outline" className="flex-1" onClick={() => navigate("/")}>
          {mt("Al inicio", "To start")}
        </Button>
      </div>
    </Screen>
  );
}

function Split({ dossier }: { dossier: DossierView }) {
  // Ordena por total descendente (el "ranking" del reparto).
  const ranked = [...dossier.payouts].sort((a, b) => b.total - a.total);
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted-foreground">
        {mt(`EL REPARTO · botín ${dossier.loot}`, `THE PAYOUT · haul ${dossier.loot}`)}
      </p>
      <div className="flex flex-col gap-2">
        {ranked.map((p, i) => (
          <PayoutRow key={p.playerId} payout={p} rank={i} />
        ))}
      </div>
      {dossier.cleanHeistBonus > 0 && (
        <p className="text-xs italic text-muted-foreground">
          {mt(
            `⚡ Bono de golpe limpio: +${dossier.cleanHeistBonus}`,
            `⚡ Clean-job bonus: +${dossier.cleanHeistBonus}`,
          )}
        </p>
      )}
    </div>
  );
}

function PayoutRow({ payout, rank }: { payout: DossierPayout; rank: number }) {
  const isVulture = payout.role === "vulture";
  const medal = ["🥇", "🥈", "🥉"][rank] ?? "";
  return (
    <div
      className={
        isVulture
          ? "flex items-center gap-3 rounded-lg border border-stash/20 bg-card px-4 py-3"
          : "flex items-center gap-3 rounded-lg border border-loyal/20 bg-card px-4 py-3"
      }
    >
      <span className="w-6 text-center text-lg" aria-hidden>
        {isVulture ? <Feather className="mx-auto h-5 w-5 text-stash" /> : medal}
      </span>
      <div className="flex-1">
        <p className="font-medium">{payout.nickname}</p>
        <p className="font-mono text-xs text-muted-foreground">
          {isVulture ? mt("🦅 buitre", "🦅 vulture") : mt("🛡 honrado", "🛡 loyal")}
          {payout.status !== "alive" && " ✖"}
          {payout.stash > 0 && ` · ${mt("alijo", "stash")} ${payout.stash}`}
        </p>
      </div>
      <span className={isVulture ? "tabular text-sm text-stash" : "tabular text-right text-sm"}>
        {!isVulture && payout.payout > 0 && (
          <span className="text-muted-foreground">{payout.payout}</span>
        )}
        {!isVulture && payout.payout > 0 && <br />}
        <span className={isVulture ? "" : "font-bold text-loyal"}>= {payout.total}</span>
      </span>
    </div>
  );
}

/** Motivo del fin de partida (EXP-01/BUG-03), en voz de El Perista. */
function endReasonCopy(dossier: DossierView): string {
  switch (dossier.endReason) {
    case "vulturesEliminated":
      return mt(
        "No quedó ningún buitre en pie: la banda quedó limpia.",
        "No vulture left standing: the crew came out clean.",
      );
    case "loyalsEliminated":
      return mt(
        "No quedó ningún honrado: los buitres se quedaron el golpe.",
        "No loyal left: the vultures kept the job.",
      );
    case "vulturesOutnumber":
      return mt(
        "Quedaban solo dos en la mesa: ya no había partida que salvar.",
        "Only two left at the table: no game left to save.",
      );
    default:
      return mt("La partida llegó a su fin.", "The game came to an end.");
  }
}

function Truth({ dossier }: { dossier: DossierView }) {
  const vultures = dossier.payouts.filter((p) => p.role === "vulture").map((p) => p.nickname);
  const loyals = dossier.payouts.filter((p) => p.role === "loyal").map((p) => p.nickname);
  const rows: { label: string; value: string }[] = [
    {
      label: mt("Los buitres eran…", "The vultures were…"),
      value: vultures.length > 0 ? `🦅 ${vultures.join(" · ")}` : mt("ninguno", "none"),
    },
    {
      label: mt("Los honrados eran…", "The loyal were…"),
      value: loyals.length > 0 ? `🛡 ${loyals.join(" · ")}` : mt("ninguno", "none"),
    },
  ];

  // Crónica completa (EXP-01): todos los desenlaces con los secretos revelados, agrupados por ronda.
  const rounds = [...new Set(dossier.chronicle.map((e) => e.round))].sort((a, b) => a - b);

  // Resumen del Reconocimiento por jugador (TAB-01 también en el Expediente): agrega todas las rondas.
  const nickById = new Map(dossier.payouts.map((p) => [p.playerId, p.nickname]));
  const reconAgg = new Map<string, { hits: number; asked: number }>();
  for (const r of dossier.reconByRound) {
    for (const p of r.byPlayer) {
      const a = reconAgg.get(p.playerId) ?? { hits: 0, asked: 0 };
      a.hits += p.hits;
      a.asked += p.asked;
      reconAgg.set(p.playerId, a);
    }
  }
  const reconRows = [...reconAgg.entries()]
    .map(([id, a]) => ({
      id,
      nick: nickById.get(id) ?? id,
      hits: a.hits,
      misses: a.asked - a.hits,
      pct: a.asked > 0 ? Math.round((100 * a.hits) / a.asked) : 0,
    }))
    .sort((x, y) => y.pct - x.pct);

  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted-foreground">{mt("LA VERDAD", "THE TRUTH")}</p>
      {rows.map((r) => (
        <div key={r.label} className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{r.label}</p>
          <p className="mt-0.5 text-sm">{r.value}</p>
        </div>
      ))}

      <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {mt("Cómo acabó", "How it ended")}
        </p>
        <p className="mt-0.5 text-sm">{endReasonCopy(dossier)}</p>
      </div>

      {reconRows.length > 0 && (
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
              {reconRows.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-1.5">{r.nick}</td>
                  <td className="tabular px-2 py-1.5 text-right text-loyal">{r.hits}</td>
                  <td className="tabular px-2 py-1.5 text-right text-destructive">{r.misses}</td>
                  <td className="tabular px-4 py-1.5 text-right font-semibold">{r.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rounds.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs text-muted-foreground">
            {mt("LA CRÓNICA — golpe a golpe", "THE CHRONICLE — job by job")}
          </p>
          {rounds.map((round) => (
            <div key={round} className="rounded-lg border border-border bg-card px-4 py-3">
              <p className="mb-1.5 font-display text-xs uppercase tracking-wide text-primary">
                {mt(`Ronda ${round}`, `Round ${round}`)}
              </p>
              <ul className="flex flex-col gap-1">
                {dossier.chronicle
                  .filter((e) => e.round === round)
                  .map((e, i) => (
                    <li
                      key={`${e.type}-${e.timestamp}-${i}`}
                      className="flex gap-2 text-sm text-muted-foreground"
                    >
                      <span aria-hidden className="select-none text-primary/50">
                        ·
                      </span>
                      <span>{mt(e.summary, e.summaryEn)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function YouTab({ room, dossier }: { room: RoomView; dossier: DossierView }) {
  const me = dossier.payouts.find((p) => p.playerId === room.self.id);
  const isVulture = room.self.role === "vulture";
  const won =
    (dossier.winner === "loyals" && !isVulture) || (dossier.winner === "vultures" && isVulture);
  return (
    <div className="flex flex-col gap-4">
      <div
        className={
          isVulture
            ? "rounded-xl border border-stash/30 bg-stash/5 p-4"
            : "rounded-xl border border-loyal/30 bg-loyal/5 p-4"
        }
      >
        <div className="mb-2 flex items-center gap-2">
          {isVulture ? (
            <Feather className="h-5 w-5 text-stash" aria-hidden />
          ) : (
            <ShieldCheck className="h-5 w-5 text-loyal" aria-hidden />
          )}
          <span className="font-display text-sm uppercase tracking-wide">
            {mt("Tu partida", "Your game")}
          </span>
        </div>
        <dl className="flex flex-col gap-1 text-sm">
          <Row
            k={mt("Fuiste", "You were")}
            v={
              isVulture
                ? mt("🦅 Buitre", "🦅 Vulture")
                : room.self.isLookout
                  ? mt("🛡 Vigía (honrado)", "🛡 Lookout (loyal)")
                  : mt("🛡 Honrado", "🛡 Loyal")
            }
          />
          <Row
            k={mt("Resultado", "Result")}
            v={won ? mt("tu banda GANÓ", "your crew WON") : mt("tu banda perdió", "your crew lost")}
          />
          {me && <Row k={mt("Cobraste", "You earned")} v={String(me.total)} />}
          {me && me.stash > 0 && <Row k={mt("Tu alijo", "Your stash")} v={String(me.stash)} />}
        </dl>
      </div>
      <Button className="w-full" disabled>
        <Share2 className="h-4 w-4" aria-hidden /> {mt("Compartir (pronto)", "Share (soon)")}
      </Button>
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
