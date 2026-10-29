/**
 * Telon de fondo de la marca: foco de luz calido, vinyeta y grano de pelicula.
 * Fijo detras de todo (z -1); el contenido de `Screen` va transparente por encima.
 * Todo vive en `.heist-backdrop` / `.heist-grain` (index.css) -> sin JS ni assets.
 */
export function Backdrop() {
  return <div className="heist-backdrop heist-grain" aria-hidden />;
}
