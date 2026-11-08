import { Toaster } from "@/components/ui/sonner";
import { localizeDocumentHead } from "@/lib/documentLocale";
import { resolveLocale, setLocale } from "@/lib/i18n";
import { setupServiceWorkerUpdates } from "@/lib/swUpdate";
import { AuthProvider } from "@/providers/AuthProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

// Resolvemos el locale UNA vez al arrancar (es* -> ES, resto -> EN; sin selector en el MVP).
setLocale(resolveLocale(navigator.language));
localizeDocumentHead();
// Tras un despliegue, cambia a la versión nueva en cuanto el SW nuevo toma el control (ver swUpdate.ts).
setupServiceWorkerUpdates();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000,
    },
  },
});

const root = document.getElementById("root");
if (!root) throw new Error("No se encontró el elemento #root");

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
