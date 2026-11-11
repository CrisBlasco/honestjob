import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PublicPlayer, RoomView } from "@repo/contract";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Lock, Siren, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { bandReconConsequence, mt, nickOf, reconLootEffect, reconQualityLabel } from "./gameCopy";
import { fallLine, fallenInRound } from "./phaseGuide";

/**
 * S16 — Amanecer: bloques en secuencia (tap para avanzar). Botín = loot; déficit magnitud =
 * heist.totalDeficit (null → emborronado "a ciegas"); quién cayó = jugadores no-vivos con revealedRole;
 * beats privados 🔒 = lookoutReport / informantWarned / tipOffSurvived. Al final → acknowledgeDawn.
 * `final`: el ÚLTIMO amanecer de una partida que acabó en la noche (FIN-01). Misma información pública y
 * privada que siempre (nada del Expediente); sin HUD ni ayuda, y "Continuar" lleva al desenlace.
 */
export function Dawn({
  room,
  onAcknowledge,
  pending,
  final = false,
}: {
  room: RoomView;
  onAcknowledge: () => void;
  pending: boolean;
  final?: boolean;
}) {
  // Caídos ESTA noche (por `fallenRound`), cada uno con su causa (playtest 2026-11-11: antes se listaban
  // todos los caídos de la partida y no se entendía por qué ni cuándo). Sala anterior al dato → todos.
  const legacy = room.players.every((p) => p.status === "alive" || p.fallenRound == null);
  const fallen = legacy
    ? room.players.filter((p) => p.status !== "alive" && p.revealedRole)
    : fallenInRound(room);
  const noVoteToday = room.self.reckoningToday === false;
  const hasPrivateBeats =
    room.self.lookoutReport != null || room.self.informantWarned || room.self.tipOffSurvived;

  const totalSteps = 2 + (hasPrivateBeats ? 1 : 0);
  const [step, setStep] = useState(0);
  const next = () => setStep((s) => Math.min(s + 1, totalSteps));
  const done = step >= totalSteps;

  const blind = room.heist?.totalDeficit == null;
  const deficit = room.heist?.totalDeficit ?? null;

  return (
    <Screen className="justify-between">
      {!final && <GameHud room={room} showRole />}

      {!final && <HowToPlay screen="amanecer" room={room} />}

      <div
        className="flex flex-1 flex-col justify-center gap-4"
        onClick={!done ? next : undefined}
        onKeyDown={
          !done
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") next();
              }
            : undefined
        }
        role={!done ? "button" : undefined}
        tabIndex={!done ? 0 : undefined}
        aria-label={!done ? mt("Toca para seguir", "Tap to continue") : undefined}
      >
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Amanece", "Dawn breaks")}
          </p>
          <p className="text-muted-foreground">
            {final
              ? mt("«Amanece. Último recuento.»", "«Dawn breaks. The final count.»")
              : mt("«Amanece. Recuento.»", "«Dawn breaks. Count up.»")}
          </p>
        </header>

        <AnimatePresence>
          {step >= 1 && (
            <Block
              key="loot"
              icon={<Sparkles className="h-5 w-5 text-primary" />}
              label={mt("El botín", "The haul")}
            >
              {blind ? (
                <p className="text-sm">
                  {mt("Falta ", "Short ")}
                  <span className="rounded bg-muted px-2 py-0.5 font-mono text-muted-foreground blur-[1.5px]">
                    ¿?
                  </span>
                  {mt(
                    " — bóveda a ciegas: con esa preparación no se sabe cuánto se ha robado.",
                    " — blind vault: with that prep there's no telling how much was stolen.",
                  )}
                </p>
              ) : (
                <p className="text-sm">
                  {mt("Faltan ", "Short ")}
                  <span className="tabular font-semibold text-destructive">{deficit}</span>
                  {deficit === 0
                    ? mt(
                        " del botín: esta noche nadie ha robado.",
                        " from the haul: nobody stole tonight.",
                      )
                    : mt(
                        " del botín: alguien de la banda se lo ha quedado. Es dinero que perdéis todos.",
                        " from the haul: someone in the crew kept it. That's money you all lose.",
                      )}
                </p>
              )}
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {mt("Botín acumulado", "Haul so far")}: {room.loot}
              </p>
              {/* VAULT-01: feedback del recon de BANDA (calidad + efecto en el bote + consecuencia por rol).
                  Aquí el dato ya existe (noche resuelta) → no rompe el "a ciegas" del buitre. */}
              {room.heist && (
                <p className="mt-2 border-t border-border/50 pt-2 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {reconQualityLabel(room.heist.reconTeamScore)}
                  </span>{" "}
                  · {reconLootEffect(room.heist.reconTeamScore)}{" "}
                  {bandReconConsequence(room.heist.vaultBlind, room.self.role === "vulture")}
                </p>
              )}
            </Block>
          )}

          {step >= 2 && (
            <Block
              key="fallen"
              icon={<Siren className="h-5 w-5 text-destructive" />}
              label={mt("¿Quién cayó?", "Who fell?")}
              emphasis={fallen.length > 0}
            >
              {fallen.length > 0 ? (
                <ul className="flex flex-col gap-1 text-sm">
                  {fallen.map((p) => (
                    <li key={p.id}>
                      <FallenLine player={p} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm">
                  {mt(
                    "Esta noche no ha caído nadie: o los buitres no delataron, o alguien tenía la coartada.",
                    "Nobody fell tonight: either the vultures didn't tip anyone off, or someone held the alibi.",
                  )}
                </p>
              )}
              {!final && (
                <p className="mt-2 border-t border-border/50 pt-2 text-sm text-muted-foreground">
                  {noVoteToday
                    ? mt(
                        "Hoy no se vota: la policía ya se ha llevado a un buitre.",
                        "No vote today: the cops already took a vulture.",
                      )
                    : mt(
                        "Ahora toca votar a quién echar. Al cierre del día, el más votado queda fuera.",
                        "Now it's time to vote someone out. When the day closes, the most voted is out.",
                      )}
                </p>
              )}
            </Block>
          )}

          {done && hasPrivateBeats && (
            <Block
              key="private"
              icon={<Lock className="h-5 w-5 text-stash" />}
              label={mt("Solo para ti", "For your eyes only")}
              sealed
            >
              <div className="flex flex-col gap-2">
                {room.self.lookoutReport != null && (
                  <div className="flex items-start gap-2">
                    <Eye className="mt-0.5 h-4 w-4 text-intel" aria-hidden />
                    <p className="text-sm">
                      {mt("Informe del Vigía: ", "Lookout report: ")}
                      <span className="font-semibold">
                        {nickOf(room.players, room.self.lookoutReport.watchedPlayerId)}
                      </span>{" "}
                      {room.self.lookoutReport.skimmed ? (
                        <span className="text-destructive">{mt("PICOTEÓ", "SKIMMED")}</span>
                      ) : (
                        <span className="text-loyal">{mt("no picoteó", "didn't skim")}</span>
                      )}
                      .
                    </p>
                  </div>
                )}
                {room.self.informantWarned && (
                  <p className="text-sm text-muted-foreground">
                    {mt(
                      "El confidente estuvo a punto de cantar tu nombre. Por los pelos.",
                      "The informant nearly sang your name. By a whisker.",
                    )}
                  </p>
                )}
                {room.self.tipOffSurvived && (
                  <p className="text-sm text-muted-foreground">
                    {mt(
                      "Alguien intentó delatarte esta noche. Tu coartada lo bloqueó.",
                      "Someone tried to tip you off tonight. Your alibi blocked it.",
                    )}
                  </p>
                )}
              </div>
            </Block>
          )}
        </AnimatePresence>

        {!done && (
          <p className="text-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {mt("‹ toca para seguir ›", "‹ tap to continue ›")}
          </p>
        )}
      </div>

      {done && (
        <Button size="lg" disabled={pending} onClick={onAcknowledge}>
          {mt("Continuar", "Continue")}
        </Button>
      )}
    </Screen>
  );
}

function FallenLine({ player }: { player: PublicPlayer }) {
  const wasVulture = player.revealedRole === "vulture";
  return (
    <span className={cn("block border-l-2 pl-2", wasVulture ? "border-stash" : "border-loyal")}>
      {fallLine(player)}
    </span>
  );
}

function Block({
  icon,
  label,
  children,
  emphasis,
  sealed,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  emphasis?: boolean;
  sealed?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "rounded-xl border p-4",
        sealed
          ? "border-stash/40 bg-stash/5"
          : emphasis
            ? "border-destructive/40 bg-destructive/5"
            : "border-border bg-card",
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="font-display text-sm uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
      </div>
      {children}
    </motion.div>
  );
}
