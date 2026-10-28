import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Mezcla clases de Tailwind resolviendo conflictos (patron estandar de shadcn/ui). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
