import { Logo } from "@/components/Logo";
import { Screen } from "@/components/Screen";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { useNavigate, useParams } from "react-router-dom";

/**
 * Pantalla puente post-start. Fin del vertical slice: el backend ya paso a roleAssignment/night:reveal.
 * El reveal de rol (S8) y el aviso real (Web Push/email) quedan fuera de este slice.
 */
export function GameStarted() {
  const navigate = useNavigate();
  const { code } = useParams();

  return (
    <Screen className="justify-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <Logo />

        <Reveal delay={0.4} className="flex flex-col items-center gap-3">
          <span className="h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent" />
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-gold">
            {t("ui.started.titulo")}
          </h2>
          <p className="text-balance text-muted-foreground">{t("ui.started.cuerpo")}</p>
          {code && (
            <p className="tabular text-sm tracking-[0.25em] text-muted-foreground">{code}</p>
          )}
        </Reveal>

        <Reveal delay={0.6}>
          <Button variant="outline" onClick={() => navigate("/")}>
            {t("ui.started.btnVolver")}
          </Button>
        </Reveal>
      </div>
    </Screen>
  );
}
