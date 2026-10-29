/// <reference lib="webworker" />
// Service worker CUSTOM (modo injectManifest de vite-plugin-pwa).
// Dos trabajos:
//   1) Mantener el comportamiento PWA actual: precache del shell de la app (lo que antes hacia
//      `generateSW`). El precache lo inyecta Workbox en `self.__WB_MANIFEST` en build.
//   2) Recibir Web Push y abrir la app al tocar la notificacion.
//
// Regla de oro del proyecto: el cliente es TONTO y NUNCA recibe secretos. El cuerpo del push es
// {title, body, url} sin rol/tajada; aqui solo lo pintamos y navegamos. (Ver Voz-El-Perista §3.)

import { cleanupOutdatedCaches, precacheAndRoute } from "workbox-precaching";

// El tipo real del SW global (self es ServiceWorkerGlobalScope, no Window).
declare const self: ServiceWorkerGlobalScope & {
  // Workbox reemplaza este placeholder por el manifest de precache en build.
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

// --- PWA shell (precache del app shell: index.html, JS/CSS, iconos, etc.) ---
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// registerType:"autoUpdate": aplicamos la nueva version en cuanto esta instalada.
self.skipWaiting();
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// --- Web Push ---
// El backend (VAPID) envia un JSON {title, body, url}. Si por lo que sea no hay payload,
// mostramos un aviso neutro en voz del Perista (sin filtrar nada).
interface PushPayload {
  title: string;
  body: string;
  url: string;
}

const FALLBACK_TITLE = "An Honest Job";
const FALLBACK_BODY = "Tienes un mensaje del Perista.";

self.addEventListener("push", (event) => {
  let payload: PushPayload;
  try {
    payload = (event.data?.json() as PushPayload) ?? {
      title: FALLBACK_TITLE,
      body: FALLBACK_BODY,
      url: "/",
    };
  } catch {
    payload = { title: FALLBACK_TITLE, body: FALLBACK_BODY, url: "/" };
  }

  const title = payload.title || FALLBACK_TITLE;
  const url = payload.url || "/";

  event.waitUntil(
    self.registration.showNotification(title, {
      body: payload.body || FALLBACK_BODY,
      data: { url },
      icon: "/icon-192.png",
      badge: "/icon-192.png",
    }),
  );
});

// Al tocar la notificacion: enfocar una pestana ya abierta de la app (navegandola a la url),
// o abrir una nueva. Evita duplicar ventanas si el jugador ya tiene la PWA abierta.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data as { url?: string } | null)?.url ?? "/";

  event.waitUntil(
    (async () => {
      const absoluteUrl = new URL(targetUrl, self.location.origin).href;
      const windowClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of windowClients) {
        // Si ya hay una ventana de la app, la enfocamos (y la llevamos a la url si puede).
        if ("focus" in client) {
          if ("navigate" in client && client.url !== absoluteUrl) {
            await client.navigate(absoluteUrl).catch(() => {});
          }
          return client.focus();
        }
      }

      if (self.clients.openWindow) {
        await self.clients.openWindow(absoluteUrl);
      }
    })(),
  );
});
