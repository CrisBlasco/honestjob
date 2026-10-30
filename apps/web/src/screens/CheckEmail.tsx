import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, api, devVerifyHref } from "@/lib/api";
import { t } from "@/lib/i18n";
import { Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const RESEND_COOLDOWN_S = 60;

interface CheckEmailState {
  email?: string;
  devLink?: string | null;
}

/** Enmascara el email para la UI (c***@gmail.com). El backend lo compone en prod; aqui local. */
function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const head = local.slice(0, 1);
  return `${head}***@${domain}`;
}

/** S3 — "Revisa tu correo" (magic link enviado). */
export function CheckEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as CheckEmailState;
  const email = state.email ?? "";

  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);
  const [devLink, setDevLink] = useState<string | null>(state.devLink ?? null);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function resend() {
    if (cooldown > 0 || !email) return;
    setResending(true);
    setError(null);
    try {
      const res = await api.requestLink({ email });
      if (res.devLink) setDevLink(res.devLink);
      setCooldown(RESEND_COOLDOWN_S);
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen className="justify-center">
      <Card>
        <CardHeader className="items-center text-center">
          <div className="mb-2 grid h-14 w-14 place-items-center rounded-full bg-muted">
            <Mail className="h-6 w-6 text-primary" aria-hidden />
          </div>
          <CardTitle>{t("ui.onboarding.btnAbrirCorreo")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-center text-muted-foreground">
            {t("ui.onboarding.correoEnviado", {
              email: email ? maskEmail(email) : "—",
            })}
          </p>

          {devLink && (
            <a
              className="rounded-md border border-primary/40 bg-muted/40 p-3 text-center text-sm text-primary underline underline-offset-4"
              href={devVerifyHref(devLink)}
            >
              {t("ui.onboarding.enlaceDev")}
            </a>
          )}

          <Button variant="outline" onClick={resend} disabled={cooldown > 0 || resending || !email}>
            {cooldown > 0
              ? t("ui.onboarding.reenviarEn", { n: cooldown })
              : t("ui.onboarding.reenviarEnlace")}
          </Button>

          {error && (
            <p role="alert" className="text-center text-sm text-destructive">
              {error}
            </p>
          )}

          <Button variant="link" onClick={() => navigate(-1)}>
            {t("ui.onboarding.cambiarCorreo")}
          </Button>
        </CardContent>
      </Card>
    </Screen>
  );
}
