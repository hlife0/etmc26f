// @ts-check

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import pagefind from "astro-pagefind";
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import icon from "astro-icon";

// This is the static archive of the ETMC 2026 website: every page is built to
// plain HTML in dist/, with no server and no database, so it can be hosted on
// any static host (GitHub Pages, Cloudflare Pages, Netlify, a university web
// server...) and keeps working without anything of ours running.
//
// SITE_URL is the public address (used for canonical links and social
// previews) and BASE_PATH the folder it is served from, e.g. "/etmc-2026/" on
// GitHub Pages. The workflow in .github/workflows/pages.yml sets both.
const site = process.env.SITE_URL || "http://localhost:4321";
const base = process.env.BASE_PATH || "/";

// https://astro.build/config
export default defineConfig({
  site,
  base,
  trailingSlash: "ignore",
  integrations: [mdx(), sitemap(), pagefind(), icon()],

  vite: {
    plugins: [tailwindcss()],
  },
});
