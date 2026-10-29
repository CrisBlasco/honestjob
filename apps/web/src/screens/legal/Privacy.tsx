import { getLocale } from "@/lib/i18n";
import { getPrivacyDoc } from "@/lib/legalContent";
import { LegalPage } from "./LegalPage";

/** Politica de Privacidad (RGPD/LOPDGDD). Rutas /privacidad (es) y /privacy (en). */
export function Privacy() {
  return <LegalPage doc={getPrivacyDoc(getLocale())} />;
}
