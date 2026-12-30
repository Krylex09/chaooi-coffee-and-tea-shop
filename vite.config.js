import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["images/logos/logo.png"],
      manifest: {
        name: "Chao oi. Coffee & Tea",
        short_name: "Chao oi.",
        description: "Đặt cà phê, matcha, trà trái cây & bánh ngọt tại Chao oi.",
        theme_color: "#782f13",
        background_color: "#fbf3e5",
        display: "standalone",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/images/logos/logo.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/images/logos/logo.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api/]
      }
    })
  ],
  base: "/"
});