import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { slug, t } from "@/lib/i18n";
import { Coins, Feather, Trophy, Vote } from "lucide-react";
import { useEffect, useState } from "react";

// «No volver a mostrar»: preferencia del DISPOSITIVO (decisión 2026-11-12), no de la cuenta ni de la sala.
const INTRO_HIDDEN_KEY = "ahj.gameIntro.hidden";

/** `true` si en este dispositivo se pidió no volver a mostrar la intro. Sin localStorage → `false`. */
export function isGameIntroHidden(): boolean {
  try {
    return localStorage.getItem(INTRO_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function setGameIntroHidden(hidden: boolean): void {
  try {
    if (hidden) localStorage.setItem(INTRO_HIDDEN_KEY, "1");
    else localStorage.removeItem(INTRO_HIDDEN_KEY);
  } catch {
    /* localStorage no disponible: inofensivo */
  }
}

const POINTS = [
  { key: "ui.intro.banda", icon: Coins, color: "text-primary" },
  { key: "ui.intro.buitres", icon: Feather, color: "text-stash" },
  { key: "ui.intro.voto", icon: Vote, color: "text-loyal" },
  { key: "ui.intro.ganar", icon: Trophy, color: "text-primary" },
] as const;

/** Pinta los `**negrita**` del copy como <strong>. */
function withBold(text: string) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: trozos fijos de un mismo texto
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

/**
 * Intro del juego en 4 puntos (S7, lobby). Neutra y sin rol: se ve antes del reparto, igual para todos.
 * El checkbox refleja la preferencia actual: al reabrirla desde el «?» se puede volver a activar.
 */
export function GameIntro({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [hidden, setHidden] = useState(isGameIntroHidden);

  useEffect(() => {
    if (open) setHidden(isGameIntroHidden());
  }, [open]);

  function close(next: boolean) {
    if (next) return;
    setGameIntroHidden(hidden);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("ui.intro.titulo")}</DialogTitle>
          <DialogDescription>{t("ui.intro.subtitulo")}</DialogDescription>
        </DialogHeader>

        <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
          {POINTS.map(({ key, icon: Icon, color }) => (
            <li key={key} className="flex gap-3">
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} aria-hidden />
              <p>{withBold(t(key))}</p>
            </li>
          ))}
        </ul>

        <p className="text-sm italic text-muted-foreground">{t("ui.intro.pie")}</p>

        <DialogFooter className="flex-col gap-3 sm:flex-col">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id="game-intro-hide"
                checked={hidden}
                onCheckedChange={(v) => setHidden(v === true)}
              />
              <Label htmlFor="game-intro-hide" className="text-sm font-normal">
                {t("ui.intro.noMostrar")}
              </Label>
            </div>
            <a
              className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
              href={slug("howToPlay")}
            >
              {t("ui.intro.guiaCompleta")}
            </a>
          </div>
          <Button autoFocus onClick={() => close(false)}>
            {t("ui.intro.btnEntendido")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
