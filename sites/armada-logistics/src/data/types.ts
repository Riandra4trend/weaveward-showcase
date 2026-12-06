import type { IconName } from "../lib/icons";

export type HubCode = "JKT" | "SUB" | "MKS" | "MDN" | "BPN" | "DJJ";

/** Quote modes. Project cargo is surveyed, so it is quoted by the project team instead. */
export type ModeKey = "sea-lcl" | "sea-fcl" | "truck-ltl" | "truck-ftl" | "air";

export type ServiceSlug = "sea-freight" | "trucking" | "air-cargo" | "warehousing-fulfilment" | "project-cargo";

export type PhotoKey =
	| "hero-port"
	| "port-cranes"
	| "ship-bow"
	| "ship-sea"
	| "port-night"
	| "container-yard"
	| "container-macro"
	| "truck-jakarta"
	| "truck-depot"
	| "truck-tunnel"
	| "truck-highway"
	| "air-loading"
	| "air-sunset"
	| "air-night"
	| "project-loader"
	| "mining-loader"
	| "energy-tanks"
	| "construction-rebar"
	| "wh-dock"
	| "wh-forklift"
	| "wh-aisle"
	| "wh-reach"
	| "wh-team"
	| "wh-shelves"
	| "harbour-loading"
	| "harbour-phinisi"
	| "worker-vest"
	| "safety-gear"
	| "parcel-sort"
	| "team-jakarta"
	| "dock-truck";

export interface Faq {
	question: string;
	answer: string;
}

export interface Fact {
	label: string;
	value: string;
}

export interface Hub {
	code: HubCode;
	city: string;
	name: string;
	port: string;
	airport: string;
	streetAddress: string;
	locality: string;
	region: string;
	postalCode: string;
	lat: number;
	lon: number;
	/** WIB, WITA or WIT. */
	timeZone: "WIB" | "WITA" | "WIT";
	/** Opening hours as plain text for the page. */
	hours: string;
	/** schema.org openingHoursSpecification input. */
	openingHours: { days: string[]; opens: string; closes: string }[];
	telephone: string;
	email: string;
	manager: string;
	services: string[];
	facilities: Fact[];
	note: string;
}

export interface City {
	id: string;
	name: string;
	province: string;
	island: "Java" | "Bali" | "Sumatra" | "Kalimantan" | "Sulawesi" | "Papua";
	hub: HubCode;
	lat: number;
	lon: number;
}

export interface Service {
	slug: ServiceSlug;
	/** Full name, for example "Sea freight". */
	name: string;
	/** Three-letter code used in data labels, for example "SEA". */
	code: string;
	icon: IconName;
	/** One line for cards and the nav, under 70 characters. */
	tagline: string;
	/** Meta description, 120 to 155 characters, prices or transit times in plain text where possible. */
	summary: string;
	/** Opening paragraph of the service page, two or three sentences. */
	intro: string;
	photo: PhotoKey;
	photoAlt: string;
	/** Second photo for the page body. */
	detailPhoto: PhotoKey;
	detailPhotoAlt: string;
	/** Four short facts shown near the top, for example { label: "Jakarta to Makassar", value: "4 to 5 days" }. */
	keyFacts: Fact[];
	/** What the service covers: four to six items. */
	covers: { title: string; body: string }[];
	/** Transit table heading and rows; the first column is the lane. */
	transit: { caption: string; columns: string[]; rows: string[][]; note: string };
	/** Documents needed: four to seven. */
	documents: { name: string; note: string }[];
	/** Cargo limits: four to seven. */
	limits: Fact[];
	faqs: Faq[];
	/** Quote tool mode the page's main button preselects; omitted for project cargo and warehousing. */
	quoteMode?: ModeKey;
}

export interface Industry {
	id: "fmcg" | "e-commerce" | "mining-energy" | "construction";
	name: string;
	icon: IconName;
	photo: PhotoKey;
	photoAlt: string;
	/** One line under the name. */
	tagline: string;
	/** Two or three sentences. */
	body: string;
	/** Three to four challenges with how Armada handles each. */
	solutions: { challenge: string; answer: string }[];
	services: ServiceSlug[];
	/** A short fictional example, written as a sample. */
	example: { title: string; body: string; figures: Fact[] };
}

export interface ArticleSection {
	heading: string;
	paragraphs: string[];
	/** Optional bullet list after the paragraphs. */
	list?: string[];
	/** Optional worked example shown as a mono data block. */
	example?: { title: string; lines: Fact[]; result: Fact };
}

export interface Article {
	slug: "lcl-or-fcl" | "volumetric-weight-explained" | "documents-for-inter-island-shipping";
	title: string;
	/** Meta description, 120 to 155 characters. */
	description: string;
	/** Kicker shown above the title, for example "Sea freight". */
	category: string;
	author: { name: string; role: string };
	datePublished: string;
	dateModified: string;
	readMinutes: number;
	photo: PhotoKey;
	photoAlt: string;
	/** Two sentence answer-first summary at the top. */
	keyTakeaway: string;
	sections: ArticleSection[];
	faqs: Faq[];
	related: ServiceSlug;
}

export interface Role {
	id: string;
	title: string;
	team: string;
	hub: HubCode;
	employmentType: "FULL_TIME" | "CONTRACTOR";
	/** Monthly gross salary range in rupiah. */
	salary: { min: number; max: number };
	datePosted: string;
	validThrough: string;
	summary: string;
	responsibilities: string[];
	requirements: string[];
	benefits: string[];
}
