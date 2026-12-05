/**
 * Time-boxed deals with fixed start and end times in WIB (UTC+7). Pages render
 * the state at build time and a client script re-checks it against the
 * visitor's clock, so an ended deal never shows a price that is no longer valid.
 */
export interface Deal {
	slug: string;
	title: string;
	/** Rupiah taken off every variant while the deal is live. */
	discount: number;
	starts: string;
	ends: string;
	/** Units set aside for the deal, shown honestly as a cap. */
	cap: number;
	note: string;
}

export const DEALS: Deal[] = [
	{
		slug: "nyala-pulse-buds-pro",
		title: "12.12 Audio Week",
		discount: 300_000,
		starts: "2026-12-01T00:00:00+07:00",
		ends: "2026-12-12T23:59:00+07:00",
		cap: 400,
		note: "All three colours, including the Lime Edition when it is back in stock",
	},
	{
		slug: "ombak-tide-speaker",
		title: "12.12 Audio Week",
		discount: 250_000,
		starts: "2026-12-01T00:00:00+07:00",
		ends: "2026-12-12T23:59:00+07:00",
		cap: 250,
		note: "Charcoal and Lagoon",
	},
	{
		slug: "nyala-aura-anc",
		title: "Holiday travel",
		discount: 500_000,
		starts: "2026-12-04T00:00:00+07:00",
		ends: "2026-12-14T23:59:00+07:00",
		cap: 150,
		note: "Graphite and Sand, travel case included as standard",
	},
	{
		slug: "kilat-band-5",
		title: "New year, new routine",
		discount: 100_000,
		starts: "2026-12-01T00:00:00+07:00",
		ends: "2026-12-20T23:59:00+07:00",
		cap: 600,
		note: "Black and Lime; Ocean is sold out",
	},
	{
		slug: "kilat-keys75",
		title: "Desk upgrade",
		discount: 200_000,
		starts: "2026-12-01T00:00:00+07:00",
		ends: "2026-12-24T23:59:00+07:00",
		cap: 120,
		note: "Linear and tactile switches",
	},
	{
		slug: "nyala-volt-power-bank",
		title: "Year-end travel",
		discount: 100_000,
		starts: "2026-12-01T00:00:00+07:00",
		ends: "2026-12-31T23:59:00+07:00",
		cap: 800,
		note: "Both capacities and colours",
	},
	{
		slug: "nyala-sentinel-cam",
		title: "Safe holidays",
		discount: 150_000,
		starts: "2026-12-05T00:00:00+07:00",
		ends: "2026-12-31T23:59:00+07:00",
		cap: 200,
		note: "32 GB and 128 GB",
	},
	{
		slug: "nyala-glow-bulb",
		title: "Safe holidays",
		discount: 50_000,
		starts: "2026-12-05T00:00:00+07:00",
		ends: "2027-01-04T23:59:00+07:00",
		cap: 1000,
		note: "2-pack and 4-pack",
	},
	{
		slug: "ombak-studio-h1",
		title: "Creator week",
		discount: 300_000,
		starts: "2026-12-26T00:00:00+07:00",
		ends: "2027-01-02T23:59:00+07:00",
		cap: 100,
		note: "Announced ahead so you can plan; the price drops at 00:00 WIB on 26 December",
	},
	{
		slug: "kilat-cam-360",
		title: "Harbolnas 11.11",
		discount: 120_000,
		starts: "2026-11-11T00:00:00+07:00",
		ends: "2026-11-12T23:59:00+07:00",
		cap: 500,
		note: "Ended; listed so the price history stays visible",
	},
];

export type DealState = "upcoming" | "live" | "ended";

export function dealState(deal: Deal, now: Date = new Date()): DealState {
	const time = now.getTime();
	if (time < Date.parse(deal.starts)) return "upcoming";
	if (time > Date.parse(deal.ends)) return "ended";
	return "live";
}

/** The deal that applies to a product right now, if any. */
export function liveDeal(slug: string, now: Date = new Date()): Deal | undefined {
	return DEALS.find((deal) => deal.slug === slug && dealState(deal, now) === "live");
}

/** The next deal for a product that is live or still to come. */
export function currentOrNextDeal(slug: string, now: Date = new Date()): Deal | undefined {
	return DEALS.filter((deal) => deal.slug === slug && dealState(deal, now) !== "ended").sort(
		(a, b) => Date.parse(a.starts) - Date.parse(b.starts),
	)[0];
}

const WIB = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Asia/Jakarta",
	day: "numeric",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

const WIB_DATE = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" });

/** "12 Dec 2026, 23:59 WIB" */
export function formatWib(iso: string): string {
	return `${WIB.format(new Date(iso))} WIB`;
}

export function formatWibDate(iso: string): string {
	return WIB_DATE.format(new Date(iso));
}
