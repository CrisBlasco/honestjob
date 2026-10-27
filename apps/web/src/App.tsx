import type { Phase } from "@repo/contract";

export function App() {
  // Importa un tipo del paquete compartido: así el front y el back hablan el mismo idioma.
  const phase: Phase = "lobby";

  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-950 text-amber-400">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Honor entre Ladrones</h1>
        <p className="text-neutral-400">Andamiaje listo · fase: {phase}</p>
      </div>
    </main>
  );
}
