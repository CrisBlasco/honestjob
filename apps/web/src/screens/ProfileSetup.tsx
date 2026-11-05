import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/api";
import { slug, t } from "@/lib/i18n";
import { routeAfterAuth } from "@/lib/postAuth";
import { useAuth } from "@/providers/AuthProvider";
import { completeProfileInput } from "@repo/contract";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * S4b — Completar el perfil (solo cuentas NUEVAS, tras verificar el email). Pide nick + aceptación de
 * términos (la edad mínima 14+ va implícita en los términos). Al enviar, crea la cuenta y entra a la sala.
 * Lo renderiza `Verify` cuando `verify` devuelve `needsProfile`; recibe el `token` del enlace.
 */
export function ProfileSetup({ token, roomCode }: { token: string; roomCode?: string }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [nickname, setNickname] = useState("");
  const [consentTerms, setConsentTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = completeProfileInput.safeParse({ nickname, consentTerms: consentTerms as true });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("ui.error.entradaInvalida"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.completeProfile(token, parsed.data);
      setUser({ userId: res.userId as string, nickname: res.nickname as string });
      await routeAfterAuth(navigate, res.roomCode ?? roomCode);
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Card>
        <CardHeader>
          <CardTitle>{t("ui.onboarding.tituloPerfil")}</CardTitle>
          <CardDescription>{t("ui.onboarding.notaPerfil")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-2">
              <Label htmlFor="nickname">{t("ui.onboarding.campoNick")}</Label>
              <Input
                id="nickname"
                type="text"
                autoComplete="nickname"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="consentTerms"
                checked={consentTerms}
                onCheckedChange={(v) => setConsentTerms(v === true)}
              />
              <Label htmlFor="consentTerms" className="leading-snug">
                {t("ui.onboarding.aceptoPre")}
                <a
                  href={slug("terms")}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline underline-offset-2 hover:text-primary/80"
                >
                  {t("ui.onboarding.enlaceTerminos")}
                </a>
                {t("ui.onboarding.aceptoMid")}
                <a
                  href={slug("privacy")}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline underline-offset-2 hover:text-primary/80"
                >
                  {t("ui.onboarding.enlacePrivacidad")}
                </a>
              </Label>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={submitting}>
              {t("ui.onboarding.btnEntrarCuenta")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Screen>
  );
}
