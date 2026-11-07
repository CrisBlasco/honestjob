import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ENGLISH_MANIFEST_FILE, localizeDocumentHead } from "./documentLocale";
import { setLocale, t } from "./i18n";

const description = () => document.querySelector('meta[name="description"]');
const manifest = () => document.querySelector('link[rel="manifest"]');

beforeEach(() => {
  document.head.innerHTML = `
    <meta name="description" content="Una banda. Un botín. Ningún amigo." />
    <link rel="manifest" href="/manifest.webmanifest" />
  `;
});

afterEach(() => {
  document.head.innerHTML = "";
  setLocale("es");
});

describe("localizeDocumentHead", () => {
  it("en inglés usa la description y el manifest en inglés", () => {
    setLocale("en");
    localizeDocumentHead();
    expect(description()?.getAttribute("content")).toBe(t("ui.landing.promesa"));
    expect(description()?.getAttribute("content")).toBe("One crew. One haul. No friends.");
    expect(manifest()?.getAttribute("href")).toBe(`/${ENGLISH_MANIFEST_FILE}`);
  });

  it("en español mantiene la description y el manifest base", () => {
    setLocale("es");
    localizeDocumentHead();
    expect(description()?.getAttribute("content")).toBe("Una banda. Un botín. Ningún amigo.");
    expect(manifest()?.getAttribute("href")).toBe("/manifest.webmanifest");
  });

  it("no falla si no hay manifest enlazado (en dev el plugin no lo inyecta)", () => {
    manifest()?.remove();
    setLocale("en");
    expect(() => localizeDocumentHead()).not.toThrow();
  });
});
