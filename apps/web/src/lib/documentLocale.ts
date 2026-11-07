import { getLocale, t } from "./i18n";

/** Manifest de la PWA en inglés; lo emite el build (vite.config.ts) junto al base en español. */
export const ENGLISH_MANIFEST_FILE = "manifest.en.webmanifest";

/** index.html es estático y en español: alinea la description y el manifest con el locale resuelto. */
export function localizeDocumentHead(doc: Document = document): void {
  doc.querySelector('meta[name="description"]')?.setAttribute("content", t("ui.landing.promesa"));
  if (getLocale() === "en") {
    doc.querySelector('link[rel="manifest"]')?.setAttribute("href", `/${ENGLISH_MANIFEST_FILE}`);
  }
}
