// Envío del correo del magic link. Interfaz + dos implementaciones:
//  - consoleEmailSender: stub de dev/test → registra el enlace por consola (no envía nada).
//  - resendEmailSender: producción vía la API de Resend con `fetch` (SIN SDK → sin dependencias nuevas).
// Selección por presencia del secreto RESEND_API_KEY (Convenciones §5: secretos fuera del repo).

export interface EmailSender {
  sendMagicLink(args: { to: string; link: string }): Promise<void>;
  /**
   * Aviso de respaldo del juego ("te toca"), cuando el usuario no tiene push o todas sus suscripciones
   * fallaron. El cuerpo NUNCA lleva secretos (ver notify/index.ts · buildNotification): solo texto
   * genérico + enlace a la sala.
   */
  sendNotification(args: { to: string; title: string; body: string; url: string }): Promise<void>;
}

/** Dev/test: no envía; deja el mensaje en el log para poder verlo a mano. */
export const consoleEmailSender: EmailSender = {
  async sendMagicLink({ to, link }) {
    // No registrar tokens en producción; aquí es intencional (stub local).
    console.log(`[email:stub] magic link para ${to}: ${link}`);
  },
  async sendNotification({ to, title, body, url }) {
    console.log(`[email:stub] aviso para ${to}: ${title} — ${body} (${url})`);
  },
};

/**
 * Remitente por defecto. DEBE ser una dirección de un **dominio verificado en Resend** (DKIM/SPF);
 * se puede sobrescribir por entorno con la var `EMAIL_FROM`. El dominio de marca es `anhonestjob.com`
 * (pendiente de registrar/verificar; ver tecnico/Auth-y-Datos.md "Envío de correo").
 */
const DEFAULT_FROM_ADDRESS = "An Honest Job <login@anhonestjob.com>";

/** Producción: envía por Resend. El cuerpo real de marca lo afinará el frente de copys. */
export function resendEmailSender(
  apiKey: string,
  from: string = DEFAULT_FROM_ADDRESS,
): EmailSender {
  return {
    async sendMagicLink({ to, link }) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to,
          subject: "Tu acceso a An Honest Job",
          text: `Entra con este enlace (caduca en 24 h y es de un solo uso):\n\n${link}`,
        }),
      });
      if (!res.ok) {
        // Incluye el cuerpo de error de Resend para diagnóstico (p. ej. dominio no verificado);
        // nunca registra el enlace ni el token (no son parte del error de Resend).
        const detail = await res.text().catch(() => "");
        throw new Error(`Resend respondió ${res.status}${detail ? `: ${detail}` : ""}`);
      }
    },
    async sendNotification({ to, title, body, url }) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to,
          subject: title,
          // Cuerpo genérico, sin secretos del juego: texto + enlace a la sala.
          text: `${body}\n\nAbre la partida:\n${url}`,
        }),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`Resend respondió ${res.status}${detail ? `: ${detail}` : ""}`);
      }
    },
  };
}

/**
 * Elige el emisor según el entorno: Resend si hay clave, si no el stub de consola.
 * `from` (var `EMAIL_FROM`) permite fijar el remitente por entorno sin tocar código.
 */
export function selectEmailSender(apiKey: string | undefined, from?: string): EmailSender {
  return apiKey ? resendEmailSender(apiKey, from) : consoleEmailSender;
}
