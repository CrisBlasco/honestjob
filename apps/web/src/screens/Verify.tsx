import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, api } from "@/lib/api";
import { copy, t } from "@/lib/i18n";
import { routeAfterAuth } from "@/lib/postAuth";
import { useAuth } from "@/providers/AuthProvider";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ProfileSetup } from "./ProfileSetup";

/**
 * S4 — Verificacion del magic link. Lee ?token, verifica (set-cookie hsid), fija sesion y encamina:
 * - host con sala pendiente -> crea la sala con su config -> /room/:code
 * - invitado con roomCode    -> join -> /room/:code
 * - si no                    -> landing
 */
export function Verify() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  // Cuenta NUEVA: el servidor pide completar el perfil (nick + términos) con el mismo token del enlace.
  const [profile, setProfile] = useState<{ token: string; roomCode?: string } | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const token = searchParams.get("token");
    if (!token) {
      setError(copy("error-enlace-caducado", undefined, 0));
      return;
    }

    (async () => {
      try {
        const verified = await api.verify(token);
        if (verified.needsProfile) {
          setProfile({ token, roomCode: verified.roomCode });
          return;
        }
        setUser({ userId: verified.userId as string, nickname: verified.nickname as string });
        await routeAfterAuth(navigate, verified.roomCode);
      } catch (err) {
        setError(
          err instanceof ApiError && err.status !== 0
            ? err.message
            : copy("error-enlace-caducado", undefined, 0),
        );
      }
    })();
  }, [searchParams, navigate, setUser]);

  // Cuenta nueva → pantalla de perfil (nick + términos), con el token del enlace.
  if (profile) {
    return <ProfileSetup token={profile.token} roomCode={profile.roomCode} />;
  }

  if (error) {
    return (
      <Screen className="justify-center">
        <Card>
          <CardHeader>
            <CardTitle>{t("ui.common.btnCerrar")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p role="alert" className="text-destructive">
              {error}
            </p>
            <Button onClick={() => navigate("/login", { replace: true })}>
              {t("ui.onboarding.btnEnviarNuevo")}
            </Button>
          </CardContent>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen className="justify-center">
      <div className="flex flex-col items-center gap-4 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p>{t("ui.onboarding.verificando")}</p>
      </div>
    </Screen>
  );
}
