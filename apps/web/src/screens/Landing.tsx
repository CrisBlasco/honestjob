import { Logo } from "@/components/Logo";
import { Screen } from "@/components/Screen";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { getActiveRoom } from "@/lib/activeRoom";
import { slug, t } from "@/lib/i18n";
import { useAuth } from "@/providers/AuthProvider";
import { BookOpen, KeyRound, Plus, Trophy } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

/** S0 — Landing / Entrada (diseno/Flujo §S0). */
export function Landing() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Re-entrada (MVP: una partida a la vez): si el jugador autenticado tiene una sala activa recordada, lo
  // lleva a ella. El code se limpia al terminar/salir por error, así que una sala borrada no crea bucle.
  useEffect(() => {
    const active = getActiveRoom();
    if (user && active) navigate(`/room/${active}`, { replace: true });
  }, [user, navigate]);

  return (
    <Screen className="justify-center">
      <div className="flex flex-1 flex-col justify-center gap-10">
        <Logo size={260} />

        <Reveal delay={0.35}>
          <p className="text-balance text-center text-lg text-muted-foreground">
            {t("ui.landing.promesa")}
          </p>
        </Reveal>

        {user && (
          <Reveal delay={0.45}>
            <p className="text-center font-mono text-sm text-primary">
              {t("ui.landing.saludo", { nick: user.nickname })}
            </p>
          </Reveal>
        )}

        <Reveal delay={0.5} className="flex flex-col gap-3">
          <Button size="lg" onClick={() => navigate("/signup")}>
            <Plus aria-hidden />
            {t("ui.landing.btnCrear")}
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/join")}>
            <KeyRound aria-hidden />
            {t("ui.landing.btnUnirme")}
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate(slug("ranking"))}>
            <Trophy aria-hidden />
            {t("ui.landing.btnRanking")}
          </Button>
          {/* La guía es una página estática (no ruta del SPA): enlace normal, no navigate(). */}
          <Button size="lg" variant="outline" asChild>
            <a href={slug("howToPlay")}>
              <BookOpen aria-hidden />
              {t("ui.common.comoSeJuega")}
            </a>
          </Button>

          {user ? (
            <Button variant="link" onClick={() => void logout()}>
              {t("ui.common.cerrarSesion")}
            </Button>
          ) : (
            <Button variant="link" onClick={() => navigate("/login")}>
              {t("ui.landing.yaTengoCuenta")}
            </Button>
          )}
        </Reveal>
      </div>
    </Screen>
  );
}
