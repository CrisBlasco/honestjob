import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { slug, t } from "@/lib/i18n";
import { useAuth } from "@/providers/AuthProvider";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Pantalla de Cuenta: datos de la sesion + ejercicio del derecho de supresion (RGPD art. 17).
 * El borrado real lo hace el backend en cascada; aqui confirmamos con un dialogo y, al borrar,
 * cerramos sesion y volvemos a la landing.
 */
export function Account() {
  const navigate = useNavigate();
  const { user, deleteAccount } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      await deleteAccount();
      navigate("/", { replace: true });
    } catch {
      setError(t("ui.account.errorBorrar"));
      setDeleting(false);
    }
  }

  return (
    <Screen>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate("/")}>
        {t("ui.common.btnVolver")}
      </Button>

      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
          {t("ui.account.titulo")}
        </h1>
        {user && (
          <p className="text-sm text-muted-foreground">
            {t("ui.account.sesionComo")} <span className="text-foreground">{user.nickname}</span>
          </p>
        )}
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("ui.account.seccionDatos")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("ui.account.derechos")}
          </p>
          <a
            href={slug("privacy")}
            className="text-sm text-primary underline underline-offset-2 hover:text-primary/80"
          >
            {t("ui.common.privacidad")}
          </a>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-base text-destructive">
            {t("ui.account.seccionBorrar")}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("ui.account.borrarAviso")}
          </p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" className="self-start">
                {t("ui.account.btnBorrar")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("ui.account.dialogoTitulo")}</DialogTitle>
                <DialogDescription>{t("ui.account.dialogoCuerpo")}</DialogDescription>
              </DialogHeader>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" disabled={deleting}>
                    {t("ui.account.dialogoCancelar")}
                  </Button>
                </DialogClose>
                <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
                  {deleting && <Loader2 className="animate-spin" aria-hidden />}
                  {deleting ? t("ui.account.borrando") : t("ui.account.dialogoConfirmar")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </Screen>
  );
}
