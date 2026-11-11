// Textos CANÓNICOS para explicar el juego (diseno/Explicar-El-Juego.md §3). Se escriben una vez y los usan
// cuatro sitios: la guía corta (GuideSheet), los pasos del HUD, la tarjeta de entrada a fase y la pantalla
// del caído. Si cambia una regla, se cambia aquí (y en el doc).
// NO-FILTRACIÓN: los textos por rol solo hablan del rol de quien mira; los genéricos valen para todos.

import type { PublicPlayer, RoomView } from "@repo/contract";
import { mt } from "./gameCopy";

/** Pasos de la ronda tal como los enruta el cliente (ids existentes del HUD). */
export type RoundStep = "recon" | "vault" | "conclave" | "amanecer" | "reckoning";

export const NIGHT_STEPS: RoundStep[] = ["recon", "vault", "conclave"];
export const DAY_STEPS: RoundStep[] = ["amanecer", "reckoning"];

/** Nombre LLANO del paso (el del HUD). El nombre heist queda como título de cada pantalla. */
export function stepLabel(step: RoundStep): string {
  switch (step) {
    case "recon":
      return mt("Preparación", "Prep");
    case "vault":
      return mt("Golpe", "Heist");
    case "conclave":
      return mt("Delación", "Tip-off");
    case "amanecer":
      return mt("Resultado", "Results");
    case "reckoning":
      return mt("Votación", "Vote");
  }
}

/** Nombre heist del paso (título de pantalla), para la ficha de fase. */
export function stepHeistName(step: RoundStep): string {
  switch (step) {
    case "recon":
      return mt(
        "Reconocimiento · La Combinación · La Huida",
        "Recon · The Combination · The Getaway",
      );
    case "vault":
      return mt("La Bóveda", "The Vault");
    case "conclave":
      return mt("El Conclave", "The Roost");
    case "amanecer":
      return mt("El Amanecer", "Dawn");
    case "reckoning":
      return mt("Ajuste de cuentas", "The Reckoning");
  }
}

export interface StepGuide {
  /** Qué pasa en este paso (igual para todos). */
  what: string;
  /** Qué haces tú (según tu rol). */
  you: string;
}

/**
 * Situación concreta de quien mira, para afinar la ficha del paso (única fuente de ayuda contextual,
 * decisión 2026-11-12): qué minijuego toca esta noche y la situación del buitre en la delación. Sin contexto
 * (guía general), textos genéricos.
 */
export interface StepContext {
  minigame?: "trivia" | "codeLock" | "getaway";
  /** Buitre vivo sin cómplices. */
  alone?: boolean;
  /** Buitre que puede reclutar esta noche. */
  canRecruit?: boolean;
}

/** Contexto de la ficha a partir de la vista (solo datos que ya tiene quien mira). */
export function stepContextFor(room: RoomView): StepContext {
  const { codeLock, getaway, recon } = room.self;
  return {
    minigame: codeLock ? "codeLock" : getaway ? "getaway" : recon ? "trivia" : undefined,
    alone: room.vulture ? room.vulture.allyIds.length === 0 : undefined,
    canRecruit: room.vulture?.canRecruit,
  };
}

function prepWhat(minigame: StepContext["minigame"]): string {
  switch (minigame) {
    case "trivia":
      return mt(
        "Esta noche: cinco preguntas sobre el plano del golpe, contrarreloj. Juega toda la banda.",
        "Tonight: five questions on the blueprint, against the clock. The whole crew plays.",
      );
    case "codeLock":
      return mt(
        "Esta noche, La Combinación: descifra el código de la alarma. Cada casilla te dice si el dígito va ahí, si está en otro sitio o si no está. Cuantos menos intentos, mejor. Juega toda la banda.",
        "Tonight, The Combination: crack the alarm code. Each box tells you if the digit goes there, is elsewhere, or isn't in the code. Fewer tries, better. The whole crew plays.",
      );
    case "getaway":
      return mt(
        "Esta noche, La Huida: una carrera en tres carriles. Esquiva las vallas con ◀ ▶ y pasa los controles; un choque termina. Juega toda la banda.",
        "Tonight, The Getaway: a three-lane race. Dodge the barriers with ◀ ▶ and pass the checkpoints; one crash ends it. The whole crew plays.",
      );
    default:
      return mt(
        "Un minijuego corto que juega toda la banda.",
        "A short minigame the whole crew plays.",
      );
  }
}

/** Qué pasa y qué haces tú en cada paso (§3.3), según tu rol y, si se da, tu situación concreta. */
export function stepGuide(
  step: RoundStep,
  view: { isVulture: boolean; isLookout: boolean },
  ctx: StepContext = {},
): StepGuide {
  const { isVulture, isLookout } = view;
  switch (step) {
    case "recon":
      return {
        what: prepWhat(ctx.minigame),
        you: isVulture
          ? mt(
              "También juegas. Si la banda lo hace bien, el golpe da más dinero, pero se sabrá exactamente cuánto robáis. Fallar adrede lo esconde, pero da menos botín, te quita papeletas de coartada y se ve en el Tablón.",
              "You play too. If the crew does well, the job brings more money, but exactly how much you steal will show. Failing on purpose hides it, but means less haul, costs you alibi tickets and shows on the Board.",
            )
          : mt(
              `Hazlo lo mejor que puedas: cuanto mejor lo haga la banda, más dinero da el golpe. Cada acierto es una papeleta para la coartada de esta noche (te protege si los buitres te delatan).${isLookout ? " Antes, elige a quién vigilar: al amanecer sabrás si robó." : ""}`,
              `Do your best: the better the crew does, the more money the job brings. Each hit is a ticket for tonight's alibi (it protects you if the vultures tip you off).${isLookout ? " First, pick who to watch: at dawn you'll learn if they stole." : ""}`,
            ),
      };
    case "vault":
      return {
        what: mt("Cada uno pone su parte del golpe.", "Everyone puts in their share of the job."),
        you: isVulture
          ? mt(
              "Eliges cuánto robar esta noche. Va a tu bolsillo (alijo) y es tuyo pase lo que pase. Pero cuanto más robes, y más seguido, más fácil que el Confidente te delate (y la policía se queda una parte de lo robado), y menos botín queda para repartir si ganáis.",
              "You choose how much to steal tonight. It goes to your pocket (stash) and it's yours no matter what. But the more you steal, and the more often, the likelier the Informant rats you out (and the cops keep part of it), and the less haul is left to share if you win.",
            )
          : mt(
              "Pones tu parte entera y ya está; esta noche no decides nada más. Pero ojo: mientras, los buitres deciden a quién delatar. Si te eligen, al cerrar la noche caes (salvo que tengas la coartada). Mañana verás quién ha caído y cuánto falta del botín.",
              "You put in your full share and that's it; nothing else to decide tonight. But watch out: meanwhile, the vultures decide who to tip off. If they pick you, you fall when the night closes (unless you hold the alibi). Tomorrow you'll see who fell and how much is missing from the haul.",
            ),
      };
    case "conclave":
      return {
        what: mt(
          "Los buitres eligen a quién entregar a la policía.",
          "The vultures choose who to hand to the cops.",
        ),
        you: !isVulture
          ? mt(
              "No haces nada. Esta noche puedes caer, salvo que tengas la coartada.",
              "Nothing to do. You could fall tonight, unless you hold the alibi.",
            )
          : ctx.canRecruit
            ? mt(
                "Te has quedado solo. Puedes delatar a un honrado o, una sola vez, ofrecerle unirse a ti. Si acepta, sois dos (y el botín se parte entre los dos); si se niega, cae igual.",
                "You're on your own. You can tip off a loyal player or, once only, offer them to join you. If they accept, you're two (and the haul is split between you); if they refuse, they fall anyway.",
              )
            : ctx.alone
              ? mt(
                  "Eliges tú solo a qué honrado entregas a la policía. Al cerrar la noche cae, salvo que tenga la coartada.",
                  "You alone choose which loyal player to hand to the cops. When the night closes they fall, unless they hold the alibi.",
                )
              : mt(
                  "Elegís entre todos a un honrado para delatarlo: poneos de acuerdo en el chat secreto. Al cerrar la noche cae, salvo que tenga la coartada.",
                  "Together you pick a loyal player to tip off: agree in the secret chat. When the night closes they fall, unless they hold the alibi.",
                ),
      };
    case "amanecer":
      return {
        what: mt(
          "Se cuenta la noche: cuánto dinero entró, cuánto se robó y quién cayó y por qué.",
          "The night is counted: how much money came in, how much was stolen, and who fell and why.",
        ),
        you: isVulture
          ? mt(
              "Léelo: quién cayó y si vuestro robo se notó. Lo que falta lo ve todo el mundo, aunque no quién lo cogió.",
              "Read it: who fell and whether your stealing showed. Everyone sees what's missing, though not who took it.",
            )
          : isLookout
            ? mt(
                "Léelo: quién cayó y de qué bando era. Al final verás tu informe secreto: si el que vigilaste robó. Decide si lo cuentas: si hablas de más, los buitres irán a por ti.",
                "Read it: who fell and which side they were on. At the end you'll see your secret report: whether the one you watched stole. Decide whether to tell: talk too much and the vultures will come for you.",
              )
            : mt(
                "Léelo: quién cayó y de qué bando era. Lo que falta solo dice cuánto se robó, no quién: para eso, mira en el Tablón quién vota a quién y a quién delatan.",
                "Read it: who fell and which side they were on. What's missing only says how much was stolen, not by whom: for that, check the Board for who votes for whom and who gets tipped off.",
              ),
      };
    case "reckoning":
      return {
        what: mt(
          "Debatís en el chat y votáis a quién echar. Tu voto es secreto hasta el cierre.",
          "You debate in the chat and vote someone out. Your vote is secret until close.",
        ),
        you: isVulture
          ? mt(
              "Desvía las sospechas lejos de ti y de los tuyos. Al cierre se ve quién votó a quién, así que cuida a quién señalas.",
              "Steer suspicion away from you and yours. At close everyone sees who voted for whom, so mind who you point at.",
            )
          : isLookout
            ? mt(
                "Vota a quien creas buitre. Decide si usas lo que viste vigilando: puede convencer a la banda, pero te expone ante los buitres.",
                "Vote for whoever you think is a vulture. Decide whether to use what you saw on lookout: it may convince the crew, but it exposes you to the vultures.",
              )
            : mt(
                "Vota a quien creas buitre. Fíjate en quién vota a quién. Si aciertas, cae un buitre; si fallas, perdéis a uno de los vuestros.",
                "Vote for whoever you think is a vulture. Watch who votes for whom. Get it right and a vulture falls; get it wrong and you lose one of your own.",
              ),
      };
  }
}

/** Qué pasa al cierre de la ventana (§3.3), para el HUD y las fichas. */
export function windowCloseText(phase: "night" | "day"): string {
  return phase === "night"
    ? mt(
        "Se da el golpe: se cuenta el dinero, la policía detiene a quien delataron (salvo coartada) y el Confidente puede cazar a un buitre.",
        "The job goes down: the money's counted, the cops pick up whoever was tipped off (unless they have an alibi) and the Informant may catch a vulture.",
      )
    : mt(
        "Se revelan los votos: el más votado queda fuera y se ve su bando.",
        "Votes are revealed: whoever has the most is out, and their side is shown.",
      );
}

/** Frase corta del cierre para el HUD (una línea). */
export function windowCloseShort(phase: "night" | "day"): string {
  return phase === "night"
    ? mt("se da el golpe y se sabrá quién cae", "the job goes down and we'll see who falls")
    : mt("el más votado queda fuera", "the most voted is out");
}

/** Reglas comunes de la ventana (§3.3): reloj, cierre anticipado y qué pasa si no actúas. */
export function windowRules(): string[] {
  return [
    mt(
      "La noche y el día tienen un reloj cada uno. Haz tus pasos a tu ritmo: la ventana se cierra cuando todos han hecho su parte o se acaba el reloj.",
      "Night and day each have a clock. Do your steps at your own pace: the window closes when everyone's done their part or the clock runs out.",
    ),
    mt(
      "Si no actúas a tiempo: la preparación cuenta como fallo, en el golpe el Perista pone tu parte por ti y en la votación no votas.",
      "If you don't act in time: the prep counts as a miss, in the heist the Fence puts in your share for you, and in the vote you don't vote.",
    ),
    mt(
      "Si el Confidente caza a un buitre por la noche, ese día no se vota: ya ha caído uno.",
      "If the Informant catches a vulture at night, there's no vote that day: one has already fallen.",
    ),
  ];
}

// --- El juego en tres frases (§3.1) y cómo se gana (§3.2) ---

export function gameInThreeLines(): string {
  return mt(
    "Sois una banda de ladrones: cada noche dais un golpe y el dinero va a una caja común, el botín. Pero entre vosotros hay buitres: roban de la caja a escondidas y cada noche entregan a uno de vosotros a la policía. Cada día votáis a quién echar: si echáis a todos los buitres, ganáis; si aguantan hasta que solo quedéis dos, ganan ellos.",
    "You're a crew of thieves: every night you pull a job and the money goes into a shared pot, the haul. But some of you are vultures: they secretly skim from the pot and every night they hand one of you to the cops. Every day you vote someone out: throw out every vulture and you win; if they last until only two of you are left, they win.",
  );
}

export function werewolfBridge(): string {
  return mt(
    "Si conoces el pueblo duerme: los buitres son los lobos; la delación es su ataque de noche y la votación, la del pueblo. Lo nuevo: además roban.",
    "If you know Werewolf: vultures are the werewolves; the tip-off is their night kill and the vote is the village's. What's new: they also steal.",
  );
}

export interface SideGoal {
  side: string;
  winsIf: string;
  gets: string;
}

export function winConditions(): SideGoal[] {
  return [
    {
      side: mt("Honrados (la mayoría)", "Loyal (the majority)"),
      winsIf: mt("No queda ningún buitre en la banda.", "No vulture is left in the crew."),
      gets: mt(
        "El botín se reparte entre todos los honrados, también los caídos: la mitad a partes iguales y la otra mitad según lo bien que jugaste (aciertos en la preparación y votos que cayeron en un buitre). Si cazáis rápido, hay prima.",
        "The haul is split among all loyal players, fallen ones included: half equally and half by how well you played (prep hits and votes that landed on a vulture). Catch them fast and there's a bonus.",
      ),
    },
    {
      side: mt("Buitres (minoría oculta)", "Vultures (hidden minority)"),
      winsIf: mt(
        "Quedan solo dos en la banda y alguno es buitre (o ya no queda ningún honrado).",
        "Only two are left in the crew and one is a vulture (or no loyal player is left).",
      ),
      gets: mt(
        "El botín, entre los buitres que sigan en la banda. Además, cada buitre se queda lo que robó (su alijo), gane o pierda; si lo caza el Confidente, pierde una parte.",
        "The haul, split among the vultures still in the crew. Also, every vulture keeps what they stole (their stash), win or lose; if the Informant catches them, they lose part of it.",
      ),
    },
  ];
}

/** Marcador del HUD: «Quedáis N · se acaba al quedar 2». Sin nº de buitres (decisión cerrada). */
export function countdownToEnd(room: RoomView): string {
  const alive = room.players.filter((p) => p.status === "alive").length;
  return mt(`Quedáis ${alive} · se acaba al quedar 2`, `${alive} left · it ends at 2`);
}

/** El Vigía: cuándo existe (tabla de roles: solo desde 8 jugadores y si el anfitrión lo activa). */
export function lookoutNote(): string {
  return mt(
    "El Vigía (solo en partidas de 8 o más jugadores, si el anfitrión lo activa): un honrado secreto que, al empezar cada noche, elige a quién vigilar y al amanecer sabe si robó.",
    "The Lookout (only in games of 8 or more players, if the host turns it on): a secret loyal player who picks someone to watch at the start of each night and learns at dawn whether they stole.",
  );
}

// --- Cómo se descubre a un buitre (§3.5 bis) ---

export function spotVultureIntro(): string {
  return mt(
    "El dinero que falta solo dice cuánto se robó, no quién. Para descubrir a un buitre, cruzad lo que es público (todo queda en el Tablón):",
    "The missing money only says how much was stolen, not by whom. To find a vulture, cross-check what's public (it all stays on the Board):",
  );
}

export function spotVultureClues(): string[] {
  return [
    mt(
      "Los votos: al cierre de cada día se ve quién votó a quién. Quien salva siempre a la misma persona, o vota siempre a quien acaba siendo honrado, da pistas.",
      "The votes: at the close of each day everyone sees who voted for whom. Whoever always saves the same person, or always votes for someone who turns out loyal, is a lead.",
    ),
    mt(
      "Las delaciones: los buitres eligen a quién entregar. ¿A quién no tocan nunca?",
      "The tip-offs: the vultures choose who to hand over. Who do they never touch?",
    ),
    mt(
      "La preparación: cómo le fue a cada uno. Fallar mucho puede ser despiste… o una forma de esconder lo que se roba.",
      "The prep: how each player did. Missing a lot can be carelessness… or a way to hide the stealing.",
    ),
    mt(
      "Las caídas: cada caído revela su bando. Cuando cae un buitre, mira quién le defendía.",
      "The falls: every fallen player reveals their side. When a vulture falls, look at who was defending them.",
    ),
    mt(
      "El Vigía, si lo hay: sabe si alguien robó, pero tiene que convenceros sin delatarse.",
      "The Lookout, if there is one: they know whether someone stole, but they have to convince you without exposing themselves.",
    ),
  ];
}

export function chatTip(): string {
  return mt(
    "Usad el chat en todas las fases. El chat general está abierto toda la partida, de día y de noche (también escriben los caídos). Contad lo que veis, pedid explicaciones y poneos de acuerdo antes de votar: si los votos se reparten, se salva el buitre.",
    "Use the chat in every phase. The general chat is open all game, day and night (fallen players can write too). Share what you see, ask for explanations and agree before voting: if the votes are scattered, the vulture walks.",
  );
}

// --- Cómo se cae (§3.4) ---

export type FallCause = "tipOff" | "informant" | "vote";

/**
 * Causa de la caída, derivada SOLO de datos públicos: detenido + honrado = delación (también el
 * reclutamiento rechazado); detenido + buitre = Confidente (los buitres solo delatan honrados); expulsado =
 * votación. `null` si sigue vivo o abandonó.
 */
export function fallCause(player: Pick<PublicPlayer, "status" | "revealedRole">): FallCause | null {
  if (player.status === "expelled") return "vote";
  if (player.status === "detained")
    return player.revealedRole === "vulture" ? "informant" : "tipOff";
  return null;
}

export interface FallWay {
  cause: FallCause;
  name: string;
  when: string;
  who: string;
  avoid: string;
}

export function fallWays(): FallWay[] {
  return [
    {
      cause: "tipOff",
      name: mt("Delación", "Tip-off"),
      when: mt("Al cerrar la noche.", "When the night closes."),
      who: mt("Solo honrados: lo eligen los buitres.", "Loyal players only: the vultures choose."),
      avoid: mt(
        "Se evita con la coartada de esa noche: si la tienes, nadie cae.",
        "Blocked by that night's alibi: if you hold it, nobody falls.",
      ),
    },
    {
      cause: "informant",
      name: mt("Confidente", "Informant"),
      when: mt("Al cerrar la noche.", "When the night closes."),
      who: mt(
        "Solo buitres: una tirada, más probable cuanto más hayan robado en las últimas noches.",
        "Vultures only: a roll, likelier the more they've stolen in recent nights.",
      ),
      avoid: mt(
        "Robando menos (el riesgo baja cada noche que no robas). Si caza a alguien, ese día no se vota.",
        "By stealing less (the risk drops each night you don't steal). If it catches someone, there's no vote that day.",
      ),
    },
    {
      cause: "vote",
      name: mt("Votación", "Vote"),
      when: mt("Al cerrar el día.", "When the day closes."),
      who: mt("Cualquiera: el más votado.", "Anyone: whoever gets the most votes."),
      avoid: mt(
        "Convenciendo a la banda. Si hay empate, se sortea entre los empatados.",
        "By convincing the crew. On a tie, it's drawn among the tied.",
      ),
    },
  ];
}

/** Una línea pública por caída, con su causa (amanecer, pantalla del caído). */
export function fallLine(player: PublicPlayer): string {
  const wasVulture = player.revealedRole === "vulture";
  switch (fallCause(player)) {
    case "tipOff":
      return mt(
        `Los buitres delataron a ${player.nickname}: detenido. Era honrado.`,
        `The vultures tipped off ${player.nickname}: arrested. They were loyal.`,
      );
    case "informant":
      return mt(
        `El Confidente cazó a ${player.nickname}: robaba demasiado. Era buitre.`,
        `The Informant caught ${player.nickname}: they skimmed too much. They were a vulture.`,
      );
    case "vote":
      return wasVulture
        ? mt(
            `La banda expulsó a ${player.nickname}. Era buitre.`,
            `The crew voted out ${player.nickname}. They were a vulture.`,
          )
        : mt(
            `La banda expulsó a ${player.nickname}. Era honrado.`,
            `The crew voted out ${player.nickname}. They were loyal.`,
          );
    default:
      return player.nickname;
  }
}

/** Caídos de la ronda en curso (por `fallenRound`). Sin el dato (sala anterior al cambio) → lista vacía. */
export function fallenInRound(room: RoomView, round = room.round): PublicPlayer[] {
  return room.players.filter((p) => p.status !== "alive" && p.fallenRound === round);
}

// --- Pantalla del caído (§3.5) ---

export interface FallenCopy {
  title: string;
  why: string;
  payout: string;
}

/** Texto de la pantalla del caído según SU rol y causa (tras caer, su bando ya es público). */
export function fallenCopy(self: PublicPlayer): FallenCopy {
  const cause = fallCause(self);
  const isVulture = self.revealedRole === "vulture";
  if (isVulture) {
    if (cause === "informant") {
      return {
        title: mt("El Confidente te ha delatado", "The Informant ratted you out"),
        why: mt(
          "Robaste demasiado y la policía te ha detenido.",
          "You stole too much and the cops picked you up.",
        ),
        payout: mt(
          "La policía se queda una parte de lo que robaste; el resto es tuyo. El botín ya no es para ti, ganen o no los tuyos.",
          "The cops keep part of your stash; the rest is yours. The haul is no longer yours, whether or not your side wins.",
        ),
      };
    }
    return {
      title: mt("La banda te ha descubierto", "The crew found you out"),
      why: mt("La votación te ha echado de la banda.", "The vote threw you out of the crew."),
      payout: mt(
        "Te quedas todo lo que robaste, pero el botín ya no es para ti, ganen o no los tuyos.",
        "You keep everything you skimmed, but the haul is no longer yours, whether or not your side wins.",
      ),
    };
  }
  const payout = mt(
    "Tu partida no ha terminado: si los honrados echan a todos los buitres, cobras tu parte del botín.",
    "Your game isn't over: if the loyal crew throws out every vulture, you get your share of the haul.",
  );
  if (cause === "vote") {
    return {
      title: mt("La banda te ha echado", "The crew voted you out"),
      why: mt("La votación te ha señalado. Eras honrado.", "The vote picked you. You were loyal."),
      payout,
    };
  }
  return {
    title: mt("Te han delatado", "You've been tipped off"),
    why: mt(
      "Los buitres te entregaron a la policía por la noche.",
      "The vultures handed you to the cops during the night.",
    ),
    payout,
  };
}

export function fallenWhatNow(): string {
  return mt(
    "Ya no votas, pero puedes mirar el Tablón y opinar en el chat general. Al final verás el Expediente con toda la verdad.",
    "You no longer vote, but you can check the Board and speak up in the general chat. At the end you'll see the Dossier with the whole truth.",
  );
}

// --- Reparto de rol (§5.6): tres líneas por rol ---

export function roleBrief(isVulture: boolean, isLookout: boolean): string[] {
  if (isVulture) {
    return [
      mt(
        "Tu objetivo: aguantar sin que te echen hasta que solo quedéis dos.",
        "Your goal: survive without being thrown out until only two of you are left.",
      ),
      mt(
        "Cada noche: eliges cuánto robar y, con los tuyos, a quién delatar.",
        "Every night: you choose how much to steal and, with your allies, who to tip off.",
      ),
      mt(
        "Cobras: lo que robes es tuyo pase lo que pase; si ganáis, también el botín.",
        "You get: whatever you steal is yours no matter what; if you win, the haul too.",
      ),
    ];
  }
  return [
    mt(
      "Tu objetivo: descubrir a los buitres y echarlos a todos antes de que solo quedéis dos.",
      "Your goal: find the vultures and throw them all out before only two of you are left.",
    ),
    isLookout
      ? mt(
          "Cada noche: juegas la preparación, das el golpe y vigilas a alguien para saber si robó.",
          "Every night: you play the prep, pull the job and watch someone to learn if they stole.",
        )
      : mt(
          "Cada noche: juegas la preparación y das el golpe. De día, votas a quién echar.",
          "Every night: you play the prep and pull the job. By day, you vote someone out.",
        ),
    mt(
      "Cobras: si ganáis, tu parte del botín, aunque te hayan eliminado antes.",
      "You get: if you win, your share of the haul, even if you were knocked out earlier.",
    ),
  ];
}

// --- Primeras partidas: tarjetas de fase y ayudas abiertas (decisión 2026-11-11: 2 primeras partidas) ---

const LEARNING_ROOMS_KEY = "ahj.learning.rooms";
export const LEARNING_GAMES = 2;

/**
 * `true` si esta sala cuenta como una de las primeras `LEARNING_GAMES` partidas de este dispositivo (se
 * registra la primera vez que se consulta). Sin localStorage → `true` (mejor explicar de más).
 */
export function isLearningGame(code: string): boolean {
  try {
    const rooms: string[] = JSON.parse(localStorage.getItem(LEARNING_ROOMS_KEY) ?? "[]");
    if (rooms.includes(code)) return true;
    if (rooms.length >= LEARNING_GAMES) return false;
    localStorage.setItem(LEARNING_ROOMS_KEY, JSON.stringify([...rooms, code]));
    return true;
  } catch {
    return true;
  }
}

function introKey(code: string, step: RoundStep): string {
  return `ahj.intro.${code}.${step}`;
}

export function hasSeenStepIntro(code: string, step: RoundStep): boolean {
  try {
    return localStorage.getItem(introKey(code, step)) === "1";
  } catch {
    return true; // sin almacenamiento, no insistimos en cada render
  }
}

export function markStepIntroSeen(code: string, step: RoundStep): void {
  try {
    localStorage.setItem(introKey(code, step), "1");
  } catch {
    /* noop */
  }
}
