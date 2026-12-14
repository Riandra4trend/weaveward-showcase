// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: carts, checkouts, payments, confirmations, wishlists and accounts. */
const PRIVATE_PAGES = /\/(cart|checkout|confirmation|account|wishlist)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/rayana-studio/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4417, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
