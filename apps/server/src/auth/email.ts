// Envío del correo del magic link. Interfaz + dos implementaciones:
//  - consoleEmailSender: stub de dev/test → registra el enlace por consola (no envía nada).
//  - resendEmailSender: producción vía la API de Resend con `fetch` (SIN SDK → sin dependencias nuevas).
// Selección por presencia del secreto RESEND_API_KEY (Convenciones §5: secretos fuera del repo).

export interface EmailSender {
  sendMagicLink(args: { to: string; link: string }): Promise<void>;
}

/** Dev/test: no envía; deja el enlace en el log para poder abrirlo a mano. */
export const consoleEmailSender: EmailSender = {
  async sendMagicLink({ to, link }) {
    // No registrar tokens en producción; aquí es intencional (stub local).
    console.log(`[email:stub] magic link para ${to}: ${link}`);
  },
};

const FROM_ADDRESS = "Honor entre Ladrones <login@theinsidejob.io>";

/** Producción: envía por Resend. El cuerpo real de marca lo afinará el frente de copys. */
export function resendEmailSender(apiKey: string): EmailSender {
  return {
    async sendMagicLink({ to, link }) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM_ADDRESS,
          to,
          subject: "Tu acceso a Honor entre Ladrones",
          text: `Entra con este enlace (caduca en 24 h y es de un solo uso):\n\n${link}`,
        }),
      });
      if (!res.ok) throw new Error(`Resend respondió ${res.status}`);
    },
  };
}

/** Elige el emisor según el entorno: Resend si hay clave, si no el stub de consola. */
export function selectEmailSender(apiKey: string | undefined): EmailSender {
  return apiKey ? resendEmailSender(apiKey) : consoleEmailSender;
}
