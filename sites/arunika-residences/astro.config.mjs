// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: the visit booking confirmation is personal to one visitor. */
const PRIVATE_PAGES = /\/visit\/confirmation\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/arunika-residences/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4410, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
