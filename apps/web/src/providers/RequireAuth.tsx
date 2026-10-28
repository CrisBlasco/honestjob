import { Screen } from "@/components/Screen";
import { t } from "@/lib/i18n";
import { useAuth } from "@/providers/AuthProvider";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

/** Guard de rutas de sala: exigen sesion. Sin sesion -> login (recordando a donde se iba). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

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
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
