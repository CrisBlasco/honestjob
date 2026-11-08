// Actualización de la PWA tras un despliegue.
// El SW precachea el shell (index.html + JS); al abrir la app tras un deploy, se pinta PRIMERO la versión
// antigua cacheada mientras el SW nuevo se instala en segundo plano (skipWaiting + clients.claim, sw.ts).
// Sin esto, esa sesión seguía con el front viejo contra un servidor nuevo (p. ej. un front sin La
// Combinación saltaba el recon y pintaba la bóveda) hasta recargar a mano. Aquí:
//  1) cuando el SW nuevo toma el control → se recarga la página (una vez) con la versión nueva;
//  2) al volver a la app (pestaña visible) → se pregunta al servidor si hay SW nuevo (las pestañas del
//     móvil viven horas sin navegar, y el navegador solo lo comprueba al navegar).
// Recargar a mitad de partida es seguro: el estado vive en el servidor y el progreso local en localStorage.

export function setupServiceWorkerUpdates(
  nav: Navigator = navigator,
  doc: Document = document,
  reload: () => void = () => window.location.reload(),
): void {
  if (!("serviceWorker" in nav)) return;
  const sw = nav.serviceWorker;
  // Primera instalación (no había SW controlando): el `claim` también dispara `controllerchange`, pero la
  // página ya es la versión actual → no hace falta recargar.
  const hadController = sw.controller != null;
  let reloaded = false;
  sw.addEventListener("controllerchange", () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    reload();
  });
  doc.addEventListener("visibilitychange", () => {
    if (doc.visibilityState !== "visible") return;
    sw.getRegistration()
      .then((registration) => registration?.update())
      .catch(() => {
        /* sin red / sin SW: se reintentará en la próxima visita */
      });
  });
}
