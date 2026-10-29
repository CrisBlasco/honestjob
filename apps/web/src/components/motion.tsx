import { type Variants, motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Primitivas de movimiento de la marca (Framer Motion). Elegantes y contenidas:
 * entradas suaves con un leve ascenso, nunca rebotes ni parpadeos.
 * Todas respetan `prefers-reduced-motion` (Identidad-Visual §Accesibilidad): si el
 * usuario pide menos movimiento, el contenido aparece ya colocado, sin transicion.
 */

const EASE = [0.22, 1, 0.36, 1] as const; // ease-out expresivo ("heist", sin rebote)

/** Transicion de entrada de una pantalla completa: fundido + ascenso sutil. */
export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Revela un elemento con un retardo opcional (para escalonar piezas de una hero). */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const staggerChild: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

/** Contenedor que escalona la entrada de sus hijos `StaggerItem`. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial={reduce ? false : "hidden"}
      animate="show"
    >
      {children}
    </motion.div>
  );
}

/** Hijo de `Stagger`. Tambien sirve suelto como item de lista con `layout`. */
export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}
