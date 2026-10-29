import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mt } from "./mock";

/** Barra superior de las maquetas: vuelve al índice y rotula la pantalla. */
export function MockTopBar({ title }: { title: string }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between gap-2">
      <Button variant="ghost" size="sm" onClick={() => navigate("/mockups")}>
        <ChevronLeft aria-hidden />
        {mt("Maquetas", "Mockups")}
      </Button>
      <span className="rounded-full border border-border bg-card/70 px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {title}
      </span>
    </div>
  );
}
