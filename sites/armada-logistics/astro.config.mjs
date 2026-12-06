// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: the saved quote confirmation, plus any cart, checkout or account page. */
const PRIVATE_PAGES = /\/(quote\/confirmation|cart|checkout|account)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/armada-logistics/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4411, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
