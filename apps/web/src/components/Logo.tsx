import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";

/** Isotipo de marca + wordmark. `size` = lado del isotipo en px (def. 96). */
export function Logo({ className, size = 96 }: { className?: string; size?: number }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("text-center", className)}>
      {/* Isotipo (boveda + mira + aros); Identidad-Visual §Logo, asset diseno/assets/logo-v1.png. */}
      <div className="relative mx-auto mb-4" style={{ width: size, height: size }}>
        {/* Halo laton: da cuerpo y "calor" al emblema sobre el carbon. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-primary/20 blur-2xl"
        />
        <motion.img
          src="/logo.png"
          alt=""
          aria-hidden
          width={size}
          height={size}
          style={{ width: size, height: size }}
          className="relative object-contain motion-safe:animate-float"
          initial={reduce ? false : { opacity: 0, scale: 0.86, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight">
        <span className="block text-foreground">{t("ui.marca.wordmarkL1")}</span>
        <span className="block text-gold motion-safe:animate-shimmer">
          {t("ui.marca.wordmarkL2")}
        </span>
      </h1>
    </div>
  );
}
