// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: bag, checkout, confirmation, wishlist and order tracking. */
const PRIVATE_PAGES = /\/(cart|checkout|confirmation|account|wishlist|track)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/lelap-homewear/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4418, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
