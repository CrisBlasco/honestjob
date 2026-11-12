// i18n minimo (MVP): bilingue ES/EN por `navigator.language`, SIN selector manual.
// Regla de locale (diseno/i18n-Strings.md §0): `es*` -> espanol; cualquier otro -> ingles (fallback).
// Las keys y textos se copian literalmente de i18n-Strings.md (fuente de verdad de los strings).
// Contenido como DATOS, nunca hardcodeado en los componentes (Convenciones-Desarrollo §4).

export type Locale = "es" | "en";

export function resolveLocale(language?: string): Locale {
  const lang = (language ?? "").toLowerCase();
  return lang.startsWith("es") ? "es" : "en";
}

/** Diccionario de UI: un string por key (no rotable). */
type UiDict = Record<string, { es: string; en: string }>;

const ui: UiDict = {
  // ui.common.*
  "ui.common.btnVolver": { es: "Volver", en: "Back" },
  "ui.common.btnCerrar": { es: "Cerrar", en: "Close" },
  "ui.common.comoSeJuega": { es: "¿Cómo se juega?", en: "How to play" },
  "ui.common.terminos": { es: "Términos", en: "Terms" },
  "ui.common.privacidad": { es: "Privacidad", en: "Privacy" },
  "ui.common.cargando": { es: "Cargando…", en: "Loading…" },
  "ui.common.reintentar": { es: "Reintentar", en: "Retry" },
  "ui.common.host": { es: "(anfitrión)", en: "(host)" },
  "ui.common.cerrarSesion": { es: "Cerrar sesión", en: "Sign out" },
  "ui.common.cuenta": { es: "Mi cuenta", en: "My account" },

  // ui.account.* (pantalla de Cuenta: datos + borrado RGPD)
  "ui.account.titulo": { es: "Mi cuenta", en: "My account" },
  "ui.account.sesionComo": { es: "Sesión iniciada como", en: "Signed in as" },
  "ui.account.seccionBorrar": { es: "Borrar mi cuenta", en: "Delete my account" },
  "ui.account.borrarAviso": {
    es: "Esto elimina de forma permanente tu cuenta y todos tus datos personales (correo, nickname, sesiones y suscripciones de aviso). No se puede deshacer.",
    en: "This permanently deletes your account and all your personal data (email, nickname, sessions and notification subscriptions). It can't be undone.",
  },
  "ui.account.btnBorrar": { es: "Borrar mi cuenta", en: "Delete my account" },
  "ui.account.dialogoTitulo": { es: "¿Borrar tu cuenta?", en: "Delete your account?" },
  "ui.account.dialogoCuerpo": {
    es: "Se borrarán para siempre tu correo, nickname, sesiones y avisos. Esta acción no se puede deshacer.",
    en: "Your email, nickname, sessions and alerts will be deleted forever. This action can't be undone.",
  },
  "ui.account.dialogoCancelar": { es: "Cancelar", en: "Cancel" },
  "ui.account.dialogoConfirmar": { es: "Sí, borrar mi cuenta", en: "Yes, delete my account" },
  "ui.account.borrando": { es: "Borrando…", en: "Deleting…" },
  "ui.account.errorBorrar": {
    es: "No se pudo borrar la cuenta. Reintenta.",
    en: "Couldn't delete the account. Try again.",
  },
  "ui.account.verPerfil": { es: "Ver mis estadísticas", en: "View my stats" },

  // ui.ranking.* (clasificación general — top 10 por ingresos acumulados + línea del jugador)
  "ui.ranking.titulo": { es: "Clasificación", en: "Leaderboard" },
  "ui.ranking.subtitulo": {
    es: "Los mejores ladrones por botín acumulado",
    en: "Top thieves by total haul",
  },
  "ui.ranking.colPuesto": { es: "#", en: "#" },
  "ui.ranking.colJugador": { es: "Ladrón", en: "Thief" },
  "ui.ranking.colIngresos": { es: "Ingresos", en: "Earnings" },
  "ui.ranking.vacio": {
    es: "Aún no hay nadie en la clasificación. ¡Da el primer golpe!",
    en: "No one's on the leaderboard yet. Pull the first job!",
  },
  // Títulos del podio (top 3) — voz del hampa de El Perista.
  "ui.ranking.title.legend": { es: "Ladrón de leyenda", en: "Living Legend" },
  "ui.ranking.title.oldFox": { es: "Viejo Zorro", en: "Old Fox" },
  "ui.ranking.title.rookie": { es: "Joven Promesa", en: "Rising Star" },
  // Línea del jugador (debajo del top).
  "ui.ranking.tuPuesto": { es: "Tu puesto", en: "Your rank" },
  "ui.ranking.lideras": { es: "👑 Lideras la clasificación", en: "👑 You lead the leaderboard" },
  "ui.ranking.faltaIngresos": {
    es: "A {amount} del puesto de arriba",
    en: "{amount} behind the rank above",
  },
  "ui.ranking.faltanPartidas": {
    es: "Te faltan {remaining} partidas para entrar en la clasificación (mínimo {min})",
    en: "{remaining} more games to enter the leaderboard (min {min})",
  },

  // ui.stats.* (ficha de estadísticas de un jugador)
  "ui.stats.titulo": { es: "Ficha del ladrón", en: "Thief profile" },
  "ui.stats.ingresos": { es: "Ingresos totales", en: "Total earnings" },
  "ui.stats.partidas": { es: "Partidas", en: "Games" },
  "ui.stats.mediaIngresos": { es: "Media por partida", en: "Average per game" },
  "ui.stats.picoteado": {
    es: "Ingresos picoteados como buitre",
    en: "Earnings skimmed as vulture",
  },
  "ui.stats.victoriasLeal": { es: "Victorias como honrado", en: "Wins as loyal" },
  "ui.stats.victoriasBuitre": { es: "Victorias como buitre", en: "Wins as vulture" },
  "ui.stats.aciertoRecon": { es: "Acierto en el recon", en: "Recon accuracy" },
  "ui.stats.noEncontrado": {
    es: "Este ladrón aún no tiene antecedentes.",
    en: "This thief has no record yet.",
  },

  // ui.landing.*
  "ui.landing.promesa": {
    es: "Una banda. Un botín. Ningún amigo.",
    en: "One crew. One haul. No friends.",
  },
  "ui.landing.btnCrear": { es: "Crear partida", en: "Create game" },
  "ui.landing.btnUnirme": { es: "Unirme con código", en: "Join with code" },
  "ui.landing.btnRanking": { es: "Clasificación", en: "Leaderboard" },
  "ui.landing.yaTengoCuenta": {
    es: "Ya tengo cuenta — entrar",
    en: "I already have an account — sign in",
  },
  "ui.landing.saludo": { es: "De vuelta, {nick}.", en: "Back again, {nick}." },

  // Wordmark de marca (i18n-Strings.md §1: "An Honest Job" — nombre de marca, no se traduce).
  // Dos lineas; la 2a va en oro. El oro cae en "Job" (jerga heist: "a job" = el golpe).
  "ui.marca.wordmarkL1": { es: "An Honest", en: "An Honest" },
  "ui.marca.wordmarkL2": { es: "Job", en: "Job" },

  // ui.onboarding.*
  "ui.onboarding.tituloCrear": { es: "Crear partida", en: "Create game" },
  "ui.onboarding.tituloUnir": { es: "Unirse a la partida", en: "Join game" },
  "ui.onboarding.tituloUnirBanda": { es: "Únete a la banda de {nick}", en: "Join {nick}'s crew" },
  "ui.onboarding.tituloEntrar": { es: "Entrar", en: "Sign in" },
  "ui.onboarding.campoDuracionFase": { es: "Duración de fase", en: "Phase duration" },
  "ui.onboarding.campoVigia": { es: "Vigía", en: "Lookout" },
  "ui.onboarding.vigiaNoDisponible": {
    es: "No disponible en bandas pequeñas",
    en: "Not available in small crews",
  },
  "ui.onboarding.campoRecon": { es: "Reconocimiento", en: "Recon" },
  "ui.onboarding.reconMezcla": {
    es: "Mezcla (se sortea cada noche)",
    en: "Mixed (drawn each night)",
  },
  "ui.onboarding.reconPlano": { es: "Solo El Plano", en: "Blueprint only" },
  "ui.onboarding.reconCombinacion": { es: "Solo La Combinación", en: "Combination only" },
  "ui.onboarding.reconHuida": { es: "Solo La Huida", en: "Getaway only" },
  "ui.onboarding.ayudaRecon": {
    es: "El Plano: estudiar el dossier y responder. La Combinación: descifrar el código de la alarma. La Huida: esquivar vallas en la ruta de escape.",
    en: "The Blueprint: study the dossier and answer. The Combination: crack the alarm code. The Getaway: dodge barriers on the escape route.",
  },
  "ui.onboarding.vigiaOpcional": { es: "opcional", en: "optional" },
  "ui.onboarding.vigiaRecomendado": { es: "recomendado", en: "recommended" },
  "ui.onboarding.notaCorreo": {
    es: "Te pediremos un correo para guardarte la sala y poder avisarte cuando te toque.",
    en: "We'll ask for an email to save your room and ping you when it's your turn.",
  },
  "ui.onboarding.campoEmail": { es: "Email", en: "Email" },
  "ui.onboarding.campoNick": { es: "Nickname", en: "Nickname" },
  // Config de la sala (fieldset dentro de "Crear partida"): da nombre propio al bloque
  // para no repetir el título de la tarjeta.
  "ui.onboarding.legendConfig": { es: "Personaliza tu golpe", en: "Customize your heist" },
  "ui.onboarding.ayudaDuracionFase": {
    es: "Cuánto dura cada fase (día o noche) antes de cerrarse sola. Más tiempo = partida más pausada.",
    en: "How long each phase (day or night) stays open before it auto-closes. Longer = a more relaxed pace.",
  },
  // Consentimiento con "términos" y "privacidad" enlazables (se componen en el label; el
  // nombre accesible resultante es "Acepto los términos y la privacidad").
  "ui.onboarding.aceptoTerminos": {
    es: "Acepto los términos y la privacidad",
    en: "I accept the terms and privacy policy",
  },
  "ui.onboarding.aceptoPre": { es: "Acepto los ", en: "I accept the " },
  "ui.onboarding.enlaceTerminos": { es: "términos", en: "terms" },
  "ui.onboarding.aceptoMid": { es: " y la ", en: " and " },
  "ui.onboarding.enlacePrivacidad": { es: "privacidad", en: "privacy policy" },
  // Age gate (LOPDGDD España, art. 7): confirmacion de edad minima 14, obligatoria en el alta.
  "ui.onboarding.confirmoEdad": {
    es: "Confirmo que tengo 14 años o más",
    en: "I confirm I am 14 years old or older",
  },
  "ui.onboarding.btnCrearCuentaVerificar": {
    es: "Crear cuenta y verificar",
    en: "Create account and verify",
  },
  "ui.onboarding.btnEntrar": { es: "Enviar enlace de acceso", en: "Send sign-in link" },
  // Paso de perfil (solo cuentas nuevas, tras verificar el email): nick + términos.
  "ui.onboarding.tituloPerfil": { es: "Casi dentro", en: "Almost in" },
  "ui.onboarding.notaPerfil": {
    es: "Elige tu nombre y acepta los términos para entrar.",
    en: "Pick your name and accept the terms to get in.",
  },
  "ui.onboarding.btnEntrarCuenta": { es: "Entrar", en: "Get in" },
  "ui.onboarding.correoEnviado": {
    es: "Enlace enviado a {email}. Ábrelo para activar tu sala.",
    en: "Link sent to {email}. Open it to activate your room.",
  },
  "ui.onboarding.btnAbrirCorreo": { es: "Abrir mi correo", en: "Open my email" },
  "ui.onboarding.reenviarEnlace": { es: "Reenviar enlace", en: "Resend link" },
  "ui.onboarding.reenviarEn": { es: "Reenviar en {n} s", en: "Resend in {n} s" },
  "ui.onboarding.cambiarCorreo": { es: "Cambiar de correo", en: "Change email" },
  "ui.onboarding.enlaceDev": {
    es: "Enlace de desarrollo (sin correo real): continuar",
    en: "Dev link (no real email): continue",
  },
  "ui.onboarding.verificando": { es: "Verificando tu pase…", en: "Verifying your pass…" },
  "ui.onboarding.btnEnviarNuevo": { es: "Enviar uno nuevo", en: "Send a new one" },

  // ui.join.*
  "ui.join.titulo": { es: "Unirse a una sala", en: "Join a room" },
  "ui.join.campoCodigo": { es: "Código de sala", en: "Room code" },
  "ui.join.btnEntrar": { es: "Entrar a la sala", en: "Enter room" },
  "ui.join.errorSalaLlena": { es: "Sala llena", en: "Room is full" },
  "ui.join.errorYaEmpezo": { es: "La partida ya empezó", en: "The game already started" },
  "ui.join.errorCodigoNoExiste": { es: "El código no existe", en: "That code doesn't exist" },

  // ui.lobby.*
  "ui.lobby.titulo": { es: "Sala de espera", en: "Waiting room" },
  "ui.lobby.esperando": {
    es: "Esperando banda ({n}/{total})",
    en: "Waiting for crew ({n}/{total})",
  },
  "ui.lobby.btnCompartir": { es: "Compartir enlace", en: "Share link" },
  "ui.lobby.copiado": { es: "Código copiado", en: "Code copied" },
  "ui.lobby.enlaceCopiado": { es: "Enlace copiado", en: "Link copied" },
  "ui.lobby.copiarCodigo": { es: "Copiar código", en: "Copy code" },
  "ui.lobby.reglasDuracion": { es: "Duración de fase: {dur}", en: "Phase duration: {dur}" },
  "ui.lobby.reglasVigiaOn": { es: "Vigía: sí", en: "Lookout: yes" },
  "ui.lobby.reglasVigiaOff": { es: "Vigía: no", en: "Lookout: no" },
  "ui.lobby.reglasTopos": { es: "La banda tendrá buitres.", en: "The crew will have vultures." },
  "ui.lobby.btnEmpezar": { es: "Empezar partida", en: "Start game" },
  "ui.lobby.avisoFaltan": {
    es: "Faltan jugadores para empezar (mínimo {min}).",
    en: "Not enough players to start yet (minimum {min}).",
  },
  "ui.lobby.soloHostEmpieza": {
    es: "Solo el anfitrión puede empezar la partida.",
    en: "Only the host can start the game.",
  },
  "ui.lobby.vaEmpezar": { es: "La sala va a empezar.", en: "The room is about to start." },
  "ui.lobby.tuMarca": { es: "(tú)", en: "(you)" },
  // Diálogo: el host pulsa Empezar con el Vigía ON pero sin llegar a LOOKOUT_MIN_PLAYERS (8).
  "ui.lobby.vigiaDialogoTitulo": {
    es: "El Vigía necesita más manos",
    en: "The Lookout needs more hands",
  },
  "ui.lobby.vigiaDialogoCuerpo": {
    es: "El Vigía solo tiene ojo con una banda de {min} o más; ahora sois {n}. O esperas a que lleguen los que faltan, o lo dejas fuera y damos el golpe ya.",
    en: "The Lookout only earns its keep with a crew of {min} or more; right now you're {n}. Either you wait for the rest to show, or you drop it and we pull the job now.",
  },
  "ui.lobby.vigiaDialogoEsperar": { es: "Seguir esperando", en: "Keep waiting" },
  "ui.lobby.vigiaDialogoQuitar": {
    es: "Quitar el Vigía y empezar",
    en: "Drop the Lookout and start",
  },
  // Abandonar / cerrar el lobby (decidido 2026-11-05).
  "ui.lobby.btnSalir": { es: "Salir del lobby", en: "Leave lobby" },
  "ui.lobby.btnCerrar": { es: "Cerrar la sala", en: "Close room" },
  "ui.lobby.cerrarDialogoTitulo": { es: "¿Cerrar la sala?", en: "Close the room?" },
  "ui.lobby.cerrarDialogoCuerpo": {
    es: "Se cerrará para toda la banda. Nadie podrá entrar ni retomarla, y todos quedaréis libres para crear o uniros a otra.",
    en: "It will close for the whole crew. No one can enter or resume it, and everyone will be free to create or join another.",
  },
  "ui.lobby.cerrarDialogoConfirmar": { es: "Sí, cerrar", en: "Yes, close it" },
  "ui.lobby.cerrarDialogoCancelar": { es: "Seguir esperando", en: "Keep waiting" },
  // Intro del juego en el lobby (decisión 2026-11-12): 4 puntos, igual para todos (aún no hay rol).
  "ui.lobby.btnIntro": { es: "Cómo funciona el juego", en: "How the game works" },
  "ui.intro.titulo": { es: "Cómo funciona el juego", en: "How the game works" },
  "ui.intro.subtitulo": {
    es: "Mientras llega la banda, lo que tienes que saber:",
    en: "While the crew gathers, here's what you need to know:",
  },
  "ui.intro.banda": {
    es: "**Sois una banda de ladrones.** Cada noche dais un golpe y el dinero va a una caja común: **el botín**. Cuanto mejor salga la preparación (un minijuego corto), más dinero entra.",
    en: "**You're a crew of thieves.** Every night you pull a job and the money goes into a shared pot: **the haul**. The better the prep (a short minigame), the more money comes in.",
  },
  "ui.intro.buitres": {
    es: "**Entre vosotros hay buitres.** No sabes quiénes son. Roban del botín a escondidas y cada noche **entregan a uno de vosotros a la policía**.",
    en: "**Some of you are vultures.** You don't know who. They secretly skim from the haul and every night **hand one of you to the cops**.",
  },
  "ui.intro.voto": {
    es: "**Cada día votáis a quién echar.** Debatís en el chat y el más votado queda fuera. Fíjate en quién vota a quién y en a quién entregan.",
    en: "**Every day you vote someone out.** Talk it over in the chat; whoever gets the most votes is out. Watch who votes for whom, and who gets handed over.",
  },
  "ui.intro.ganar": {
    es: "**Cómo se gana.** Si echáis a **todos los buitres**, ganan los honrados y se reparten el botín. Si los buitres aguantan hasta que **solo quedéis dos**, ganan ellos.",
    en: "**How to win.** Throw out **every vulture** and the loyal crew wins and splits the haul. If the vultures last until **only two of you are left**, they win.",
  },
  "ui.intro.pie": {
    es: "Al empezar la partida sabrás de qué lado estás.",
    en: "When the game starts you'll find out which side you're on.",
  },
  "ui.intro.noMostrar": { es: "No volver a mostrar", en: "Don't show again" },
  "ui.intro.btnEntendido": { es: "Entendido", en: "Got it" },
  "ui.intro.guiaCompleta": { es: "Guía completa", en: "Full guide" },
  // Solo DEV: botón para rellenar la sala con bots (no aparece en producción).
  "ui.lobby.btnRellenarBots": {
    es: "🤖 Rellenar con bots (dev)",
    en: "🤖 Fill with bots (dev)",
  },

  // ui.push.* (avisos / Web Push). `ui.perfil.activarPush` es la etiqueta canonica del boton
  // (i18n-Strings.md §13.15); el resto son microcopys de estado de la tarjeta de activacion.
  "ui.perfil.activarPush": { es: "Activar notificaciones", en: "Enable notifications" },
  "ui.push.btnActivar": { es: "Activar avisos", en: "Turn on alerts" },
  "ui.push.activando": { es: "Activando…", en: "Turning on…" },
  "ui.push.activado": {
    es: "Avisos activados. Te aviso cuando te toque.",
    en: "Alerts on. I'll ping you when it's your turn.",
  },
  "ui.push.denegado": {
    es: "Avisos bloqueados. Habilítalos en los ajustes del navegador y vuelve a intentarlo.",
    en: "Alerts blocked. Enable them in your browser settings and try again.",
  },
  "ui.push.error": {
    es: "No se pudieron activar los avisos. Reintenta.",
    en: "Couldn't turn on alerts. Try again.",
  },

  // ui.chat.* (errores del chat en vivo; el código del servidor se traduce aquí, sin filtrar secretos)
  "ui.chat.errorRateLimited": { es: "Vas muy rápido", en: "You're going too fast" },
  "ui.chat.errorNotAllowed": {
    es: "No puedes escribir aquí ahora",
    en: "You can't write here right now",
  },
  "ui.chat.errorBadMessage": { es: "Mensaje no válido", en: "Invalid message" },
  "ui.chat.errorGeneric": { es: "Error en el chat", en: "Chat error" },

  // ui.fase.* (duracion presets + nombres)
  "ui.fase.lobby": { es: "Sala de espera", en: "Waiting room" },

  // Pantalla puente post-start
  "ui.started.titulo": { es: "La partida ha empezado", en: "The game has begun" },
  "ui.started.cuerpo": {
    es: "El Perista reparte los papeles. En breve sabrás quién eres.",
    en: "The Fence is dealing the roles. You'll know who you are soon.",
  },
  "ui.started.btnVolver": { es: "Ir al inicio", en: "Go to start" },

  // Errores de sesion / genericos de red
  "ui.error.red": {
    es: "No se pudo contactar con El Perista. Reintenta.",
    en: "Couldn't reach the Fence. Try again.",
  },
  "ui.error.sesionCaducada": {
    es: "Tu sesión caducó. Vuelve a entrar.",
    en: "Your session expired. Sign in again.",
  },
  "ui.error.entradaInvalida": { es: "Entrada no válida", en: "Invalid input" },
  "ui.error.salaNoCreada": {
    es: "No se pudo crear la sala. Reintenta.",
    en: "Couldn't create the room. Try again.",
  },
};

/** Banco de copys de El Perista (rotables: 5 variantes por key). diseno/i18n-Strings.md. */
type CopyDict = Record<string, { es: string[]; en: string[] }>;

const copys: CopyDict = {
  "sala-esperando": {
    es: [
      "Faltan manos — {n}/{total}. La paciencia también es del oficio.",
      "Aún no estáis todos. Un buen golpe no se improvisa.",
      "{n} de {total}. La caja no se va a ninguna parte; los que faltan sí deberían llegar.",
      "Esperando a la banda. Ve calentando la sonrisa falsa.",
      "Todavía no. Cuando estéis todos, apago las luces.",
    ],
    en: [
      "Short a few hands — {n}/{total}. Patience is part of the trade too.",
      "Not everyone's here yet. A good heist isn't improvised.",
      "{n} of {total}. The haul isn't going anywhere; the stragglers should be.",
      "Waiting on the crew. Start warming up that fake smile.",
      "Not yet. Once you're all here, I kill the lights.",
    ],
  },
  "sala-completa-host": {
    es: [
      "Ya sois banda. Cuando digas, empieza el baile.",
      "Están todos. Tú mandas: ¿abrimos el telón?",
      "Completo. Una palabra tuya y repartimos papeles.",
      "La mesa está llena. ¿Damos el primer golpe?",
      "Listos. A partir de aquí, nadie es quien dice ser.",
    ],
    en: [
      "You're a crew now. Say the word and the dance begins.",
      "Everyone's in. Your call: shall we raise the curtain?",
      "Full house. One word from you and I deal out the roles.",
      "The table's full. Ready for the first job?",
      "All set. From here on, nobody is who they say they are.",
    ],
  },
  "compartir-enlace": {
    es: [
      "Pásales esto a los tuyos. Cuantos más seáis, más hay que repartir… y más de quién no fiarse.",
      "Reparte el pase. La banda se hace sola; la desconfianza, también.",
      "Llama a tu gente. Un golpe sin testigos no es un golpe.",
      "Manda el enlace. Trae a quien quieras… sabiendo que alguno te va a fallar.",
      "Comparte esto. Entre más caras, más fácil esconderse. Para todos.",
    ],
    en: [
      "Pass this to your people. More hands, more to split… and more faces not to trust.",
      "Hand out the pass. The crew builds itself — so does the suspicion.",
      "Call your people. A heist with no witnesses isn't a heist.",
      "Send the link. Bring whoever you want… knowing one of them will sell you out.",
      "Share this. More faces, easier to hide. For everyone.",
    ],
  },
  invitacion: {
    es: [
      "Tengo un trabajo. Un botín, unas cuantas manos y alguien que va a picotear. ¿Entras?",
      "Se monta un golpe. Faltas tú. Trae cara de póker.",
      "Hay caja esta noche. ¿Te sientas a la mesa o te quedas mirando?",
      "Una banda, un botín, cero confianza. Justo como te gusta. ¿Dentro?",
      "El plan ya corre. Si quieres parte, es ahora.",
    ],
    en: [
      "I've got a job. One haul, a few hands, and someone who's going to skim. You in?",
      "A heist's coming together. You're the missing piece. Bring your poker face.",
      "There's a haul tonight. Sit at the table, or watch from the curb?",
      "A crew, a haul, zero trust. Just how you like it. In?",
      "The plan's already moving. Want a cut? It's now or never.",
    ],
  },
  "error-enlace-caducado": {
    es: [
      "Este pase ya no vale. Pide otro.",
      "Enlace caducado. El golpe no espera eternamente.",
      "Ese pase está frío. Que te manden uno nuevo.",
      "Caducó. Pide otra invitación.",
      "Nada que hacer con este enlace. Consigue uno fresco.",
    ],
    en: [
      "This pass is no good anymore. Get another.",
      "Link expired. The job doesn't wait forever.",
      "That pass has gone cold. Get them to send a fresh one.",
      "Expired. Ask for another invite.",
      "Nothing to do with this link. Get a fresh one.",
    ],
  },
  "push-activar": {
    es: [
      "Enciende las notificaciones para que te avise cuando te toque — un ladrón ausente no cobra.",
      "Activa los avisos y sabrás cuándo entrar al golpe. Nada de secretos por el camino.",
      "Pon los avisos: te aviso cuando sea tu turno, sin spoilers.",
      "Deja que te toque el hombro cuando haya jugada. Activa los avisos.",
      "Un buen ladrón no se duerme. Activa los avisos y no pierdas tu turno.",
    ],
    en: [
      "Turn on alerts so I can ping you when it's your turn — an absent thief doesn't get paid.",
      "Turn on alerts and you'll know when to step in. No secrets along the way.",
      "Switch on alerts: I'll ping you when it's your turn, no spoilers.",
      "Let me tap your shoulder when there's a move to make. Turn on alerts.",
      "A good thief doesn't sleep through a job. Turn on alerts, don't miss your turn.",
    ],
  },
  "ayuda-lobby-todos": {
    es: [
      "La banda se reúne antes del golpe. Aquí solo esperas: cuando estéis todos, se reparten los papeles y empieza lo serio. Comparte el código para llenar la mesa.",
    ],
    en: [
      "The crew gathers before the job. Here you just wait: once everyone's in, roles are dealt and things get real. Share the code to fill the table.",
    ],
  },
};

let currentLocale: Locale = resolveLocale(
  typeof navigator !== "undefined" ? navigator.language : "en",
);

/** Fija el locale (se resuelve una vez al arrancar; expuesto para tests). */
export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

/**
 * Rutas de páginas estáticas, localizadas por idioma (el slug acompaña al idioma de la app).
 * Las páginas aún no existen (enlaces "pendientes"), pero el slug ya es coherente con el locale.
 */
const staticSlugs = {
  // La guía es UNA página estática bilingüe (conmutador ES/EN propio) servida solo en /como-se-juega.
  howToPlay: { es: "/como-se-juega", en: "/como-se-juega" },
  terms: { es: "/terminos", en: "/terms" },
  privacy: { es: "/privacidad", en: "/privacy" },
  account: { es: "/cuenta", en: "/account" },
  ranking: { es: "/clasificacion", en: "/leaderboard" },
} as const;

export function slug(key: keyof typeof staticSlugs): string {
  return staticSlugs[key][currentLocale];
}

function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in params ? String(params[key]) : match));
}

/** Traduce una key de UI; devuelve la key si no existe (fallo visible, no silencioso). */
export function t(key: string, params?: Record<string, string | number>): string {
  const entry = ui[key];
  if (!entry) return key;
  return interpolate(entry[currentLocale], params);
}

/**
 * Devuelve una variante del banco de copys de El Perista.
 * Determinista si se pasa `seed` (para tests); aleatoria si no.
 */
export function copy(key: string, params?: Record<string, string | number>, seed?: number): string {
  const entry = copys[key];
  if (!entry) return key;
  const variants = entry[currentLocale];
  if (variants.length === 0) return key;
  const index =
    seed === undefined
      ? Math.floor(Math.random() * variants.length)
      : ((seed % variants.length) + variants.length) % variants.length;
  return interpolate(variants[index] ?? variants[0] ?? key, params);
}

/** Etiqueta legible de un preset de duracion de fase (minutos). */
export function formatPhaseDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  if (hours < 24) return `${hours} h`;
  const days = hours / 24;
  return currentLocale === "es"
    ? `${days} ${days === 1 ? "día" : "días"}`
    : `${days} ${days === 1 ? "day" : "days"}`;
}
