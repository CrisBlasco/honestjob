import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getPushPermissionState,
  pushSupported,
  subscribeToPush,
  unsubscribeFromPush,
  urlBase64ToUint8Array,
} from "./push";

// Mock del cliente API (mismo patron que useRoom.test.tsx).
const pushKey = vi.fn();
const pushSubscribe = vi.fn();
const pushUnsubscribe = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      pushKey: (...a: unknown[]) => pushKey(...a),
      pushSubscribe: (...a: unknown[]) => pushSubscribe(...a),
      pushUnsubscribe: (...a: unknown[]) => pushUnsubscribe(...a),
    },
  };
});

// --- Mocks del entorno de navegador (jsdom no trae SW/Push/Notification) ---
const subscribeMock = vi.fn();
const getSubscriptionMock = vi.fn();
const unsubscribeMock = vi.fn();
const requestPermissionMock = vi.fn();

function installPushEnv(opts?: { permission?: NotificationPermission }) {
  const registration = {
    pushManager: {
      subscribe: subscribeMock,
      getSubscription: getSubscriptionMock,
    },
  };
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { ready: Promise.resolve(registration) },
  });
  // @ts-expect-error jsdom no define PushManager
  window.PushManager = class {};
  // @ts-expect-error mock minimo de Notification
  window.Notification = {
    permission: opts?.permission ?? "default",
    requestPermission: requestPermissionMock,
  };
  // `Notification` global (push.ts usa `Notification.permission`).
  (globalThis as { Notification?: unknown }).Notification = window.Notification;
}

function uninstallPushEnv() {
  // `delete` para que `'serviceWorker' in navigator` / `'PushManager' in window` sean false.
  Reflect.deleteProperty(navigator, "serviceWorker");
  Reflect.deleteProperty(window, "PushManager");
  Reflect.deleteProperty(window, "Notification");
  Reflect.deleteProperty(globalThis, "Notification");
}

beforeEach(() => {
  pushKey.mockReset();
  pushSubscribe.mockReset();
  pushUnsubscribe.mockReset();
  subscribeMock.mockReset();
  getSubscriptionMock.mockReset();
  unsubscribeMock.mockReset();
  requestPermissionMock.mockReset();
});

afterEach(() => {
  uninstallPushEnv();
  vi.clearAllMocks();
});

describe("pushSupported", () => {
  it("es false si falta PushManager/Notification", () => {
    uninstallPushEnv();
    expect(pushSupported()).toBe(false);
  });

  it("es true con SW + PushManager + Notification", () => {
    installPushEnv();
    expect(pushSupported()).toBe(true);
  });
});

describe("urlBase64ToUint8Array", () => {
  it("decodifica base64url a bytes (con padding y - _ sustituidos)", () => {
    // "AQID" (base64 estandar) = bytes [1,2,3].
    const bytes = urlBase64ToUint8Array("AQID");
    expect(Array.from(bytes)).toEqual([1, 2, 3]);
  });

  it("acepta alfabeto url-safe y longitud sin padding", () => {
    // base64url de 0xfb,0xff,0xfe -> "-__-" ; el helper debe reponer padding.
    const bytes = urlBase64ToUint8Array("-__-");
    expect(Array.from(bytes)).toEqual([251, 255, 254]);
  });
});

describe("subscribeToPush", () => {
  it("con permiso concedido: se suscribe y hace POST subscribe con endpoint/keys", async () => {
    installPushEnv();
    pushKey.mockResolvedValue({ publicKey: "AQID" });
    requestPermissionMock.mockResolvedValue("granted");
    getSubscriptionMock.mockResolvedValue(null);
    subscribeMock.mockResolvedValue({
      toJSON: () => ({
        endpoint: "https://push.example/abc",
        keys: { p256dh: "KEY_P", auth: "KEY_A" },
      }),
    });
    pushSubscribe.mockResolvedValue({ ok: true });

    const ok = await subscribeToPush();

    expect(ok).toBe(true);
    expect(subscribeMock).toHaveBeenCalledWith(expect.objectContaining({ userVisibleOnly: true }));
    expect(pushSubscribe).toHaveBeenCalledWith({
      endpoint: "https://push.example/abc",
      keys: { p256dh: "KEY_P", auth: "KEY_A" },
    });
  });

  it("con permiso denegado: no se suscribe ni postea", async () => {
    installPushEnv();
    pushKey.mockResolvedValue({ publicKey: "AQID" });
    requestPermissionMock.mockResolvedValue("denied");

    const ok = await subscribeToPush();

    expect(ok).toBe(false);
    expect(subscribeMock).not.toHaveBeenCalled();
    expect(pushSubscribe).not.toHaveBeenCalled();
  });

  it("si el server no tiene clave (publicKey null): no pide permiso ni postea", async () => {
    installPushEnv();
    pushKey.mockResolvedValue({ publicKey: null });

    const ok = await subscribeToPush();

    expect(ok).toBe(false);
    expect(requestPermissionMock).not.toHaveBeenCalled();
    expect(pushSubscribe).not.toHaveBeenCalled();
  });

  it("si el push no esta soportado: no-op false", async () => {
    uninstallPushEnv();
    const ok = await subscribeToPush();
    expect(ok).toBe(false);
    expect(pushKey).not.toHaveBeenCalled();
  });
});

describe("unsubscribeFromPush", () => {
  it("si hay suscripcion: POST unsubscribe con su endpoint y la cancela", async () => {
    installPushEnv();
    getSubscriptionMock.mockResolvedValue({
      endpoint: "https://push.example/abc",
      unsubscribe: unsubscribeMock,
    });
    pushUnsubscribe.mockResolvedValue({ ok: true });

    await unsubscribeFromPush();

    expect(pushUnsubscribe).toHaveBeenCalledWith({ endpoint: "https://push.example/abc" });
    expect(unsubscribeMock).toHaveBeenCalled();
  });

  it("si no hay suscripcion: no postea", async () => {
    installPushEnv();
    getSubscriptionMock.mockResolvedValue(null);

    await unsubscribeFromPush();

    expect(pushUnsubscribe).not.toHaveBeenCalled();
  });

  it("no lanza aunque el backend falle (cancela igualmente en el navegador)", async () => {
    installPushEnv();
    getSubscriptionMock.mockResolvedValue({
      endpoint: "https://push.example/abc",
      unsubscribe: unsubscribeMock,
    });
    pushUnsubscribe.mockRejectedValue(new Error("boom"));

    await expect(unsubscribeFromPush()).resolves.toBeUndefined();
    expect(unsubscribeMock).toHaveBeenCalled();
  });
});

describe("getPushPermissionState", () => {
  it("refleja permiso y si ya hay suscripcion", async () => {
    installPushEnv({ permission: "granted" });
    getSubscriptionMock.mockResolvedValue({ endpoint: "x" });

    const state = await getPushPermissionState();

    expect(state).toEqual({ supported: true, permission: "granted", subscribed: true });
  });

  it("no soportado -> supported false", async () => {
    uninstallPushEnv();
    const state = await getPushPermissionState();
    expect(state).toEqual({ supported: false, permission: null, subscribed: false });
  });
});
