#!/usr/bin/env node
// Creates an Astro site skeleton with the shared search and AI discovery
// plumbing already wired: SEO head, JSON-LD graph, sitemap, robots.txt,
// llms.txt, llms-full.txt and a 404 page.
//
//   node scripts/new-site.mjs <slug> "<Name>" "<Category>" <devPort>
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/projects.mjs";

const [slug, name, category, port] = process.argv.slice(2);
if (!slug || !name || !category || !port) {
	console.error('Usage: node scripts/new-site.mjs <slug> "<Name>" "<Category>" <devPort>');
	process.exit(2);
}

const dir = path.join(ROOT, "sites", slug);
if (existsSync(dir)) {
	console.error(`sites/${slug} already exists`);
	process.exit(1);
}

const files = {
	"package.json": `${JSON.stringify(
		{
			name: `@showcase/${slug}`,
			version: "0.1.0",
			private: true,
			type: "module",
			scripts: { dev: "astro dev", build: "astro build", preview: "astro preview", check: "astro check" },
			dependencies: { "@astrojs/sitemap": "^3.7.7", "@showcase/seo": "*", astro: "^7.4.14" },
			devDependencies: { "@astrojs/check": "^0.9.12", typescript: "^5.9.3" },
		},
		null,
		2,
	)}\n`,
	"astro.config.mjs": `// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

/** Pages that never belong in search: carts, checkouts, confirmations and accounts. */
const PRIVATE_PAGES = /\\/(cart|checkout|confirmation|account)\\//;

export default defineConfig({
	site: process.env.SITE_URL ?? "https://riandra4trend.github.io",
	base: process.env.BASE_PATH ?? "/weaveward-showcase/${slug}/",
	trailingSlash: "always",
	build: { format: "directory" },
	integrations: [sitemap({ filter: (page) => !PRIVATE_PAGES.test(page) })],
	server: { port: ${port}, host: "127.0.0.1" },
	devToolbar: { enabled: false },
});
`,
	"tsconfig.json": `${JSON.stringify(
		{ extends: "astro/tsconfigs/strict", include: [".astro/types.d.ts", "**/*"], exclude: ["dist"] },
		null,
		2,
	)}\n`,
	"showcase.json": `${JSON.stringify(
		{
			slug,
			name,
			kind: "site",
			category,
			tagline: "",
			summary: "",
			pages: [{ key: "home", name: "Home", path: "/", summary: "", jsonLd: ["Organization", "WebSite", "WebPage"] }],
		},
		null,
		2,
	)}\n`,
	"src/data/site.ts": `/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "${name}",
	description: "",
	/** The schema.org type of the business, for example ClothingStore, Dentist or TravelAgency. */
	schemaType: "Organization",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@${slug.split("-")[0]}.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0000 0000",
	address: {
		streetAddress: "",
		addressLocality: "Jakarta",
		addressRegion: "DKI Jakarta",
		postalCode: "",
	},
	themeColor: "#111111",
} as const;
`,
	"src/layouts/BaseLayout.astro": `---
import { href, type JsonLdNode, organizationNode, websiteNode } from "@showcase/seo";
import SeoHead from "@showcase/seo/SeoHead.astro";
import { SITE } from "../data/site";

interface Props {
	title: string;
	description: string;
	/** This page's graph nodes; the layout adds Organization and WebSite. */
	jsonLd?: JsonLdNode[];
	image?: string;
	imageAlt?: string;
	type?: "website" | "article" | "product";
	noindex?: boolean;
}

const { title, description, jsonLd = [], ...seo } = Astro.props;

const siteNodes: JsonLdNode[] = [
	organizationNode({
		type: SITE.schemaType,
		name: SITE.name,
		description: SITE.description,
		logo: "/favicon.svg",
		email: SITE.email,
		telephone: SITE.telephone,
		address: SITE.address,
	}),
	websiteNode({ name: SITE.name, description: SITE.description }),
];
---

<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<link rel="icon" type="image/svg+xml" href={href("/favicon.svg")} />
		<SeoHead
			title={title}
			description={description}
			siteName={SITE.name}
			jsonLd={[...siteNodes, ...jsonLd]}
			themeColor={SITE.themeColor}
			{...seo}
		/>
	</head>
	<body>
		<a class="skip-link" href="#main">Skip to content</a>
		<slot />
	</body>
</html>
`,
	"src/pages/index.astro": `---
import { webPageNode } from "@showcase/seo";
import BaseLayout from "../layouts/BaseLayout.astro";
import { SITE } from "../data/site";

const title = \`\${SITE.name}\`;
const description = SITE.description || "Replace this description.";
---

<BaseLayout title={title} description={description} jsonLd={[webPageNode({ path: "/", name: title, description })]}>
	<main id="main">
		<h1>{SITE.name}</h1>
	</main>
</BaseLayout>
`,
	"src/pages/404.astro": `---
import { href } from "@showcase/seo";
import BaseLayout from "../layouts/BaseLayout.astro";
---

<BaseLayout title="Page not found" description="The page you were looking for has moved or never existed." noindex>
	<main id="main">
		<h1>Page not found</h1>
		<p><a href={href("/")}>Back to the home page</a></p>
	</main>
</BaseLayout>
`,
	"src/pages/robots.txt.ts": `import { robotsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";

export const GET: APIRoute = () => textResponse(robotsTxt({ disallow: ["/cart/", "/checkout/"] }));
`,
	"src/pages/llms.txt.ts": `import { llmsTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsTxt({
			name: SITE.name,
			summary: SITE.description,
			sections: [{ title: "Pages", links: [{ title: "Home", path: "/" }] }],
		}),
	);
`,
	"src/pages/llms-full.txt.ts": `import { llmsFullTxt, textResponse } from "@showcase/seo";
import type { APIRoute } from "astro";
import { SITE } from "../data/site";

export const GET: APIRoute = () =>
	textResponse(
		llmsFullTxt({
			name: SITE.name,
			summary: SITE.description,
			documents: [{ title: "Home", path: "/", markdown: SITE.description }],
		}),
	);
`,
	"public/favicon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#111"/><text x="32" y="43" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#fff" text-anchor="middle">${name.slice(0, 1)}</text></svg>
`,
};

for (const [file, content] of Object.entries(files)) {
	const target = path.join(dir, file);
	mkdirSync(path.dirname(target), { recursive: true });
	writeFileSync(target, content);
}
console.log(`Created sites/${slug}`);
