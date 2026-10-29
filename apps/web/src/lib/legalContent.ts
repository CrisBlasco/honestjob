// Contenido de las paginas legales (Politica de Privacidad + Terminos de Uso), bilingue ES/EN.
// Contenido como DATOS (Convenciones-Desarrollo §4), nunca hardcodeado en el JSX de la pantalla.
//
// AVISO (importante): este texto es una PLANTILLA especifica del proyecto, redactada para RGPD/LOPDGDD
// (Espana). NO es asesoramiento juridico: antes de produccion debe revisarlo un profesional y rellenarse
// los PLACEHOLDERS entre [[corchetes]] (responsable del tratamiento + contacto). Ver tecnico/Privacidad-y-Datos.md.

import type { Locale } from "@/lib/i18n";

// --- Placeholders que la DUEÑA debe rellenar antes de produccion ---
// Datos legales reales del responsable del tratamiento. Mientras sean placeholders, las paginas los
// muestran visiblemente entre corchetes para que sea evidente que falta completarlos.
export const LEGAL_PLACEHOLDERS = {
  /** Nombre/razon social del responsable del tratamiento (persona fisica o entidad). */
  controllerName: "Cristina Blasco",
  /** Correo de contacto de privacidad (p. ej. privacidad@honestjob.app). */
  privacyEmail: "privacidad@honestjob.app",
  /**
   * Fecha de ultima actualizacion de los documentos legales (ISO YYYY-MM-DD).
   * REGLA DEL PROYECTO: al modificar el contenido de privacidad o terminos en este archivo, actualizar esta
   * fecha a la del cambio. El hook `bump-legal-lastupdated` (.claude/settings.json) lo hace automaticamente;
   * ver tecnico/Convenciones-Desarrollo.md.
   */
  lastUpdated: "2026-10-29",
} as const;

export interface LegalSection {
  heading: string;
  /** Parrafos del cuerpo (texto plano; sin HTML). */
  body: string[];
  /** Lista de puntos opcional (p. ej. inventario de datos, derechos). */
  bullets?: string[];
}

export interface LegalDoc {
  title: string;
  /** Aviso de plantilla a revisar por un profesional (banner visible). */
  draftNotice: string;
  /** Linea de "ultima actualizacion" ya compuesta. */
  lastUpdatedLabel: string;
  sections: LegalSection[];
}

const DRAFT_NOTICE: Record<Locale, string> = {
  es: "Plantilla a revisar por un profesional antes de su publicación. Los textos entre [[corchetes]] son datos pendientes de completar.",
  en: "Template to be reviewed by a professional before publication. Text in [[brackets]] is placeholder data pending completion.",
};

const LAST_UPDATED: Record<Locale, string> = {
  es: `Última actualización: ${LEGAL_PLACEHOLDERS.lastUpdated}`,
  en: `Last updated: ${LEGAL_PLACEHOLDERS.lastUpdated}`,
};

// ---------------------------------------------------------------------------
// POLITICA DE PRIVACIDAD
// ---------------------------------------------------------------------------

const privacyEs: LegalDoc = {
  title: "Política de Privacidad",
  draftNotice: DRAFT_NOTICE.es,
  lastUpdatedLabel: LAST_UPDATED.es,
  sections: [
    {
      heading: "1. Responsable del tratamiento",
      body: [
        `El responsable del tratamiento de tus datos es ${LEGAL_PLACEHOLDERS.controllerName}.`,
        `Para cualquier cuestión sobre privacidad o para ejercer tus derechos, puedes escribir a ${LEGAL_PLACEHOLDERS.privacyEmail}.`,
      ],
    },
    {
      heading: "2. Qué datos tratamos y con qué finalidad",
      body: [
        "An Honest Job es un juego de deducción social, gratuito y asíncrono. Tratamos los datos mínimos necesarios para que puedas jugar y para avisarte cuando sea tu turno. Nunca pedimos datos de pago: el juego funciona solo con puntos, sin dinero real.",
      ],
      bullets: [
        "Correo electrónico (privado): se usa para el acceso sin contraseña (enlace mágico de un solo uso) y como respaldo para avisarte cuando te toque jugar si no has activado los avisos push. No se muestra a otras personas.",
        "Nickname (público): es tu nombre visible dentro de la partida para el resto de jugadores.",
        "Estado de verificación del correo (emailVerified) y fecha de alta (createdAt).",
        "Consentimiento: la fecha en que aceptaste los términos y la privacidad (consentedTermsAt).",
        "Preferencias de notificación y suscripciones de Web Push (el endpoint del navegador y sus claves públicas) para enviarte avisos del juego al dispositivo. Los avisos nunca contienen secretos de la partida (roles, botín, etc.).",
        "Tokens de sesión y de enlace mágico: se guardan siempre cifrados mediante hash, nunca en claro.",
        "Índice de salas (código de sala, anfitrión, estado) y estado de juego efímero mientras la partida está en curso.",
      ],
    },
    {
      heading: "3. Base legal",
      body: ["Tratamos tus datos sobre las siguientes bases legales del RGPD:"],
      bullets: [
        "Ejecución del servicio (art. 6.1.b RGPD): el correo y el nickname son imprescindibles para crear tu cuenta, dejarte acceder y desarrollar la partida.",
        "Consentimiento (art. 6.1.a RGPD): los avisos por correo electrónico y las notificaciones Web Push solo se activan si tú lo autorizas; puedes retirarlo en cualquier momento.",
        "Interés legítimo (art. 6.1.f RGPD): mantenimiento de la seguridad del servicio y de los registros técnicos mínimos para su funcionamiento.",
      ],
    },
    {
      heading: "4. Encargados del tratamiento y residencia de datos",
      body: [
        "Para prestar el servicio recurrimos a proveedores que actúan como encargados del tratamiento, con los que se firma el correspondiente contrato de encargo (DPA):",
      ],
      bullets: [
        "Cloudflare, Inc.: alojamiento del juego (Pages), backend (Workers y Durable Objects) y base de datos (D1). Objetivo de configuración: residencia de los datos de la base de datos (D1) en la Unión Europea.",
        "Resend: envío de los correos electrónicos (enlace de acceso y avisos opcionales).",
        "Si algún tratamiento implicara una transferencia internacional de datos fuera del Espacio Económico Europeo, se ampararía en las garantías adecuadas previstas por el RGPD (p. ej. Cláusulas Contractuales Tipo, SCC).",
      ],
    },
    {
      heading: "5. Conservación y retención",
      body: ["Conservamos cada dato solo el tiempo necesario:"],
      bullets: [
        "Enlace mágico de acceso: válido 24 horas y de un solo uso.",
        "Sesión: aproximadamente 2 semanas.",
        "Datos de cuenta (correo, nickname, consentimiento): hasta que borres tu cuenta.",
        "Estado de la partida: es efímero y vive en el Durable Object de la sala; se purga al terminar o expirar la sala.",
        "Historial del chat en vivo: recortado a los últimos ~50 mensajes por canal.",
      ],
    },
    {
      heading: "6. Tus derechos",
      body: [
        "Tienes derecho a acceder a tus datos, rectificarlos, suprimirlos, oponerte a su tratamiento, solicitar su limitación y a la portabilidad.",
        `Puedes ejercer el borrado de tu cuenta directamente dentro de la aplicación, en la sección «Mi cuenta». Para el resto de derechos, escríbenos a ${LEGAL_PLACEHOLDERS.privacyEmail}. También puedes reclamar ante la Agencia Española de Protección de Datos (AEPD).`,
      ],
    },
    {
      heading: "7. Edad mínima (menores)",
      body: [
        "Conforme a la LOPDGDD (art. 7), la edad mínima para usar An Honest Job y consentir el tratamiento de tus datos es de 14 años. Al aceptar los Términos de Uso durante el alta confirmas que cumples esta edad. Si tienes menos de 14 años, no debes crear una cuenta.",
      ],
    },
    {
      heading: "8. Publicidad y cookies",
      body: [
        "En la versión actual (MVP) no mostramos publicidad ni usamos cookies de seguimiento con fines publicitarios. Solo utilizamos una cookie técnica de sesión imprescindible para mantenerte identificado.",
        "Si en el futuro incorporamos publicidad personalizada, lo haremos solicitando previamente tu consentimiento mediante una plataforma de gestión del consentimiento (CMP), de forma separada a este aviso.",
      ],
    },
    {
      heading: "9. Cambios en esta política",
      body: [
        "Podemos actualizar esta política para reflejar cambios en el servicio o en la normativa. Publicaremos la versión vigente en esta misma página.",
      ],
    },
  ],
};

const privacyEn: LegalDoc = {
  title: "Privacy Policy",
  draftNotice: DRAFT_NOTICE.en,
  lastUpdatedLabel: LAST_UPDATED.en,
  sections: [
    {
      heading: "1. Data controller",
      body: [
        `The controller of your data is ${LEGAL_PLACEHOLDERS.controllerName}.`,
        `For any privacy question or to exercise your rights, you can write to ${LEGAL_PLACEHOLDERS.privacyEmail}.`,
      ],
    },
    {
      heading: "2. What data we process and why",
      body: [
        "An Honest Job is a free, asynchronous social-deduction game. We process the minimum data needed for you to play and to notify you when it's your turn. We never ask for payment data: the game runs on points only, with no real money.",
      ],
      bullets: [
        "Email address (private): used for passwordless sign-in (a single-use magic link) and as a fallback to email you when it's your turn if you haven't enabled push alerts. It is never shown to other people.",
        "Nickname (public): your visible name inside a game, shown to other players.",
        "Email verification status (emailVerified) and sign-up date (createdAt).",
        "Consent: the date you accepted the terms and privacy policy (consentedTermsAt).",
        "Notification preferences and Web Push subscriptions (your browser endpoint and its public keys) to send you in-game alerts. Alerts never contain game secrets (roles, loot, etc.).",
        "Session and magic-link tokens: always stored hashed, never in plain text.",
        "Room index (room code, host, status) and ephemeral game state while a match is in progress.",
      ],
    },
    {
      heading: "3. Legal basis",
      body: ["We process your data on the following GDPR legal bases:"],
      bullets: [
        "Performance of the service (Art. 6(1)(b) GDPR): email and nickname are essential to create your account, let you sign in and run the game.",
        "Consent (Art. 6(1)(a) GDPR): email alerts and Web Push notifications are only enabled if you opt in; you can withdraw consent at any time.",
        "Legitimate interest (Art. 6(1)(f) GDPR): keeping the service secure and the minimal technical records needed for it to work.",
      ],
    },
    {
      heading: "4. Data processors and data residency",
      body: [
        "To run the service we rely on providers acting as data processors, each under an appropriate Data Processing Agreement (DPA):",
      ],
      bullets: [
        "Cloudflare, Inc.: game hosting (Pages), backend (Workers and Durable Objects) and database (D1). Configuration goal: database (D1) data residency in the European Union.",
        "Resend: delivery of emails (sign-in link and optional alerts).",
        "If any processing involved an international transfer of data outside the European Economic Area, it would be covered by the appropriate safeguards under the GDPR (e.g. Standard Contractual Clauses, SCC).",
      ],
    },
    {
      heading: "5. Retention",
      body: ["We keep each piece of data only as long as necessary:"],
      bullets: [
        "Magic sign-in link: valid for 24 hours and single-use.",
        "Session: approximately 2 weeks.",
        "Account data (email, nickname, consent): until you delete your account.",
        "Game state: ephemeral, living in the room's Durable Object; purged when the room ends or expires.",
        "Live chat history: trimmed to the last ~50 messages per channel.",
      ],
    },
    {
      heading: "6. Your rights",
      body: [
        "You have the right to access, rectify, erase, object to the processing of, restrict and port your data.",
        `You can delete your account directly in the app, under "My account". For the other rights, write to us at ${LEGAL_PLACEHOLDERS.privacyEmail}. You may also lodge a complaint with the Spanish Data Protection Agency (AEPD).`,
      ],
    },
    {
      heading: "7. Minimum age (minors)",
      body: [
        "Under Spanish law (LOPDGDD, Art. 7), the minimum age to use An Honest Job and consent to the processing of your data is 14. By accepting the Terms of Use during sign-up you confirm you meet this age. If you are under 14, you must not create an account.",
      ],
    },
    {
      heading: "8. Advertising and cookies",
      body: [
        "In the current version (MVP) we do not show advertising and do not use tracking cookies for advertising purposes. We only use a strictly necessary technical session cookie to keep you signed in.",
        "If we introduce personalized advertising in the future, we will first request your consent through a consent management platform (CMP), separately from this notice.",
      ],
    },
    {
      heading: "9. Changes to this policy",
      body: [
        "We may update this policy to reflect changes in the service or the law. The current version will always be published on this page.",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// TERMINOS DE USO
// ---------------------------------------------------------------------------

const termsEs: LegalDoc = {
  title: "Términos de Uso",
  draftNotice: DRAFT_NOTICE.es,
  lastUpdatedLabel: LAST_UPDATED.es,
  sections: [
    {
      heading: "1. El servicio",
      body: [
        "An Honest Job es un juego web de deducción social, gratuito y asíncrono, con temática de atraco. Se juega únicamente con puntos dentro del juego: no hay dinero real ni apuestas.",
      ],
    },
    {
      heading: "2. Tu cuenta",
      body: [
        "Para jugar necesitas una cuenta, que se crea con tu correo y un nickname. El acceso es sin contraseña mediante un enlace que te enviamos por correo. Eres responsable de mantener la seguridad de tu buzón de correo.",
        "La edad mínima para usar el servicio es de 14 años (LOPDGDD).",
      ],
    },
    {
      heading: "3. Conducta aceptable",
      body: ["Al usar An Honest Job te comprometes a:"],
      bullets: [
        "No acosar, insultar ni dañar a otras personas, especialmente en el chat en vivo.",
        "No usar el servicio con fines ilícitos ni intentar vulnerar su seguridad o la de otros jugadores.",
        "Elegir un nickname que no sea ofensivo ni suplante a terceros.",
      ],
    },
    {
      heading: "4. Propiedad intelectual",
      body: [
        "An Honest Job es una propiedad intelectual propia. No está afiliado, patrocinado ni avalado por «The Traitors» ni por ninguna marca de terceros. Todo el contenido, código, diseño y textos del juego pertenecen a su titular, salvo indicación en contrario.",
      ],
    },
    {
      heading: "5. Ausencia de garantías",
      body: [
        "El servicio se ofrece «tal cual» y «según disponibilidad», sin garantías de ningún tipo. No garantizamos que el juego esté siempre disponible ni libre de errores. Al ser gratuito y estar en desarrollo, pueden producirse interrupciones o pérdidas de datos de partidas en curso.",
      ],
    },
    {
      heading: "6. Limitación de responsabilidad",
      body: [
        "En la máxima medida permitida por la ley aplicable, no seremos responsables de daños indirectos, incidentales o consecuentes derivados del uso o la imposibilidad de uso del servicio. Nada en estos términos limita responsabilidades que no puedan excluirse legalmente.",
      ],
    },
    {
      heading: "7. Ley aplicable",
      body: [
        "Estos términos se rigen por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales que correspondan conforme a la normativa aplicable.",
      ],
    },
    {
      heading: "8. Modificaciones",
      body: [
        "Podemos modificar estos términos para reflejar cambios en el servicio o en la normativa. Publicaremos la versión vigente en esta página; el uso continuado del servicio implica la aceptación de la versión actualizada.",
      ],
    },
  ],
};

const termsEn: LegalDoc = {
  title: "Terms of Use",
  draftNotice: DRAFT_NOTICE.en,
  lastUpdatedLabel: LAST_UPDATED.en,
  sections: [
    {
      heading: "1. The service",
      body: [
        "An Honest Job is a free, asynchronous social-deduction web game with a heist theme. It is played only with in-game points: there is no real money and no gambling.",
      ],
    },
    {
      heading: "2. Your account",
      body: [
        "To play you need an account, created with your email and a nickname. Sign-in is passwordless via a link we email to you. You are responsible for keeping your email inbox secure.",
        "The minimum age to use the service is 14 (Spanish LOPDGDD).",
      ],
    },
    {
      heading: "3. Acceptable conduct",
      body: ["When using An Honest Job you agree to:"],
      bullets: [
        "Not harass, insult or harm other people, especially in the live chat.",
        "Not use the service for unlawful purposes or attempt to breach its security or that of other players.",
        "Choose a nickname that is not offensive and does not impersonate others.",
      ],
    },
    {
      heading: "4. Intellectual property",
      body: [
        'An Honest Job is our own intellectual property. It is not affiliated with, sponsored by or endorsed by "The Traitors" or any third-party brand. All game content, code, design and text belong to its owner unless stated otherwise.',
      ],
    },
    {
      heading: "5. No warranties",
      body: [
        'The service is provided "as is" and "as available", without warranties of any kind. We do not guarantee that the game will always be available or free of errors. Being free and under development, interruptions or loss of in-progress game data may occur.',
      ],
    },
    {
      heading: "6. Limitation of liability",
      body: [
        "To the maximum extent permitted by applicable law, we will not be liable for indirect, incidental or consequential damages arising from the use of, or inability to use, the service. Nothing in these terms limits liabilities that cannot be excluded by law.",
      ],
    },
    {
      heading: "7. Governing law",
      body: [
        "These terms are governed by Spanish law. Any dispute will be subject to the courts and tribunals competent under applicable law.",
      ],
    },
    {
      heading: "8. Changes",
      body: [
        "We may change these terms to reflect changes in the service or the law. The current version will be published on this page; continued use of the service means you accept the updated version.",
      ],
    },
  ],
};

export function getPrivacyDoc(locale: Locale): LegalDoc {
  return locale === "es" ? privacyEs : privacyEn;
}

export function getTermsDoc(locale: Locale): LegalDoc {
  return locale === "es" ? termsEs : termsEn;
}
