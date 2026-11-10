import { describe, expect, it, vi } from "vitest";
import { setupServiceWorkerUpdates } from "./swUpdate";

/** Navigator + Document mínimos con un `serviceWorker` falso que deja disparar eventos. */
function fakeEnv(hasController: boolean) {
  const swTarget = new EventTarget();
  const update = vi.fn().mockResolvedValue(undefined);
  const serviceWorker = Object.assign(swTarget, {
    controller: hasController ? {} : null,
    getRegistration: vi.fn().mockResolvedValue({ update }),
  });
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible" });
  return {
    nav: { serviceWorker } as unknown as Navigator,
    doc: doc as unknown as Document,
    fire: (name: string) => swTarget.dispatchEvent(new Event(name)),
    show: () => doc.dispatchEvent(new Event("visibilitychange")),
    update,
  };
}

describe("setupServiceWorkerUpdates", () => {
  it("recarga UNA vez cuando un SW nuevo toma el control de una página ya controlada", () => {
    const env = fakeEnv(true);
    const reload = vi.fn();
    setupServiceWorkerUpdates(env.nav, env.doc, reload);
    env.fire("controllerchange");
    env.fire("controllerchange");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("no recarga en la primera instalación (no había SW controlando)", () => {
    const env = fakeEnv(false);
    const reload = vi.fn();
    setupServiceWorkerUpdates(env.nav, env.doc, reload);
    env.fire("controllerchange");
    expect(reload).not.toHaveBeenCalled();
  });

  it("al volver a la app comprueba si hay versión nueva", async () => {
    const env = fakeEnv(true);
    setupServiceWorkerUpdates(env.nav, env.doc, vi.fn());
    env.show();
    await vi.waitFor(() => expect(env.update).toHaveBeenCalled());
  });

  it("sin soporte de service worker no hace nada", () => {
    expect(() => setupServiceWorkerUpdates({} as Navigator, document, vi.fn())).not.toThrow();
  });
});
