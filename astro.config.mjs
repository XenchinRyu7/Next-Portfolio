import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import path from "path";

// https://astro.build/config
export default defineConfig({
  site: "https://www.saefulrohman.dev",
  output: "server",
  adapter: vercel(),
  integrations: [
    react(),
    tailwind({
      configFile: "./tailwind.config.ts",
    }),
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          id: "id",
        },
      },
    }),
  ],
  vite: {
    envPrefix: ["PUBLIC_", "NEXT_PUBLIC_"],
    ssr: {
      noExternal: ["gsap"],
    },
    resolve: {
      alias: {
        "next/link": path.resolve("./src/shims/next-link.tsx"),
        "next/image": path.resolve("./src/shims/next-image.tsx"),
        "next/navigation": path.resolve("./src/shims/next-navigation.ts"),
        "next/dynamic": path.resolve("./src/shims/next-dynamic.tsx"),
      },
    },
  },
});
