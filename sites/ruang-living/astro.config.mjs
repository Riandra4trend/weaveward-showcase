// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: carts, checkouts, confirmations and accounts. */
const PRIVATE_PAGES = /\/(cart|checkout|confirmation|account)\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/ruang-living/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: 4414, host: "127.0.0.1" },
	devToolbar: { enabled: false },
	// model-viewer must share this project's pinned three (0.183) instead of the
	// newer copy hoisted to the repository root for other projects.
	vite: { resolve: { dedupe: ["three"] }, build: { chunkSizeWarningLimit: 1200 } },
});
