import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],
  manifest: () => ({
    name: "SADA - Auditoria de Acessibilidade",
    description:
      "Audita acessibilidade de paginas web e gera sugestoes de correcao com IA.",
    version: "1.0.0",
    permissions: ["activeTab", "scripting", "storage", "sidePanel"],
    host_permissions: [
      "http://*/*",
      "https://*/*",
      "https://generativelanguage.googleapis.com/*",
    ],
    icons: {
      "16": "/icons/16.png",
      "48": "/icons/48.png",
      "128": "/icons/128.png",
    },
    action: {
      default_title: "SADA",
      default_icon: {
        "16": "/icons/16.png",
        "48": "/icons/48.png",
        "128": "/icons/128.png",
      },
    },
  }),
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
