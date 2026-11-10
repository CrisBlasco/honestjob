import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCreateRoom, useEnvConfig } from "@/hooks/useRoom";
import { ApiError, api, devVerifyHref } from "@/lib/api";
import { LOOKOUT_MIN_PLAYERS } from "@/lib/constants";
import { formatPhaseDuration, t } from "@/lib/i18n";
import { type PendingRoom, savePendingRoom } from "@/lib/pendingRoom";
import { RECON_MINIGAME_OPTIONS, reconMinigameLabel } from "@/lib/reconMinigame";
import { generateRoomCode } from "@/lib/roomCode";
import { useAuth } from "@/providers/AuthProvider";
import {
  DEV_PHASE_DURATION_PRESET,
  PHASE_DURATION_PRESETS,
  type ReconMinigame,
  requestLinkInput,
} from "@repo/contract";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

type Mode = "create" | "join" | "login";

/**
 * S2 Alta/Identidad (host e invitado) + variante login (solo email).
 * - mode "create": host configura (duracion + Vigia) y se da de alta; la sala se crea al verificar.
 * - mode "join": invitado se da de alta para una sala existente (roomCode en query).
 * - mode "login": cuenta existente, solo email.
 */
export function Signup({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const createRoom = useCreateRoom();
  const [searchParams] = useSearchParams();
  const roomCodeFromQuery = searchParams.get("code")?.toUpperCase() || undefined;

  // Si ya hay sesión y se va a CREAR, no re-pedimos identidad: creamos la sala directa.
  const authedCreate = mode === "create" && Boolean(user);

  const [email, setEmail] = useState("");
  const [phaseDurationMinutes, setPhaseDurationMinutes] = useState<number>(10);
  // DEV-01: en dev (local o staging, señal del servidor `/auth/config` o build de Vite) ofrecemos una
  // ventana de 2 min para probar las fases rápido. NUNCA en producción (el server también lo rechaza).
  const envConfig = useEnvConfig();
  const isDevEnv = import.meta.env.DEV || envConfig.data?.dev === true;
  const durationPresets: number[] = isDevEnv
    ? [DEV_PHASE_DURATION_PRESET, ...PHASE_DURATION_PRESETS]
    : [...PHASE_DURATION_PRESETS];
  const [lookoutEnabled, setLookoutEnabled] = useState(false);
  const [reconMinigame, setReconMinigame] = useState<ReconMinigame>("mixed");
  // Al unirse, pedimos el nick del anfitrión (vista pública por código) para titular la pantalla.
  const [hostNickname, setHostNickname] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);

  const isLogin = mode === "login";
  const isCreate = mode === "create";

  // Unirse: trae el nick del anfitrión por código (título «Únete a la banda de {nick}»). Si el código
  // aún no existe o falla la red, se queda el título genérico.
  useEffect(() => {
    if (mode !== "join" || !roomCodeFromQuery) return;
    let active = true;
    api
      .roomPreview(roomCodeFromQuery)
      .then((preview) => {
        if (active) setHostNickname(preview.hostNickname);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, roomCodeFromQuery]);

  const title = isLogin
    ? t("ui.onboarding.tituloEntrar")
    : isCreate
      ? t("ui.onboarding.tituloCrear")
      : hostNickname
        ? t("ui.onboarding.tituloUnirBanda", { nick: hostNickname })
        : t("ui.onboarding.tituloUnir");

  async function handleCreateAuthed() {
    setError(null);
    setSubmitting(true);
    try {
      const code = await createRoom.mutateAsync({
        phaseDurationMinutes,
        lookoutEnabled,
        reconMinigame,
      });
      navigate(`/room/${code}`);
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Usuario ya autenticado creando sala: sin identidad, creación directa.
    if (authedCreate) {
      await handleCreateAuthed();
      return;
    }

    // Email primero (crear/unirse/login): un solo paso. El nick + términos solo se piden si la cuenta es
    // NUEVA, al volver por el enlace (ProfileSetup) — así no se repiten a quien ya tiene cuenta.
    let roomCode = roomCodeFromQuery;
    if (isCreate) {
      // Pre-generamos el código del host; la sala se crea al volver verificado (S4).
      const code = generateRoomCode();
      roomCode = code;
      const pending: PendingRoom = { code, phaseDurationMinutes, lookoutEnabled, reconMinigame };
      savePendingRoom(pending);
    }

    const parsed = requestLinkInput.safeParse({ email, roomCode });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("ui.error.entradaInvalida"));
      return;
    }
    await send(() => api.requestLink(parsed.data));
  }

  async function send(fn: () => Promise<{ ok: true; devLink?: string }>) {
    setSubmitting(true);
    try {
      const res = await fn();
      if (res.devLink) {
        // Dev (sin Resend): mostramos el enlace para continuar sin correo real.
        setDevLink(res.devLink);
      }
      navigate("/check-email", {
        state: { email, devLink: res.devLink ?? null },
      });
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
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
          <CardTitle>{title}</CardTitle>
          {!authedCreate && <CardDescription>{t("ui.onboarding.notaCorreo")}</CardDescription>}
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            {isCreate && (
              <fieldset className="flex flex-col gap-4 rounded-md border border-border p-4">
                <legend className="px-1 font-display text-sm uppercase tracking-wide text-muted-foreground">
                  {t("ui.onboarding.legendConfig")}
                </legend>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="phaseDuration">{t("ui.onboarding.campoDuracionFase")}</Label>
                  <Select
                    value={String(phaseDurationMinutes)}
                    onValueChange={(v) => setPhaseDurationMinutes(Number(v))}
                  >
                    <SelectTrigger id="phaseDuration" aria-describedby="phaseDurationHelp">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {durationPresets.map((m) => (
                        <SelectItem key={m} value={String(m)}>
                          {formatPhaseDuration(m)}
                          {m === DEV_PHASE_DURATION_PRESET ? " · dev" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p id="phaseDurationHelp" className="text-xs leading-snug text-muted-foreground">
                    {t("ui.onboarding.ayudaDuracionFase")}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="reconMinigame">{t("ui.onboarding.campoRecon")}</Label>
                  <Select
                    value={reconMinigame}
                    onValueChange={(v) => setReconMinigame(v as ReconMinigame)}
                  >
                    <SelectTrigger id="reconMinigame" aria-describedby="reconMinigameHelp">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RECON_MINIGAME_OPTIONS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {reconMinigameLabel(m)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p id="reconMinigameHelp" className="text-xs leading-snug text-muted-foreground">
                    {t("ui.onboarding.ayudaRecon")}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <Label htmlFor="lookout">{t("ui.onboarding.campoVigia")}</Label>
                    <span className="text-xs text-muted-foreground">
                      {t("ui.onboarding.vigiaNoDisponible")} ({LOOKOUT_MIN_PLAYERS}+)
                    </span>
                  </div>
                  <Switch
                    id="lookout"
                    checked={lookoutEnabled}
                    onCheckedChange={setLookoutEnabled}
                    aria-label={t("ui.onboarding.campoVigia")}
                  />
                </div>
              </fieldset>
            )}

            {!authedCreate && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">{t("ui.onboarding.campoEmail")}</Label>
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={submitting}>
              {authedCreate ? t("ui.landing.btnCrear") : t("ui.onboarding.btnEntrar")}
            </Button>

            {devLink && (
              <a
                className="text-center text-sm text-primary underline underline-offset-4"
                href={devVerifyHref(devLink)}
              >
                {t("ui.onboarding.enlaceDev")}
              </a>
            )}
          </form>
        </CardContent>
      </Card>
    </Screen>
  );
}
