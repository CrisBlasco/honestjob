import { getLocale } from "@/lib/i18n";
import { getTermsDoc } from "@/lib/legalContent";
import { LegalPage } from "./LegalPage";

/** Terminos de Uso. Rutas /terminos (es) y /terms (en). */
export function Terms() {
  return <LegalPage doc={getTermsDoc(getLocale())} />;
}
