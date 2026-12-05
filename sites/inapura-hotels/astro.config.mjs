// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: booking, confirmation and the visitor's own trips. */
const PRIVATE_PAGES = /\/(booking|trips|cart|checkout|confirmation|account)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/inapura-hotels/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4406, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
