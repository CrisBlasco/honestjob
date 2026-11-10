import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { mt } from "./gameCopy";

/** Pantallas con ayuda contextual "¿Cómo se juega esta ronda?" (TIP-01). */
export type HelpScreen =
  | "recon"
  | "codeLock"
  | "getaway"
  | "vault"
  | "conclave"
  | "amanecer"
  | "ajuste"
  | "tablon";

/**
 * Copy role-aware de la ayuda por fase (TIP-01). Verbatim de `diseno/i18n-Strings.md §11` /
 * `Copys-El-Perista-Variantes.md`. NO-FILTRACIÓN: la variante honrado nunca nombra tajada/conclave; la
 * buitre sí; la vigía añade su poder. `null` si no hay copy para ese caso.
 */
export function helpText(screen: HelpScreen, room?: RoomView): string | null {
  // El Tablón es público (sin rol): su ayuda es la misma para todos y no necesita `room`.
  if (screen === "tablon") {
    return mt(
      "El muro de pruebas: votos, capturas, déficit y recon, ronda a ronda. Todo público; aquí no hay roles ni cuentas secretas. Crúzalo para saber de quién no fiarte.",
      "The evidence wall: votes, captures, shortfall and recon, round by round. All public; no roles or secret tallies here. Cross-reference it to learn who not to trust.",
    );
  }
  if (!room) return null;
  const isVulture = room.self.role === "vulture";
  const isLookout = room.self.isLookout;

  switch (screen) {
    case "recon":
      if (isVulture)
        return mt(
          "El plano del golpe: cinco preguntas, el reloj corre. Cuidado — si lo claváis, la bóveda queda nítida y tu tajada cantará. Fallar la emborrona… pero deja rastro. Tú decides cuánto miras.",
          "The blueprint for the job: five questions, clock running. Careful — nail it and the vault turns crystal clear, and your cut will show. Missing blurs it… but leaves a trail. You decide how hard you look.",
        );
      if (isLookout)
        return mt(
          "El plano del golpe: cinco preguntas con prisa. Acierta para llenar el botín; y no olvides elegir a quién vigilar esta noche antes de entrar a la caja. Responde y pulsa [Enviar respuestas].",
          "The blueprint for the job: five questions in a hurry. Get them right to fill the haul; and don't forget to pick who to watch tonight before you hit the vault. Answer and tap [Submit answers].",
        );
      return mt(
        "El plano del golpe: cinco preguntas contrarreloj. Acierta — un buen plano llena el botín y deja a la vista a quien robe de más. Responde y pulsa [Enviar respuestas].",
        "The blueprint for the job: five questions against the clock. Get them right — a good blueprint fills the haul and exposes anyone who steals too much. Answer and tap [Submit answers].",
      );

    case "codeLock":
      if (isVulture)
        return mt(
          "Esta noche no hay plano: hay que reventar la alarma. Cuantos menos intentos, mejor golpe… y más se verá tu tajada. Tardar o fallar la emborrona, pero deja rastro en el tablón.",
          "No blueprint tonight: you have to crack the alarm. Fewer tries, a better job… and the more your cut will show. Stalling or failing blurs it, but leaves a trail on the board.",
        );
      if (isLookout)
        return mt(
          "Esta noche toca reventar la alarma: cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Y elige a quién vigilar antes de empezar.",
          "Tonight you crack the alarm: each box tells you if the digit goes there, is elsewhere, or isn't in the code. And pick who to watch before you start.",
        );
      return mt(
        "Esta noche toca reventar la alarma: cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Cuantos menos intentos, más botín para la banda.",
        "Tonight you crack the alarm: each box tells you if the digit goes there, is elsewhere, or isn't in the code. Fewer tries, more haul for the crew.",
      );

    case "getaway":
      if (isVulture)
        return mt(
          "Esta noche toca ensayar la huida: cada control que pases es una papeleta para la coartada y más botín para la banda. Chocar adrede emborrona tu tajada, pero te deja sin coartada.",
          "Tonight you rehearse the getaway: every checkpoint you pass is an alibi ticket and more haul for the crew. Crashing on purpose blurs your cut, but leaves you without an alibi.",
        );
      if (isLookout)
        return mt(
          "Esta noche toca ensayar la huida: esquiva las vallas con ◀ ▶ y pasa los controles. Y elige a quién vigilar antes de arrancar.",
          "Tonight you rehearse the getaway: dodge the barriers with ◀ ▶ and pass the checkpoints. And pick who to watch before you start.",
        );
      return mt(
        "Esta noche toca ensayar la huida: esquiva las vallas con ◀ ▶ y pasa los controles. Acelera hasta un tope; un choque y se acabó. Cuantos más controles, más botín para la banda.",
        "Tonight you rehearse the getaway: dodge the barriers with ◀ ▶ and pass the checkpoints. It speeds up to a limit; one crash and it's over. More checkpoints, more haul for the crew.",
      );

    case "vault":
      if (isVulture)
        return mt(
          "La caja, y tu gran decisión: cuánto picotear. Con el dial coges tu tajada — a más pico, más huele (déficit y confidente). Decide, pulsa [Confirmar tajada] y bajad al conclave.",
          "The haul, and your big call: how much to skim. The dial sets your cut — the more you dip, the more it reeks (shortfall and informant). Decide, tap [Confirm cut], and head down to the roost.",
        );
      return mt(
        "La caja de esta noche. Tú juegas limpio: pon tu parte entera y a dormir. Hoy no decides nada más; ya habrá día para señalar al que metió el pico.",
        "Tonight's haul. You play clean: put in your full share and turn in. Nothing else to decide today; there'll be a day to point at whoever dipped a beak.",
      );

    case "conclave": {
      const allies = room.vulture?.allyIds.length ?? 0;
      if (allies > 0)
        return mt(
          "El rincón a oscuras, solo para los tuyos. Hay que darle un nombre a la poli: elegís a qué honrado delatáis esta noche. Poneos de acuerdo y pulsad [Delatar].",
          "The dark corner, just for your own. The cops need a name: you choose which loyal one to rat out tonight. Agree and tap [Rat out].",
        );
      if (room.vulture?.canRecruit)
        return mt(
          "Te has quedado solo en el nido. Puedes delatar a un honrado… o tentar a uno para que pique contigo — un aliado cuesta medio botín. Elige tu jugada.",
          "You're alone in the roost. You can rat out a loyal one… or tempt one to skim with you — an ally costs half the haul. Pick your play.",
        );
      return mt(
        "Solo quedas tú, y ya jugaste tu carta de reclutar. No queda más remedio: elige a qué honrado delatas esta noche.",
        "Only you left, and you've already played your recruit card. No other way: choose which loyal one to rat out tonight.",
      );
    }

    case "amanecer":
      if (isVulture)
        return mt(
          "El recuento de la noche. Mira a quién cazó la poli y cuánto déficit quedó a la vista — eso dice si tu tajada cantó. Léelo y calcula tu próxima jugada.",
          "The night's headcount. See who the cops caught and how much shortfall showed — that tells you whether your cut gave you away. Read it and plan your next move.",
        );
      if (isLookout)
        return mt(
          "El recuento de la noche. Lee quién cayó y cómo pinta el botín; y revisa tu informe de vigilancia: puede valer oro en el debate… si sabes cuándo soltarlo.",
          "The night's headcount. Read who fell and how the haul looks; and check your lookout report: it can be worth gold in the debate… if you know when to drop it.",
        );
      return mt(
        "El recuento de la noche. Mira quién cayó y de qué bando era, y si el botín cuadra o falta: ahí se esconde una pista. Léelo bien y pásate al Tablón.",
        "The night's headcount. See who fell and which side they were on, and whether the haul adds up or comes short: a clue hides there. Read it carefully and head to the Board.",
      );

    case "ajuste":
      if (isVulture)
        return mt(
          "La banda a la mesa. Habla, siembra dudas y empuja el voto lejos de ti. El voto es secreto hasta el cierre; después se ve todo, así que cuida a quién señalas.",
          "The crew at the table. Talk, sow doubt, and push the vote away from yourself. The ballot is secret until close; after that it all shows, so mind who you point at.",
        );
      if (isLookout)
        return mt(
          "La banda a la mesa. Aquí decides si usas lo que viste vigilando — pesa el riesgo: hablar de más te delata. Vota: secreto hasta el cierre, luego público.",
          "The crew at the table. Here you decide whether to use what you saw on lookout — weigh the risk: talking too much gives you away. Vote: secret until close, then public.",
        );
      return mt(
        "La banda a la mesa, a cara descubierta. Debatid y entregad al que más huela a traición — aciertas, cae un culpable; fallas, pierdes a uno de los tuyos. El voto es secreto hasta el cierre.",
        "The crew at the table, faces bare. Debate and give up whoever reeks most of betrayal — get it right and a guilty one falls; get it wrong and you lose one of your own. The ballot is secret until close.",
      );

    default:
      return null; // "tablon" ya se resolvió arriba (no necesita rol)
  }
}

function helpOpenKey(screen: HelpScreen): string {
  return `ahj.help.${screen}`;
}

/**
 * TIP-01 — Chip plegable "¿Cómo se juega?" por fase, role-aware. Plegado por defecto; recuerda el estado
 * (localStorage por pantalla). Accesible: `aria-expanded`, cierra con Esc, objetivo táctil cómodo.
 */
export function HowToPlay({ screen, room }: { screen: HelpScreen; room?: RoomView }) {
  const text = helpText(screen, room);
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(helpOpenKey(screen)) === "1";
    } catch {
      return false;
    }
  });
  if (!text) return null;

  function toggle() {
    setOpen((o) => {
      const next = !o;
      try {
        localStorage.setItem(helpOpenKey(screen), next ? "1" : "0");
      } catch {
        /* noop */
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs text-muted-foreground",
          "hover:border-primary/40 hover:text-foreground",
        )}
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden />
        {mt("¿Cómo se juega?", "How to play?")}
      </button>
      {open && (
        <section
          aria-label={mt("Cómo jugar esta ronda", "How to play this round")}
          className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs leading-snug text-muted-foreground"
        >
          {text}
        </section>
      )}
    </div>
  );
}
