import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Isotipo de marca + wordmark. `size` = lado del isotipo en px (def. 96). */
export function Logo({ className, size = 96 }: { className?: string; size?: number }) {
  return (
    <div className={cn("text-center", className)}>
      {/* Isotipo de marca (boveda + mira + aros); Identidad-Visual §Logo, asset diseno/assets/logo-v1.png. */}
      <img
        src="/logo.png"
        alt=""
        aria-hidden
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="mx-auto mb-4 object-contain"
      />
      <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-foreground">
        {t("ui.marca.wordmarkL1")}
        <br />
        <span className="text-primary">{t("ui.marca.wordmarkL2")}</span>
      </h1>
    </div>
  );
}
