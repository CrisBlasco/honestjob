import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, api } from "@/lib/api";
import { copy, t } from "@/lib/i18n";
import { clearPendingRoom, loadPendingRoom } from "@/lib/pendingRoom";
import { useAuth } from "@/providers/AuthProvider";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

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
        setUser({ userId: verified.userId, nickname: verified.nickname });

        const pending = loadPendingRoom();
        if (pending) {
          clearPendingRoom();
          await api.createRoom(pending.code, {
            phaseDurationMinutes: pending.phaseDurationMinutes,
            lookoutEnabled: pending.lookoutEnabled,
          });
          navigate(`/room/${pending.code}`, { replace: true });
          return;
        }

        if (verified.roomCode) {
          const code = verified.roomCode.toUpperCase();
          try {
            await api.joinRoom(code);
          } catch {
            // Si no se pudo unir (llena/empezada), igualmente mostramos la sala (view) o lo deriva la ruta.
          }
          navigate(`/room/${code}`, { replace: true });
          return;
        }

        navigate("/", { replace: true });
      } catch (err) {
        setError(
          err instanceof ApiError && err.status !== 0
            ? err.message
            : copy("error-enlace-caducado", undefined, 0),
        );
      }
    })();
  }, [searchParams, navigate, setUser]);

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
