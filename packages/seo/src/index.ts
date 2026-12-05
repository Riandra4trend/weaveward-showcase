/// <reference types="astro/client" />

/**
 * Shared search and AI discovery plumbing for every showcase site.
 *
 * Every site is deployed under a base path (for example
 * `/weaveward-showcase/kirana-atelier/` on GitHub Pages), so internal links,
 * canonical URLs, JSON-LD identifiers, the sitemap, robots.txt and llms.txt
 * must all go through `href` or `absoluteUrl` instead of hand-written paths.
 */

export type JsonLdNode = Record<string, unknown>;

const RAW_BASE: string = import.meta.env.BASE_URL ?? "/";

/** The deploy base path, always with a trailing slash. */
export const BASE: string = RAW_BASE.endsWith("/") ? RAW_BASE : `${RAW_BASE}/`;

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i;

/** A site-relative link that respects the base path: `href("/shop/")`. */
export function href(path = "/"): string {
	if (EXTERNAL.test(path)) return path;
	if (path.startsWith(BASE) && BASE !== "/") return path;
	return `${BASE}${path.replace(/^\/+/, "")}`;
}

/** An absolute URL for canonical links, sitemaps, llms.txt and JSON-LD. */
export function absoluteUrl(path = "/", site: string | URL | undefined = import.meta.env.SITE): string {
	if (/^https?:\/\//i.test(path)) return path;
	if (!site) throw new Error("Set `site` in astro.config.mjs to build absolute URLs");
	return new URL(href(path), site).href;
}

/** A stable JSON-LD `@id`, for example `nodeId("/", "organization")`. */
export function nodeId(path: string, fragment: string): string {
	return `${absoluteUrl(path)}#${fragment}`;
}

/** Wraps graph nodes in one JSON-LD document. */
export function jsonLdGraph(nodes: readonly JsonLdNode[]): JsonLdNode {
	return { "@context": "https://schema.org", "@graph": nodes };
}

/** Serialises JSON-LD so it can never close the surrounding script element. */
export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data)
		.replace(/</g, "\\u003c")
		.replace(/>/g, "\\u003e")
		.replace(/&/g, "\\u0026")
		.replace(/\u2028/g, "\\u2028")
		.replace(/\u2029/g, "\\u2029");
}

export interface PostalAddressInput {
	streetAddress?: string;
	addressLocality: string;
	addressRegion?: string;
	postalCode?: string;
	addressCountry?: string;
}

export function postalAddress(address: PostalAddressInput): JsonLdNode {
	return { "@type": "PostalAddress", addressCountry: "ID", ...address };
}

export interface OrganizationInput {
	/** A schema.org type such as `Organization`, `ClothingStore`, `Dentist` or `Restaurant`. */
	type?: string | string[];
	name: string;
	description?: string;
	logo?: string;
	image?: string | string[];
	email?: string;
	telephone?: string;
	address?: PostalAddressInput;
	sameAs?: string[];
	extra?: JsonLdNode;
}

export function organizationNode(input: OrganizationInput): JsonLdNode {
	const { type = "Organization", name, description, logo, image, email, telephone, address, sameAs, extra } = input;
	return compact({
		"@type": type,
		"@id": nodeId("/", "organization"),
		name,
		url: absoluteUrl("/"),
		description,
		logo: logo ? absoluteUrl(logo) : undefined,
		image: image === undefined ? undefined : (Array.isArray(image) ? image : [image]).map((src) => absoluteUrl(src)),
		email,
		telephone,
		address: address ? postalAddress(address) : undefined,
		sameAs,
		...extra,
	});
}

export interface WebSiteInput {
	name: string;
	description?: string;
	inLanguage?: string;
	/** A search results path with `{search_term_string}`, for example `/search/?q={search_term_string}`. */
	searchPath?: string;
}

export function websiteNode(input: WebSiteInput): JsonLdNode {
	const { name, description, inLanguage = "en-ID", searchPath } = input;
	return compact({
		"@type": "WebSite",
		"@id": nodeId("/", "website"),
		url: absoluteUrl("/"),
		name,
		description,
		inLanguage,
		publisher: { "@id": nodeId("/", "organization") },
		potentialAction: searchPath
			? {
					"@type": "SearchAction",
					target: { "@type": "EntryPoint", urlTemplate: absoluteUrl(searchPath) },
					"query-input": "required name=search_term_string",
				}
			: undefined,
	});
}

export interface WebPageInput {
	/** `WebPage`, `CollectionPage`, `ItemPage`, `AboutPage`, `ContactPage`, `FAQPage`, `CheckoutPage`, `SearchResultsPage` and so on. */
	type?: string | string[];
	path: string;
	name: string;
	description: string;
	/** Absolute or site-relative URL of the page's main image. */
	image?: string;
	/** The `@id` of the page's main entity, such as a product or a hotel. */
	mainEntity?: string;
	/** Adds a reference to the page's BreadcrumbList node. */
	hasBreadcrumb?: boolean;
	extra?: JsonLdNode;
}

export function webPageNode(input: WebPageInput): JsonLdNode {
	const { type = "WebPage", path, name, description, image, mainEntity, hasBreadcrumb, extra } = input;
	return compact({
		"@type": type,
		"@id": nodeId(path, "webpage"),
		url: absoluteUrl(path),
		name,
		description,
		inLanguage: "en-ID",
		isPartOf: { "@id": nodeId("/", "website") },
		primaryImageOfPage: image ? { "@type": "ImageObject", url: absoluteUrl(image) } : undefined,
		mainEntity: mainEntity ? { "@id": mainEntity } : undefined,
		breadcrumb: hasBreadcrumb ? { "@id": nodeId(path, "breadcrumb") } : undefined,
		...extra,
	});
}

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbNode(path: string, crumbs: readonly Crumb[]): JsonLdNode {
	return {
		"@type": "BreadcrumbList",
		"@id": nodeId(path, "breadcrumb"),
		itemListElement: crumbs.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: absoluteUrl(crumb.path),
		})),
	};
}

export interface FaqInput {
	question: string;
	answer: string;
}

export function faqNode(path: string, items: readonly FaqInput[]): JsonLdNode {
	return {
		"@type": "FAQPage",
		"@id": nodeId(path, "faq"),
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		})),
	};
}

export interface ListItemInput {
	name: string;
	path: string;
	image?: string;
}

export function itemListNode(path: string, items: readonly ListItemInput[], name?: string): JsonLdNode {
	return compact({
		"@type": "ItemList",
		"@id": nodeId(path, "itemlist"),
		name,
		numberOfItems: items.length,
		itemListElement: items.map((item, index) =>
			compact({
				"@type": "ListItem",
				position: index + 1,
				name: item.name,
				url: absoluteUrl(item.path),
				image: item.image ? absoluteUrl(item.image) : undefined,
			}),
		),
	});
}

export interface ReviewInput {
	author: string;
	rating: number;
	body: string;
	datePublished: string;
	title?: string;
}

export interface ProductInput {
	path: string;
	name: string;
	description: string;
	images: readonly string[];
	sku: string;
	brand: string;
	category?: string;
	price: number;
	currency?: string;
	availability?: "InStock" | "OutOfStock" | "PreOrder" | "LimitedAvailability" | "BackOrder";
	/** Use a date far enough ahead for the offer to stay valid, for example the end of next year. */
	priceValidUntil?: string;
	rating?: { value: number; count: number };
	reviews?: readonly ReviewInput[];
	extra?: JsonLdNode;
	offerExtra?: JsonLdNode;
}

export function productNode(input: ProductInput): JsonLdNode {
	const {
		path,
		name,
		description,
		images,
		sku,
		brand,
		category,
		price,
		currency = "IDR",
		availability = "InStock",
		priceValidUntil,
		rating,
		reviews,
		extra,
		offerExtra,
	} = input;
	return compact({
		"@type": "Product",
		"@id": nodeId(path, "product"),
		name,
		description,
		image: images.map((src) => absoluteUrl(src)),
		sku,
		category,
		brand: { "@type": "Brand", name: brand },
		offers: compact({
			"@type": "Offer",
			url: absoluteUrl(path),
			price: price.toFixed(0),
			priceCurrency: currency,
			availability: `https://schema.org/${availability}`,
			itemCondition: "https://schema.org/NewCondition",
			priceValidUntil,
			seller: { "@id": nodeId("/", "organization") },
			...offerExtra,
		}),
		aggregateRating: rating
			? { "@type": "AggregateRating", ratingValue: rating.value, reviewCount: rating.count, bestRating: 5, worstRating: 1 }
			: undefined,
		review: reviews?.map((review) =>
			compact({
				"@type": "Review",
				author: { "@type": "Person", name: review.author },
				datePublished: review.datePublished,
				name: review.title,
				reviewBody: review.body,
				reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
			}),
		),
		...extra,
	});
}

/* ---------- llms.txt ---------- */

export interface LlmsLink {
	title: string;
	path: string;
	description?: string;
}

export interface LlmsSection {
	title: string;
	links: readonly LlmsLink[];
}

export interface LlmsTxtInput {
	name: string;
	/** One or two sentences: what the business is and who it serves. */
	summary: string;
	/** Short paragraphs or facts an assistant should know before answering. */
	details?: readonly string[];
	sections: readonly LlmsSection[];
	/** Secondary links an assistant may skip when context is short. */
	optional?: readonly LlmsLink[];
}

function linkLine(link: LlmsLink): string {
	const description = link.description ? `: ${link.description}` : "";
	return `- [${link.title}](${absoluteUrl(link.path)})${description}`;
}

/** Renders `/llms.txt` following https://llmstxt.org. */
export function llmsTxt(input: LlmsTxtInput): string {
	const lines: string[] = [`# ${input.name}`, "", `> ${input.summary}`, ""];
	for (const detail of [...(input.details ?? []), DEMO_NOTICE]) lines.push(detail, "");
	for (const section of input.sections) {
		lines.push(`## ${section.title}`, "", ...section.links.map(linkLine), "");
	}
	if (input.optional?.length) lines.push("## Optional", "", ...input.optional.map(linkLine), "");
	lines.push(`Full text for assistants: ${absoluteUrl("/llms-full.txt")}`, "");
	return lines.join("\n");
}

export interface LlmsDocument {
	title: string;
	path: string;
	/** The page's content as Markdown, without navigation or footer. */
	markdown: string;
}

/** Renders `/llms-full.txt`: every public page's content in one Markdown file. */
export function llmsFullTxt(input: { name: string; summary: string; documents: readonly LlmsDocument[] }): string {
	const parts = [`# ${input.name}`, "", `> ${input.summary}`, "", DEMO_NOTICE, ""];
	for (const doc of input.documents) {
		parts.push("---", "", `## ${doc.title}`, "", `Source: ${absoluteUrl(doc.path)}`, "", doc.markdown.trim(), "");
	}
	return parts.join("\n");
}

/* ---------- robots.txt ---------- */

/** Search engines and AI assistants named explicitly, so the policy for each is unambiguous. */
export const AI_AND_SEARCH_CRAWLERS = [
	"Googlebot",
	"Bingbot",
	"Applebot",
	"Applebot-Extended",
	"Google-Extended",
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"ClaudeBot",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Perplexity-User",
	"Amazonbot",
	"DuckAssistBot",
	"meta-externalagent",
	"MistralAI-User",
	"CCBot",
] as const;

/** Renders `/robots.txt`; `disallow` takes site-relative paths such as `/cart/`. */
export function robotsTxt(options: { disallow?: readonly string[] } = {}): string {
	const rules = ["Allow: /", ...(options.disallow ?? []).map((path) => `Disallow: ${href(path)}`)];
	return [
		"User-agent: *",
		...rules,
		"",
		"# Search engines and AI assistants may read and cite every public page",
		...AI_AND_SEARCH_CRAWLERS.map((agent) => `User-agent: ${agent}`),
		...rules,
		"",
		`Sitemap: ${absoluteUrl("/sitemap-index.xml")}`,
		"",
	].join("\n");
}

/* ---------- responses and notices ---------- */

export const DEMO_NOTICE =
	"This is a Weaveward concept site. The brand, people, products, prices and reviews are fictional, and no order, booking or payment is processed.";

export function textResponse(body: string, contentType = "text/plain; charset=utf-8"): Response {
	return new Response(body, { headers: { "Content-Type": contentType } });
}

/** Formats Indonesian rupiah, for example `formatRupiah(1250000)` gives `Rp 1.250.000`. */
export function formatRupiah(value: number): string {
	return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

/* ---------- helpers ---------- */

/** Drops undefined and null fields so JSON-LD never carries empty properties. */
function compact(node: JsonLdNode): JsonLdNode {
	return Object.fromEntries(Object.entries(node).filter(([, value]) => value !== undefined && value !== null));
}
