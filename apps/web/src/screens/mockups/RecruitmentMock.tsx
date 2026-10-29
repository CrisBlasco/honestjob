import { Screen } from "@/components/Screen";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Feather } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type State = "offer" | "accepted" | "rejected";

/** S14 — Oferta de reclutamiento (privada, del honrado objetivo): aceptar/rechazar + mini-reveal. */
export function RecruitmentMock() {
  const [state, setState] = useState<State>("offer");

  if (state === "accepted") {
    return (
      <Screen className="justify-center">
        <MockTopBar title="Reclutamiento · S14" />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Reveal>
            <div className="grid h-40 w-32 place-items-center gap-2 rounded-2xl border border-stash/40 bg-card shadow-glow-sm">
              <Feather className="h-12 w-12 text-stash" strokeWidth={1.4} aria-hidden />
              <span className="font-display text-2xl font-extrabold uppercase text-stash">
                Buitre
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="max-w-xs text-balance text-muted-foreground">
              {mt(
                "Ahora eres un buitre. Tu compañero es El Chófer. A partir de esta noche, se pica en equipo.",
                "You're a vulture now. Your partner is El Chófer. From tonight, you skim as a team.",
              )}
            </p>
          </Reveal>
          <Button onClick={() => setState("offer")} variant="outline">
            {mt("Repetir maqueta", "Replay mockup")}
          </Button>
        </div>
      </Screen>
    );
  }

  if (state === "rejected") {
    return (
      <Screen className="justify-center">
        <MockTopBar title="Reclutamiento · S14" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="max-w-xs text-balance text-lg">
            {mt(
              "Has elegido tu bando. Que sea lo que tenga que ser.",
              "You've chosen your side. Let the chips fall.",
            )}
          </p>
          <p className="text-sm text-muted-foreground">
            {mt(
              "La delación se resuelve en el amanecer (salvo coartada).",
              "The tip-off resolves at dawn (unless you have an alibi).",
            )}
          </p>
          <Button onClick={() => setState("offer")} variant="outline">
            {mt("Repetir maqueta", "Replay mockup")}
          </Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="justify-between">
      <MockTopBar title="Reclutamiento · S14" />
      <div className="flex flex-1 flex-col justify-center gap-6">
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Una propuesta", "A proposition")}
          </p>
          <p className="mx-auto mt-2 max-w-xs text-balance text-lg text-muted-foreground">
            {mt(
              "Alguien de la banda te quiere dentro. Únete… o atente a lo que venga.",
              "Someone in the crew wants you in. Join… or take what comes.",
            )}
          </p>
        </header>

        <div className="flex flex-col gap-3">
          <Consequence
            tone="good"
            title={mt("Si aceptas", "If you accept")}
            lines={[
              mt(
                "Te vuelves BUITRE (conclave, picoteas, cobras como buitre).",
                "You become a VULTURE (roost, you skim, you're paid as one).",
              ),
              mt("Esta noche no cae nadie.", "No one falls tonight."),
            ]}
          />
          <Consequence
            tone="bad"
            title={mt("Si rechazas", "If you refuse")}
            lines={[
              mt(
                "Te delatan (salvo que tengas coartada esta noche).",
                "You get tipped off (unless you hold an alibi tonight).",
              ),
              mt(
                "Sigues cobrando tu parte si ganan los honrados.",
                "You still earn your share if the loyal win.",
              ),
            ]}
          />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {mt(
            "Tienes hasta el amanecer para decidir. (sin respuesta = rechazas)",
            "You have until dawn to decide. (no reply = you refuse)",
          )}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button className="flex-1" size="lg" onClick={() => setState("accepted")}>
          {mt("Aceptar — unirme", "Accept — join")}
        </Button>
        <Button variant="ghost" onClick={() => setState("rejected")}>
          {mt("Rechazar", "Refuse")}
        </Button>
      </div>
    </Screen>
  );
}

function Consequence({
  tone,
  title,
  lines,
}: {
  tone: "good" | "bad";
  title: string;
  lines: string[];
}) {
  return (
    <div
      className={
        tone === "good"
          ? "rounded-xl border border-stash/30 bg-stash/5 p-4"
          : "rounded-xl border border-destructive/30 bg-destructive/5 p-4"
      }
    >
      <p
        className={
          tone === "good"
            ? "mb-1 text-sm font-semibold text-stash"
            : "mb-1 text-sm font-semibold text-destructive"
        }
      >
        {title}
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
