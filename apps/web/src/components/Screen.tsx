import { Backdrop } from "@/components/Backdrop";
import { PageTransition } from "@/components/motion";
import { slug, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { ReactNode } from "react";

/** Contenedor movil-first: columna centrada, ancho comodo, padding seguro, atmosfera noir. */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <Backdrop />
      <PageTransition className="flex flex-1 flex-col">
        <main
          className={cn("mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 py-8", className)}
        >
          {children}
        </main>
      </PageTransition>
      <ScreenFooter />
    </div>
  );
}

function ScreenFooter() {
  // El enlace a "Mi cuenta" solo aparece con sesion iniciada (la ruta esta protegida).
  // useAuth puede no estar disponible en pantallas sueltas de test; si no hay provider, lo omitimos.
  const user = useOptionalAuthUser();
  return (
    <footer className="mx-auto w-full max-w-md px-6 pb-8 pt-4">
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <a className="hover:text-foreground" href={slug("howToPlay")}>
          {t("ui.common.comoSeJuega")}
        </a>
        <span aria-hidden>·</span>
        <a className="hover:text-foreground" href={slug("terms")}>
          {t("ui.common.terminos")}
        </a>
        <span aria-hidden>·</span>
        <a className="hover:text-foreground" href={slug("privacy")}>
          {t("ui.common.privacidad")}
        </a>
        {user && (
          <>
            <span aria-hidden>·</span>
            <a className="hover:text-foreground" href={slug("account")}>
              {t("ui.common.cuenta")}
            </a>
          </>
        )}
      </nav>
    </footer>
  );
}

/** Lee el usuario del AuthProvider si existe; `null` fuera de el (no revienta en pantallas sin provider). */
function useOptionalAuthUser() {
  try {
    return useAuth().user;
  } catch {
    return null;
  }
}
