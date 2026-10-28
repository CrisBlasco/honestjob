import { Logo } from "@/components/Logo";
import { Screen } from "@/components/Screen";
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
        <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-primary">
          {t("ui.started.titulo")}
        </h2>
        <p className="text-muted-foreground">{t("ui.started.cuerpo")}</p>
        {code && <p className="font-mono text-sm text-muted-foreground">{code}</p>}
        <Button variant="outline" onClick={() => navigate("/")}>
          {t("ui.started.btnVolver")}
        </Button>
      </div>
    </Screen>
  );
}
