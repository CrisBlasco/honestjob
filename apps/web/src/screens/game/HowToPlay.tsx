import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { HelpCircle } from "lucide-react";
import { useContext, useState } from "react";
import { AutoIntroContext } from "./GuideSheet";
import { mt } from "./gameCopy";
import { isLearningGame } from "./phaseGuide";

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
 * Copy role-aware de la ayuda por fase (TIP-01), reescrito el 2026-11-11 en llano (causa → efecto primero;
 * diseno/Explicar-El-Juego.md §5.7). NO-FILTRACIÓN: la variante honrado nunca habla de lo que solo sabe un
 * buitre; la buitre sí; la vigía añade su poder. `null` si no hay copy para ese caso.
 */
export function helpText(screen: HelpScreen, room?: RoomView): string | null {
  // El Tablón es público (sin rol): su ayuda es la misma para todos y no necesita `room`.
  if (screen === "tablon") {
    return mt(
      "Aquí está todo lo público, ronda a ronda: quién votó a quién, quién cayó y de qué bando era, cuánto se robó y cómo le fue a cada uno en la preparación. Crúzalo para decidir de quién no fiarte.",
      "Everything public, round by round: who voted for whom, who fell and which side they were on, how much was stolen and how each player did in the prep. Cross-reference it to decide who not to trust.",
    );
  }
  if (!room) return null;
  const isVulture = room.self.role === "vulture";
  const isLookout = room.self.isLookout;

  switch (screen) {
    case "recon":
      if (isVulture)
        return mt(
          "Preparación: cinco preguntas sobre el plano, contrarreloj. Si la banda acierta, el golpe da más dinero, pero se sabrá exactamente cuánto robáis. Fallar adrede lo esconde, pero da menos botín y se ve en el Tablón.",
          "Prep: five questions on the blueprint, against the clock. If the crew does well, the job brings more money, but exactly how much you steal will show. Failing on purpose hides it, but means less haul and shows on the Board.",
        );
      if (isLookout)
        return mt(
          "Preparación: cinco preguntas sobre el plano, contrarreloj. Cada acierto da más dinero al golpe y una papeleta para la coartada de esta noche. Antes, elige a quién vigilar: al amanecer sabrás si robó.",
          "Prep: five questions on the blueprint, against the clock. Each hit adds money to the job and a ticket for tonight's alibi. First, pick who to watch: at dawn you'll learn if they stole.",
        );
      return mt(
        "Preparación: cinco preguntas sobre el plano, contrarreloj. Cada acierto da más dinero al golpe y una papeleta para la coartada de esta noche (te protege si los buitres te delatan).",
        "Prep: five questions on the blueprint, against the clock. Each hit adds money to the job and a ticket for tonight's alibi (it protects you if the vultures tip you off).",
      );

    case "codeLock":
      if (isVulture)
        return mt(
          "Preparación: descifra la alarma. Cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Cuantos menos intentos, más dinero… y más se notará cuánto robáis. Fallar adrede lo esconde, pero se ve en el Tablón.",
          "Prep: crack the alarm. Each box tells you if the digit goes there, is elsewhere, or isn't in the code. Fewer tries, more money… and the more your stealing will show. Failing on purpose hides it, but shows on the Board.",
        );
      if (isLookout)
        return mt(
          "Preparación: descifra la alarma. Cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Cuantos menos intentos, más dinero y más papeletas para la coartada. Antes, elige a quién vigilar.",
          "Prep: crack the alarm. Each box tells you if the digit goes there, is elsewhere, or isn't in the code. Fewer tries, more money and more alibi tickets. First, pick who to watch.",
        );
      return mt(
        "Preparación: descifra la alarma. Cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Cuantos menos intentos, más dinero para la banda y más papeletas para la coartada.",
        "Prep: crack the alarm. Each box tells you if the digit goes there, is elsewhere, or isn't in the code. Fewer tries, more money for the crew and more alibi tickets.",
      );

    case "getaway":
      if (isVulture)
        return mt(
          "Preparación: esquiva las vallas con ◀ ▶. Cada control que pases da más dinero y una papeleta para la coartada. Chocar adrede esconde cuánto robáis, pero te deja sin coartada.",
          "Prep: dodge the barriers with ◀ ▶. Every checkpoint you pass adds money and an alibi ticket. Crashing on purpose hides how much you steal, but leaves you without an alibi.",
        );
      if (isLookout)
        return mt(
          "Preparación: esquiva las vallas con ◀ ▶ y pasa los controles. Cada control da más dinero y una papeleta para la coartada. Antes, elige a quién vigilar.",
          "Prep: dodge the barriers with ◀ ▶ and pass the checkpoints. Each checkpoint adds money and an alibi ticket. First, pick who to watch.",
        );
      return mt(
        "Preparación: esquiva las vallas con ◀ ▶ y pasa los controles. Acelera hasta un tope; un choque y se acabó. Cada control da más dinero y una papeleta para la coartada.",
        "Prep: dodge the barriers with ◀ ▶ and pass the checkpoints. It speeds up to a limit; one crash and it's over. Each checkpoint adds money and an alibi ticket.",
      );

    case "vault":
      if (isVulture)
        return mt(
          "Golpe: eliges cuánto robar esta noche. Va a tu bolsillo (alijo) y es tuyo pase lo que pase. Pero cuanto más robes, y más seguido, más fácil que el Confidente te delate, y menos botín queda para repartir. Confirma y pasa a la delación.",
          "Heist: choose how much to steal tonight. It goes to your pocket (stash) and it's yours no matter what. But the more you steal, and the more often, the likelier the Informant rats you out, and the less haul is left to share. Confirm and move on to the tip-off.",
        );
      return mt(
        "Golpe: pones tu parte entera y ya está; esta noche no decides nada más. Mañana verás cuánto falta del botín y quién ha caído, y votaréis a quién echar.",
        "Heist: you put in your full share and that's it; nothing else to decide tonight. Tomorrow you'll see how much is missing from the haul and who fell, and you'll vote someone out.",
      );

    case "conclave": {
      const allies = room.vulture?.allyIds.length ?? 0;
      if (allies > 0)
        return mt(
          "Delación: elegís a un honrado y lo entregáis a la policía. Al cerrar la noche cae, salvo que tenga la coartada. Poneos de acuerdo en el chat secreto y pulsad [Delatar].",
          "Tip-off: you choose a loyal player and hand them to the cops. When the night closes they fall, unless they hold the alibi. Agree in the secret chat and tap [Rat out].",
        );
      if (room.vulture?.canRecruit)
        return mt(
          "Te has quedado solo. Puedes delatar a un honrado… o, una sola vez, ofrecerle unirse a ti. Si acepta, sois dos (y el botín se parte entre los dos); si se niega, cae igual.",
          "You're on your own. You can tip off a loyal player… or, once only, offer them to join you. If they accept, you're two (and the haul is split between you); if they refuse, they fall anyway.",
        );
      return mt(
        "Delación: solo quedas tú y ya usaste el reclutamiento. Elige a qué honrado entregas a la policía esta noche.",
        "Tip-off: only you left, and you've already used your recruit. Choose which loyal player to hand to the cops tonight.",
      );
    }

    case "amanecer":
      if (isVulture)
        return mt(
          "Resultado: quién cayó esta noche (y por qué) y cuánto falta del botín. Lo que falta lo ve todo el mundo, aunque no quién lo cogió. Léelo y prepara la votación.",
          "Results: who fell tonight (and why) and how much is missing from the haul. Everyone sees what's missing, though not who took it. Read it and get ready for the vote.",
        );
      if (isLookout)
        return mt(
          "Resultado: quién cayó esta noche (y por qué) y cuánto falta del botín. Al final, tu informe secreto: si el que vigilaste robó. Decide si lo cuentas: si hablas de más, los buitres irán a por ti.",
          "Results: who fell tonight (and why) and how much is missing from the haul. At the end, your secret report: whether the one you watched stole. Decide whether to tell: talk too much and the vultures will come for you.",
        );
      return mt(
        "Resultado: quién cayó esta noche (y por qué) y cuánto falta del botín. Lo que falta solo dice cuánto se robó, no quién: para eso, mira en el Tablón quién vota a quién y a quién delatan.",
        "Results: who fell tonight (and why) and how much is missing from the haul. What's missing only says how much was stolen, not by whom: for that, check the Board for who votes for whom and who gets tipped off.",
      );

    case "ajuste":
      if (isVulture)
        return mt(
          "Votación: debatid en el chat y votad a quién echar. Tu voto es secreto hasta el cierre; luego se ve quién votó a quién. Desvía las sospechas lejos de ti y de los tuyos.",
          "Vote: debate in the chat and vote someone out. Your vote is secret until close; then everyone sees who voted for whom. Steer suspicion away from you and yours.",
        );
      if (isLookout)
        return mt(
          "Votación: debatid en el chat y votad a quién echar. Aquí decides si usas lo que viste vigilando: puede convencer a la banda, pero te expone ante los buitres. Voto secreto hasta el cierre.",
          "Vote: debate in the chat and vote someone out. Here you decide whether to use what you saw on lookout: it may convince the crew, but it exposes you to the vultures. Vote is secret until close.",
        );
      return mt(
        "Votación: debatid en el chat y votad a quién echar. Al cierre se ve quién votó a quién; el más votado queda fuera y se revela su bando. Si aciertas, cae un buitre; si fallas, perdéis a uno de los vuestros.",
        "Vote: debate in the chat and vote someone out. At close everyone sees who voted for whom; the most voted is out and their side is revealed. Get it right and a vulture falls; get it wrong and you lose one of your own.",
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
  // En maquetas (AutoIntroContext = false) no se abre sola ni gasta partidas de aprendizaje.
  const autoOpen = useContext(AutoIntroContext);
  // Abierta por defecto en las primeras partidas (decisión 2026-11-11); si el jugador la abre o cierra a
  // mano, se respeta su elección.
  const [open, setOpen] = useState(() => {
    try {
      const stored = localStorage.getItem(helpOpenKey(screen));
      if (stored != null) return stored === "1";
    } catch {
      /* noop */
    }
    return autoOpen && room?.code ? isLearningGame(room.code) : false;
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
        {mt("¿Qué hago aquí?", "What do I do here?")}
      </button>
      {open && (
        <section
          aria-label={mt("Cómo jugar esta ronda", "How to play this round")}
          className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm leading-snug text-foreground/90"
        >
          {text}
        </section>
      )}
    </div>
  );
}
