// Cliente de Web Push. El cliente es TONTO: pide permiso, se suscribe en el navegador y entrega la
// suscripcion al backend (que guarda el endpoint y envia los push con VAPID). NUNCA recibimos secretos.
//
// Flujo (ver contrato /auth/push/*):
//   1) GET /auth/push/key -> publicKey VAPID (null = push no configurado -> toda la UI se oculta).
//   2) Notification.requestPermission() -> si "granted", pushManager.subscribe(applicationServerKey).
//   3) POST /auth/push/subscribe con {endpoint, keys:{p256dh, auth}} (lo da subscription.toJSON()).
// El SW que recibe el push es src/sw.ts (modo injectManifest).

import { api } from "@/lib/api";

/** El navegador soporta Service Worker + Push + Notification (iOS exige PWA instalada). */
export function pushSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator &&
    typeof window !== "undefined" &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/** Clave publica VAPID del server (o `null` si el push no esta configurado). */
export async function getVapidPublicKey(): Promise<string | null> {
  try {
    const { publicKey } = await api.pushKey();
    return publicKey;
  } catch {
    // Si el endpoint falla, tratamos el push como no disponible (la UI se oculta).
    return null;
  }
}

/**
 * Convierte una clave VAPID base64url a Uint8Array (lo que exige `applicationServerKey`).
 * Helper estandar de la Web Push API.
 */
export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  // Buffer explicito (no SharedArrayBuffer) para encajar en el tipo de `applicationServerKey`.
  const output = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

/** Estado de la UI de avisos: permiso del navegador + si ya hay una suscripcion activa. */
export interface PushPermissionState {
  supported: boolean;
  /** `NotificationPermission` ("default" | "granted" | "denied") o `null` si no soportado. */
  permission: NotificationPermission | null;
  subscribed: boolean;
}

export async function getPushPermissionState(): Promise<PushPermissionState> {
  if (!pushSupported()) {
    return { supported: false, permission: null, subscribed: false };
  }
  let subscribed = false;
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    subscribed = subscription != null;
  } catch {
    subscribed = false;
  }
  return { supported: true, permission: Notification.permission, subscribed };
}

/**
 * Pide permiso, se suscribe y registra la suscripcion en el backend.
 * Devuelve `true` si queda suscrito; `false` si no soportado, sin clave, permiso denegado o error.
 */
export async function subscribeToPush(): Promise<boolean> {
  if (!pushSupported()) return false;

  const publicKey = await getVapidPublicKey();
  if (!publicKey) return false; // push no configurado en el server

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return false;

  try {
    const registration = await navigator.serviceWorker.ready;
    const existing = await registration.pushManager.getSubscription();
    const subscription =
      existing ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      }));

    const json = subscription.toJSON();
    const endpoint = json.endpoint;
    const p256dh = json.keys?.p256dh;
    const auth = json.keys?.auth;
    if (!endpoint || !p256dh || !auth) return false;

    await api.pushSubscribe({ endpoint, keys: { p256dh, auth } });
    return true;
  } catch {
    return false;
  }
}

/**
 * Da de baja la suscripcion: avisa al backend (best-effort) y la cancela en el navegador.
 * Usado en el logout; no debe romper el flujo si falla.
 */
export async function unsubscribeFromPush(): Promise<void> {
  if (!pushSupported()) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;
    try {
      await api.pushUnsubscribe({ endpoint: subscription.endpoint });
    } catch {
      // El backend puede fallar: igualmente cancelamos la suscripcion local.
    }
    await subscription.unsubscribe();
  } catch {
    // Sin SW listo o sin permisos: nada que cancelar.
  }
}
