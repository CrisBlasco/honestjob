import { setLocale } from "@/lib/i18n";
import type { PublicPlayer } from "@repo/contract";
import { beforeEach, describe, expect, it } from "vitest";
import {
  countdownToEnd,
  fallCause,
  fallLine,
  fallenCopy,
  fallenInRound,
  isLearningGame,
  roleBrief,
  stepGuide,
} from "./phaseGuide";
import { makePlayers, makeRoomView } from "./testFixtures";

beforeEach(() => setLocale("es"));

describe("phaseGuide · causa de la caída (solo datos públicos)", () => {
  it("detenido honrado = delación · detenido buitre = Confidente · expulsado = votación", () => {
    expect(fallCause({ status: "detained", revealedRole: "loyal" })).toBe("tipOff");
    expect(fallCause({ status: "detained", revealedRole: "vulture" })).toBe("informant");
    expect(fallCause({ status: "expelled", revealedRole: "loyal" })).toBe("vote");
    expect(fallCause({ status: "alive" })).toBeNull();
  });

  it("la línea pública cuenta quién, por qué y su bando", () => {
    expect(
      fallLine({ id: "a", nickname: "Ana", status: "detained", revealedRole: "loyal" }),
    ).toMatch(/Los buitres delataron a Ana.*Era honrado/);
    expect(
      fallLine({ id: "m", nickname: "Marta", status: "detained", revealedRole: "vulture" }),
    ).toMatch(/El Confidente cazó a Marta.*Era buitre/);
  });
});

describe("phaseGuide · pantalla del caído (qué cobra)", () => {
  it("el buitre caído NUNCA cobra botín, solo su alijo (íntegro si le expulsan)", () => {
    const voted = fallenCopy({
      id: "v",
      nickname: "V",
      status: "expelled",
      revealedRole: "vulture",
    });
    expect(voted.payout).toMatch(/todo lo que robaste/);
    expect(voted.payout).toMatch(/el botín ya no es para ti/);
  });

  it("el buitre cazado por el Confidente pierde una parte del alijo", () => {
    const caught = fallenCopy({
      id: "v",
      nickname: "V",
      status: "detained",
      revealedRole: "vulture",
    });
    expect(caught.payout).toMatch(/una parte de lo que robaste/);
    expect(caught.payout).toMatch(/botín ya no es para ti/i);
  });

  it("el honrado caído cobra si ganan los honrados", () => {
    for (const status of ["detained", "expelled"] as const) {
      const c = fallenCopy({ id: "l", nickname: "L", status, revealedRole: "loyal" });
      expect(c.payout).toMatch(/cobras tu parte del botín/);
    }
  });
});

describe("phaseGuide · caídos de la ronda y marcador", () => {
  it("solo cuenta los caídos de la ronda indicada", () => {
    const players = makePlayers(5);
    players[1] = {
      ...(players[1] as PublicPlayer),
      status: "expelled",
      revealedRole: "loyal",
      fallenRound: 1,
    };
    players[2] = {
      ...(players[2] as PublicPlayer),
      status: "detained",
      revealedRole: "loyal",
      fallenRound: 2,
    };
    const room = makeRoomView({ phase: "day", round: 2, players });
    expect(fallenInRound(room).map((p) => p.id)).toEqual(["u3"]);
  });

  it("el marcador cuenta a los vivos y NO dice cuántos buitres hay", () => {
    const players = makePlayers(6);
    players[0] = { ...(players[0] as PublicPlayer), status: "detained", revealedRole: "loyal" };
    const text = countdownToEnd(makeRoomView({ players }));
    expect(text).toBe("Quedáis 5 · se acaba al quedar 2");
    expect(text).not.toMatch(/buitre/i);
  });
});

describe("phaseGuide · textos por rol sin filtrar", () => {
  it("el honrado no recibe nada que solo sepa un buitre", () => {
    for (const step of ["recon", "vault", "conclave", "amanecer", "reckoning"] as const) {
      const { you } = stepGuide(step, { isVulture: false, isLookout: false });
      expect(you).not.toMatch(/tajada|conclave|alijo|cómplice/i);
    }
    expect(roleBrief(false, false).join(" ")).not.toMatch(/alijo|robar/i);
  });
});

describe("phaseGuide · la ficha se adapta a la situación", () => {
  const loyal = { isVulture: false, isLookout: false };
  const vulture = { isVulture: true, isLookout: false };

  it("la preparación explica el minijuego de esta noche", () => {
    expect(stepGuide("recon", loyal, { minigame: "codeLock" }).what).toMatch(/La Combinación/);
    expect(stepGuide("recon", loyal, { minigame: "getaway" }).what).toMatch(/La Huida/);
    expect(stepGuide("recon", loyal, { minigame: "trivia" }).what).toMatch(/cinco preguntas/);
  });

  it("la delación del buitre cambia si está acompañado, solo o puede reclutar", () => {
    expect(stepGuide("conclave", vulture, { alone: false }).you).toMatch(/chat secreto/);
    expect(stepGuide("conclave", vulture, { alone: true }).you).toMatch(/tú solo/);
    expect(stepGuide("conclave", vulture, { alone: true, canRecruit: true }).you).toMatch(
      /ofrecerle unirse/,
    );
  });
});

describe("phaseGuide · primeras partidas", () => {
  beforeEach(() => localStorage.removeItem("ahj.learning.rooms"));

  it("las 2 primeras salas cuentan como aprendizaje; la 3.ª ya no", () => {
    expect(isLearningGame("R1")).toBe(true);
    expect(isLearningGame("R2")).toBe(true);
    expect(isLearningGame("R1")).toBe(true); // la misma sala sigue contando
    expect(isLearningGame("R3")).toBe(false);
  });
});
