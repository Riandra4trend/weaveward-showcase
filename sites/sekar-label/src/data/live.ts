/** The live-shopping schedule for the week of 14 to 20 December 2026. Hosts and drops are fictional. */

export interface Host {
	id: string;
	name: string;
	role: string;
	bio: string;
}

export const HOSTS: Host[] = [
	{ id: "rara", name: "Teh Rara", role: "Morning host", bio: "Styles one square five ways before your coffee is cold. Ten years of folding voal, three of them on camera." },
	{ id: "mila", name: "Kak Mila", role: "Afternoon host", bio: "Our print designer's sister and the voice of the motif stories. Brings the sketchbooks on screen." },
	{ id: "dinda", name: "Teh Dinda", role: "Evening host", bio: "Runs the 20.00 drops and the countdowns. Knows the stock of every colourway by heart." },
];

export type SessionKind = "Drop" | "Styling" | "Restock" | "Sekar Kecil";

export interface LiveSession {
	id: string;
	/** ISO start time in WIB. */
	start: string;
	minutes: number;
	kind: SessionKind;
	title: string;
	host: string;
	summary: string;
	/** Product slugs shown in the live. */
	products: string[];
	/** Channels the session streams on, as text labels. */
	channels: string[];
}

const CHANNELS = ["sekarlabel.example/live", "TikTok @sekarlabel.example", "Instagram Live"];

export const SESSIONS: LiveSession[] = [
	{ id: "1214-10", start: "2026-12-14T10:00:00+07:00", minutes: 90, kind: "Styling", title: "Five folds, one Polos square", host: "rara", summary: "Teh Rara shows five office-friendly folds with the 115 cm Polos voal, and answers sizing questions live.", products: ["polos-voal-square", "rajut-tube-inner"], channels: CHANNELS },
	{ id: "1214-15", start: "2026-12-14T15:00:00+07:00", minutes: 90, kind: "Styling", title: "Kebun Teh, from sketchbook to square", host: "mila", summary: "Kak Mila opens Nadia's Pangalengan sketchbook and pairs the Kebun Teh prints with the Daun Muda plisket.", products: ["kebun-teh-printed-pashmina", "daun-muda-plisket-pashmina", "embun-jersey-bergo"], channels: CHANNELS },
	{ id: "1214-20", start: "2026-12-14T20:00:00+07:00", minutes: 120, kind: "Drop", title: "Sulur brown last call", host: "dinda", summary: "The final six Sulur brown pashmina from the Kebun Teh run, with the live code for 10% off.", products: ["kebun-teh-printed-pashmina", "kebun-malam-printed-satin-square"], channels: CHANNELS },
	{ id: "1215-10", start: "2026-12-15T10:00:00+07:00", minutes: 90, kind: "Styling", title: "Instant bergo fitting room", host: "rara", summary: "Every bergo size on three different face shapes, so you can pick S, M, L or XL with confidence.", products: ["embun-jersey-bergo", "maryam-non-pet-bergo", "antem-voal-bergo"], channels: CHANNELS },
	{ id: "1215-15", start: "2026-12-15T15:00:00+07:00", minutes: 90, kind: "Restock", title: "Senja ceruty in four colours", host: "mila", summary: "Our bestselling ceruty pashmina restocked in dusty rose, mauve, cream and black.", products: ["senja-ceruty-babydoll-pashmina"], channels: CHANNELS },
	{ id: "1215-20", start: "2026-12-15T20:00:00+07:00", minutes: 120, kind: "Drop", title: "Melati Senja, final 40", host: "dinda", summary: "The last forty Melati Senja squares in rose and blush at the live drop price.", products: ["melati-senja-printed-voal-square", "melati-pagi-printed-voal-square"], channels: CHANNELS },
	{ id: "1216-10", start: "2026-12-16T10:00:00+07:00", minutes: 90, kind: "Styling", title: "Satin without slipping", host: "rara", summary: "Which inner holds which satin, tested live with the Kebun Malam and Polos satin squares.", products: ["polos-satin-square", "kebun-malam-printed-satin-square", "rajut-tube-inner"], channels: CHANNELS },
	{ id: "1216-15", start: "2026-12-16T15:00:00+07:00", minutes: 90, kind: "Sekar Kecil", title: "Sekar Kecil sizing clinic", host: "mila", summary: "Bring your daughter's head measurement: Kak Mila matches every age size and answers parents' questions.", products: ["sekar-kecil-jersey-bergo", "sekar-kecil-printed-voal-khimar"], channels: CHANNELS },
	{ id: "1216-20", start: "2026-12-16T20:00:00+07:00", minutes: 120, kind: "Drop", title: "Braga Warna, seven left", host: "dinda", summary: "The last seven Braga Warna satin squares from the October run, never reprinted.", products: ["braga-warna-printed-satin-square", "braga-tegel-printed-voal-square"], channels: CHANNELS },
	{ id: "1217-10", start: "2026-12-17T10:00:00+07:00", minutes: 90, kind: "Styling", title: "Pashmina for glasses wearers", host: "rara", summary: "Wraps that keep the arms of your glasses free, with the Bandana Ninja inner.", products: ["rayon-jersey-pashmina", "bandana-ninja-inner"], channels: CHANNELS },
	{ id: "1217-15", start: "2026-12-17T15:00:00+07:00", minutes: 90, kind: "Styling", title: "Export buyers hour", host: "mila", summary: "Reseller pricing, carton sizes and shipping to Riyadh and Doha, answered in English and Indonesian.", products: ["braga-marmer-printed-voal-square", "taman-sari-printed-voal-square"], channels: CHANNELS },
	{ id: "1217-20", start: "2026-12-17T20:00:00+07:00", minutes: 120, kind: "Drop", title: "Kerut crinkle in violet", host: "dinda", summary: "A small second run of the Kerut crinkle pashmina in violet, eight pieces only.", products: ["kerut-crinkle-pashmina"], channels: CHANNELS },
	{ id: "1218-10", start: "2026-12-18T10:00:00+07:00", minutes: 90, kind: "Styling", title: "Friday folds for the mosque", host: "rara", summary: "Simple, secure folds for Friday prayers with the Polos voal and Pashmina Instan Tali.", products: ["polos-voal-square", "pashmina-instan-tali"], channels: CHANNELS },
	{ id: "1218-20", start: "2026-12-18T20:00:00+07:00", minutes: 120, kind: "Drop", title: "Satin bergo in cocoa", host: "dinda", summary: "The Satin instant bergo returns in cocoa, champagne and mauve.", products: ["satin-instant-bergo", "polos-satin-square"], channels: CHANNELS },
	{ id: "1219-10", start: "2026-12-19T10:00:00+07:00", minutes: 90, kind: "Sekar Kecil", title: "Saturday with Sekar Kecil", host: "mila", summary: "Mothers and daughters from Sanggar Jahit Cigadung join the live to show how the girls' line is sewn.", products: ["sekar-kecil-two-tone-bergo", "sekar-kecil-embroidered-bergo"], channels: CHANNELS },
	{ id: "1219-20", start: "2026-12-19T20:00:00+07:00", minutes: 150, kind: "Drop", title: "Big Saturday drop: Polos black restock", host: "dinda", summary: "Polos voal in black is back, with every Kebun Teh colourway and the live code all evening.", products: ["polos-voal-square", "kebun-teh-printed-pashmina", "daun-muda-plisket-pashmina"], channels: CHANNELS },
	{ id: "1220-15", start: "2026-12-20T15:00:00+07:00", minutes: 90, kind: "Styling", title: "Year-end lookback", host: "mila", summary: "The team picks favourites from all three collections of 2026 and previews January.", products: ["taman-sari-printed-voal-square", "braga-marmer-printed-voal-square", "kebun-teh-printed-pashmina"], channels: CHANNELS },
];

export function hostById(id: string): Host | undefined {
	return HOSTS.find((host) => host.id === id);
}
