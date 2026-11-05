import { copy, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { HelpCircle } from "lucide-react";
import { useState } from "react";

/**
 * Mini "cómo se juega" plegable, role-aware (diseno/Flujo §0). Para el slice de lobby,
 * la variante es `ayuda-lobby-todos` (no filtra secretos: el cliente nunca los recibe).
 */
export function HelpNote({ copyKey, className }: { copyKey: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const text = copy(copyKey, undefined, 0);
  return (
    <div className={cn("text-sm", className)}>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <HelpCircle className="h-4 w-4" aria-hidden />
        {t("ui.common.comoSeJuega")}
      </button>
      {open && (
        <p className="mt-2 rounded-md border border-border bg-muted/40 p-3 text-muted-foreground">
          {text}
        </p>
      )}
    </div>
  );
}
