// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: the reservation confirmation (and any future cart, checkout or account page). */
const PRIVATE_PAGES = /\/(reserve\/confirmation|cart|checkout|account)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/arang-dining/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4409, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
