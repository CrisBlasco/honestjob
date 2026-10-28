import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Toaster global, tematizado con los tokens del sistema de diseno.
 * Siempre en modo oscuro (el MVP no tiene modo claro).
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-popover group-[.toaster]:text-popover-foreground group-[.toaster]:border-border group-[.toaster]:shadow-heist",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-secondary group-[.toast]:text-secondary-foreground",
          error: "group-[.toaster]:text-destructive",
        },
      }}
      {...props}
    />
  );
}
