// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: checkout, confirmation and the visitor's own planner and saved trips. */
const PRIVATE_PAGES = /\/(cart|checkout|confirmation|account|planner|wishlist)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/jelajah-trips/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4407, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
