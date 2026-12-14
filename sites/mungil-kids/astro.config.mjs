// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: bag, checkout, payment, confirmation, tracking, wishlist and search results. */
const PRIVATE_PAGES = /\/(cart|checkout|confirmation|account|track|wishlist|search)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/mungil-kids/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4420, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
