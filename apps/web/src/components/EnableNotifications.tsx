// Tarjeta/banner discreto para activar Web Push, en voz del Perista. NO intrusivo y role-agnostic
// (no filtra nada: solo invita a encender avisos). Se OCULTA por completo si el push no esta disponible
// o si el jugador ya esta suscrito. Ver diseno/i18n-Strings.md §10 y §13.15.

import { Button } from "@/components/ui/button";
import { copy, t } from "@/lib/i18n";
import {
  getPushPermissionState,
  getVapidPublicKey,
  pushSupported,
  subscribeToPush,
} from "@/lib/push";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Bell, Loader2 } from "lucide-react";
import { useState } from "react";

type ActivateState = "idle" | "activating" | "done" | "denied" | "error";

/** Disponibilidad del push: soportado + clave VAPID del server + si ya hay suscripcion. */
async function loadPushAvailability() {
  if (!pushSupported()) {
    return { canOffer: false, subscribed: false };
  }
  const [publicKey, permission] = await Promise.all([
    getVapidPublicKey(),
    getPushPermissionState(),
  ]);
  // Solo ofrecemos si hay clave (push configurado) y el jugador aun no esta suscrito.
  const canOffer = publicKey != null && !permission.subscribed;
  return { canOffer, subscribed: permission.subscribed };
}

export function EnableNotifications({ className }: { className?: string }) {
  const { data } = useQuery({
    queryKey: ["push", "availability"],
    queryFn: loadPushAvailability,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const [state, setState] = useState<ActivateState>("idle");

  // Mientras resolvemos, o si no se puede ofrecer / ya esta suscrito -> no pintamos nada.
  if (!data || !data.canOffer || state === "done") return null;

  async function handleActivate() {
    setState("activating");
    try {
      const ok = await subscribeToPush();
      if (ok) {
        setState("done");
      } else {
        // Sin "ok": la causa mas util de comunicar es el permiso denegado.
        setState(Notification.permission === "denied" ? "denied" : "error");
      }
    } catch {
      setState("error");
    }
  }

  const prompt = copy("push-activar", undefined, 0);

  return (
    <section
      aria-label={t("ui.perfil.activarPush")}
      className={cn(
        "flex flex-col gap-3 rounded-md border border-primary/30 bg-card/70 px-4 py-3",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Bell className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">{prompt}</p>
      </div>

      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={state === "activating"}
        onClick={handleActivate}
        className="self-start"
      >
        {state === "activating" ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <Bell aria-hidden />
        )}
        {state === "activating" ? t("ui.push.activando") : t("ui.push.btnActivar")}
      </Button>

      {state === "denied" && (
        <p role="alert" className="text-xs text-destructive">
          {t("ui.push.denegado")}
        </p>
      )}
      {state === "error" && (
        <p role="alert" className="text-xs text-destructive">
          {t("ui.push.error")}
        </p>
      )}
    </section>
  );
}
