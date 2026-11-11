import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { type ManifestOptions, VitePWA } from "vite-plugin-pwa";
import { ENGLISH_MANIFEST_FILE } from "./src/lib/documentLocale";
import { type Locale, setLocale, t } from "./src/lib/i18n";

// En dev, el backend (wrangler dev) corre en :8787. Proxyamos /auth y /room al Worker
// para que la cookie de sesion `hsid` viaje en el MISMO origen (sin CORS). En produccion,
// Pages + Workers comparten origen, asi que estas rutas resuelven directas.
const API_TARGET = process.env.VITE_DEV_API_TARGET ?? "http://localhost:8787";

// Las rutas /auth y /room son A LA VEZ rutas de la SPA (p. ej. /auth/verify, /room/:code) y
// endpoints del Worker. Una NAVEGACION de pagina (Accept: text/html) debe servir la SPA, que ya
// hace sus fetch de datos (Accept: */*, json) contra el Worker a traves del proxy. Por eso dejamos
// pasar a Vite (index.html) las navegaciones y proxyamos solo las llamadas de datos.
const serveSpaOnNavigation = (req: { headers: { accept?: string } }) =>
  (req.headers.accept ?? "").includes("text/html") ? "/index.html" : undefined;

// Última actualización de las maquetas (se muestra en /mockups): fecha del último commit que tocó las
// maquetas o las pantallas de juego que montan. Sin git (o sin historial), la hora del build.
function mockupsUpdatedAt(): string {
  try {
    const iso = execSync("git log -1 --format=%cI -- src/screens/mockups src/screens/game", {
      cwd: fileURLToPath(new URL(".", import.meta.url)),
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    if (iso) return iso;
  } catch {
    /* sin git: cae a la hora del build */
  }
  return new Date().toISOString();
}
process.env.VITE_MOCKUPS_UPDATED_AT ??= mockupsUpdatedAt();

// El tagline sale del diccionario de i18n para no duplicar el texto en la config.
const taglineIn = (locale: Locale) => {
  setLocale(locale);
  return t("ui.landing.promesa");
};

const manifest: Partial<ManifestOptions> = {
  name: "An Honest Job",
  short_name: "Honest Job",
  description: taglineIn("es"),
  lang: "es",
  theme_color: "#101313",
  background_color: "#101313",
  display: "standalone",
  orientation: "portrait",
  start_url: "/",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    {
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
};

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/auth": { target: API_TARGET, changeOrigin: true, bypass: serveSpaOnNavigation },
      // `ws: true`: el chat en vivo abre GET /room/:code/ws con Upgrade; el proxy debe pasar el
      // upgrade al Worker. Las navegaciones HTML y los fetch de datos siguen con el mismo bypass.
      "/room": { target: API_TARGET, changeOrigin: true, ws: true, bypass: serveSpaOnNavigation },
    },
  },
  plugins: [
    react(),
    VitePWA({
      // SW CUSTOM (injectManifest): necesitamos manejar `push`/`notificationclick`, que `generateSW`
      // no permite. El SW vive en src/sw.ts; Workbox le inyecta el manifest de precache en build.
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "autoUpdate",
      includeAssets: ["favicon-16.png", "favicon-32.png", "apple-touch-icon.png"],
      manifest,
      // Con injectManifest, el precache del shell se configura aqui (no en `workbox`). El SW custom
      // (src/sw.ts) hace `precacheAndRoute(self.__WB_MANIFEST)` y NO registra ninguna NavigationRoute,
      // asi que las navegaciones a /auth y /room NUNCA se sirven desde el precache (van a red).
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
      },
      // El push se prueba en build/produccion; en dev el SW custom queda desactivado.
      devOptions: { enabled: false },
    }),
    // Un manifest solo admite un idioma: emitimos otro en inglés (lo enlaza localizeDocumentHead).
    {
      name: "english-manifest",
      apply: "build",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: ENGLISH_MANIFEST_FILE,
          source: JSON.stringify({ ...manifest, description: taglineIn("en"), lang: "en" }),
        });
      },
    },
  ],
});
