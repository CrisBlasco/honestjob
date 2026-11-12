import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// Por defecto, el dispositivo de test ya ha jugado sus partidas de aprendizaje: sin tarjetas de entrada a
// fase ni ayudas abiertas solas (tapan la pantalla). Se re-siembra también tras `localStorage.clear()`. Los
// tests de esas ayudas quitan la clave con `localStorage.removeItem(LEARNING_KEY)`.
const LEARNING_KEY = "ahj.learning.rooms";
const seedVeteran = () => localStorage.setItem(LEARNING_KEY, JSON.stringify(["VET1", "VET2"]));
const originalClear = Storage.prototype.clear;
Storage.prototype.clear = function clear(this: Storage) {
  originalClear.call(this);
  if (this === localStorage) seedVeteran();
};
beforeEach(() => {
  seedVeteran();
});

// jsdom no implementa matchMedia (lo usan algunos primitivos de UI).
if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

// Radix Select / otros usan estas APIs de puntero no presentes en jsdom.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
}
if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = () => {};
}
if (!Element.prototype.releasePointerCapture) {
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// Radix usa ResizeObserver (ausente en jsdom).
if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
