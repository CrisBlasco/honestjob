import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/api";
import { t } from "@/lib/i18n";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/roomCode";
import { useAuth } from "@/providers/AuthProvider";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

/** Traduce el error seco del Worker al copy de UI (diseno/i18n §13.3). */
function joinErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 404) return t("ui.join.errorCodigoNoExiste");
    if (err.status === 409) return t("ui.join.errorYaEmpezo");
    if (err.status === 0) return t("ui.error.red");
    return err.message;
  }
  return t("ui.error.red");
}

/** S5 — Unirse por codigo (invitado). Dos entradas: /join (manual) y /join/:code (precargado). */
export function JoinRoom() {
  const navigate = useNavigate();
  const { code: codeParam } = useParams();
  const { user } = useAuth();

  const [code, setCode] = useState(codeParam ? normalizeRoomCode(codeParam) : "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const valid = isValidRoomCode(code);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!valid) return;

    // Unirse exige sesion; si no hay, el invitado se da de alta y vuelve con roomCode (S4 -> join).
    if (!user) {
      navigate(`/signup/join?code=${code}`);
      return;
    }

    setSubmitting(true);
    try {
      await api.joinRoom(code);
      navigate(`/room/${code}`);
    } catch (err) {
      setError(joinErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate("/")}>
        {t("ui.common.btnVolver")}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{t("ui.join.titulo")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-2">
              <Label htmlFor="roomCode">{t("ui.join.campoCodigo")}</Label>
              <Input
                id="roomCode"
                type="text"
                inputMode="text"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                maxLength={8}
                className="text-center font-mono text-2xl tracking-[0.3em]"
                value={code}
                onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
                aria-invalid={code.length > 0 && !valid}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={!valid || submitting}>
              {t("ui.join.btnEntrar")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Screen>
  );
}
