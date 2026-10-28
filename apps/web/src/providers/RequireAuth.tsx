import { Screen } from "@/components/Screen";
import { t } from "@/lib/i18n";
import { useAuth } from "@/providers/AuthProvider";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";

/** Guard de rutas de sala: exigen sesion. Sin sesion -> login, ARRASTRANDO el codigo de sala de la
 *  URL (?code=) para que al verificar el usuario se una y entre directo a esa sala (Verify S4). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { code } = useParams();

  if (loading) {
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden />
          <p>{t("ui.common.cargando")}</p>
        </div>
      </Screen>
    );
  }

  if (!user) {
    const to = code ? `/login?code=${encodeURIComponent(code)}` : "/login";
    return <Navigate to={to} replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
