import { useEffect, useState } from "react";

/**
 * Reloj de pared que re-renderiza cada `intervalMs` (por defecto 1 s) para refrescar countdowns.
 * Se detiene si `active` es false (p. ej. no hay deadline que mostrar).
 */
export function useNow(active = true, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs]);
  return now;
}
