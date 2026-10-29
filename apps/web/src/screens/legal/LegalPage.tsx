import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import type { LegalDoc } from "@/lib/legalContent";
import { useNavigate } from "react-router-dom";

/**
 * Pantalla generica para documentos legales (Politica de Privacidad / Terminos de Uso).
 * Renderiza el contenido bilingue (ya resuelto por locale) como texto: titulo, aviso de plantilla,
 * fecha de actualizacion y secciones con parrafos y vinetas. El contenido vive en lib/legalContent.ts.
 */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const navigate = useNavigate();
  return (
    <Screen className="max-w-2xl">
      <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate(-1)}>
        {t("ui.common.btnVolver")}
      </Button>

      <header className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-foreground">
          {doc.title}
        </h1>
        <p className="text-xs text-muted-foreground">{doc.lastUpdatedLabel}</p>
      </header>

      {/* Aviso visible: plantilla a revisar por un profesional antes de produccion. */}
      <div
        role="note"
        className="rounded-md border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-foreground"
      >
        {doc.draftNotice}
      </div>

      <div className="flex flex-col gap-6">
        {doc.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-2">
            <h2 className="font-display text-lg font-semibold text-foreground">
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </Screen>
  );
}
