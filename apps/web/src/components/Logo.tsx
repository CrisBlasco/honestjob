import { cn } from "@/lib/utils";

/** Wordmark tipografico (isotipo pendiente de cablear desde assets de marca). */
export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      <div
        className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-md border-2 border-primary"
        aria-hidden
      >
        {/* Glifo nucleo: marco cuadrado + cuadrado interior (Identidad-Visual §Favicon). */}
        <div className="h-7 w-7 border-b-0 border-2 border-primary">
          <div className="m-1 h-3 w-3 bg-primary" />
        </div>
      </div>
      <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-foreground">
        Honor entre
        <br />
        <span className="text-primary">Ladrones</span>
      </h1>
    </div>
  );
}
