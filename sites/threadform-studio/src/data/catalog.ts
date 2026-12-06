/** Garments, fabric weights, colours, print pricing, tiers and size charts. Every fact is fictional. */
import type { GarmentId, ZoneId } from "../scene/garment";

export type { GarmentId, ZoneId };
export type SizeId = "S" | "M" | "L" | "XL" | "XXL";
export type MethodId = "dtg" | "screen";

export const SIZES: SizeId[] = ["S", "M", "L", "XL", "XXL"];

export interface Weight {
	gsm: number;
	label: string;
	/** Base price for a blank in this weight, before print. */
	price: number;
	feel: string;
}

export interface GarmentType {
	id: GarmentId;
	name: string;
	short: string;
	fit: string;
	weights: Weight[];
	/** Flat measurements in cm per size: half chest, body length from the high point of the shoulder, sleeve. */
	chart: Record<SizeId, { chest: number; length: number; sleeve: number }>;
	/** Ease range in cm (garment chest minus body chest) that each fit preference aims for. */
	ease: { regular: number; relaxed: number };
	details: string[];
}

export const GARMENTS: GarmentType[] = [
	{
		id: "tee",
		name: "Classic Tee",
		short: "Tee",
		fit: "Regular fit, set-in sleeves, 2 cm rib collar",
		weights: [
			{ gsm: 240, label: "240 gsm Daily", price: 95000, feel: "Soft, structured, holds its shape after 50 washes" },
			{ gsm: 280, label: "280 gsm Heavy", price: 115000, feel: "Dense and dry-handed, the classic heavyweight drape" },
		],
		chart: {
			S: { chest: 50, length: 70, sleeve: 20 },
			M: { chest: 53, length: 72, sleeve: 21 },
			L: { chest: 56, length: 74, sleeve: 22 },
			XL: { chest: 59, length: 76, sleeve: 23 },
			XXL: { chest: 62, length: 78, sleeve: 24 },
		},
		ease: { regular: 8, relaxed: 14 },
		details: ["Combed cotton 30s yarn, single jersey", "Taped shoulders and twin-needle hems", "Pre-shrunk: under 3% after washing at 30 C"],
	},
	{
		id: "boxy",
		name: "Boxy Tee",
		short: "Boxy",
		fit: "Wide body, dropped shoulders, cropped 4 cm shorter",
		weights: [
			{ gsm: 240, label: "240 gsm Daily", price: 105000, feel: "Airy and wide, made for Bandung afternoons" },
			{ gsm: 280, label: "280 gsm Heavy", price: 125000, feel: "Stands away from the body for the true boxy line" },
		],
		chart: {
			S: { chest: 56, length: 64, sleeve: 21 },
			M: { chest: 59, length: 66, sleeve: 22 },
			L: { chest: 62, length: 68, sleeve: 23 },
			XL: { chest: 65, length: 70, sleeve: 24 },
			XXL: { chest: 68, length: 72, sleeve: 25 },
		},
		ease: { regular: 18, relaxed: 24 },
		details: ["Combed cotton 24s yarn, single jersey", "2.5 cm thick rib collar", "Side-seamed so it hangs straight"],
	},
	{
		id: "longsleeve",
		name: "Long Sleeve",
		short: "Long sleeve",
		fit: "Regular fit with 7 cm rib cuffs",
		weights: [
			{ gsm: 240, label: "240 gsm Daily", price: 125000, feel: "Light enough for air-conditioned offices" },
			{ gsm: 280, label: "280 gsm Heavy", price: 145000, feel: "Layering weight for Lembang mornings" },
		],
		chart: {
			S: { chest: 50, length: 70, sleeve: 60 },
			M: { chest: 53, length: 72, sleeve: 62 },
			L: { chest: 56, length: 74, sleeve: 63 },
			XL: { chest: 59, length: 76, sleeve: 64 },
			XXL: { chest: 62, length: 78, sleeve: 65 },
		},
		ease: { regular: 8, relaxed: 14 },
		details: ["Combed cotton 30s yarn, single jersey", "Rib cuffs that keep their snap", "Sleeve print zone runs down the forearm"],
	},
	{
		id: "hoodie",
		name: "Hoodie",
		short: "Hoodie",
		fit: "Relaxed fit, double-layer hood, kangaroo pocket",
		weights: [
			{ gsm: 280, label: "280 gsm Terry", price: 235000, feel: "French terry loops inside, breathable all year" },
			{ gsm: 330, label: "330 gsm Fleece", price: 265000, feel: "Brushed fleece inside for cold nights in Dago" },
		],
		chart: {
			S: { chest: 54, length: 68, sleeve: 60 },
			M: { chest: 57, length: 70, sleeve: 62 },
			L: { chest: 60, length: 72, sleeve: 63 },
			XL: { chest: 63, length: 74, sleeve: 64 },
			XXL: { chest: 66, length: 76, sleeve: 65 },
		},
		ease: { regular: 14, relaxed: 20 },
		details: ["Cotton face with 20% polyester back for stable prints", "Flat cotton drawcords with metal tips", "6 cm rib hem and cuffs"],
	},
];

export const garmentById = (id: GarmentId): GarmentType => GARMENTS.find((garment) => garment.id === id) ?? (GARMENTS[0] as GarmentType);

export interface FabricColor {
	id: string;
	name: string;
	hex: string;
	/** Marl colours get a fibre speckle in 3D. */
	heather?: boolean;
	/** Default ink for prints on this colour. */
	ink: string;
}

export const COLORS: FabricColor[] = [
	{ id: "arang", name: "Arang Black", hex: "#1a1a1a", ink: "#f2f1ec" },
	{ id: "kapas", name: "Kapas White", hex: "#f3f1ea", ink: "#0d0d0d" },
	{ id: "bone", name: "Bone", hex: "#e2d9c6", ink: "#0d0d0d" },
	{ id: "heather", name: "Heather Grey", hex: "#b4b3ae", heather: true, ink: "#0d0d0d" },
	{ id: "asap", name: "Asap Charcoal", hex: "#45464a", ink: "#f2f1ec" },
	{ id: "laut", name: "Laut Navy", hex: "#1f2a44", ink: "#f2f1ec" },
	{ id: "hutan", name: "Hutan Green", hex: "#2f4a37", ink: "#f2f1ec" },
	{ id: "bata", name: "Bata Red", hex: "#8c2f24", ink: "#f2f1ec" },
	{ id: "blaze", name: "Blaze Orange", hex: "#ff4f1f", ink: "#0d0d0d" },
	{ id: "pasir", name: "Pasir Sand", hex: "#c8ad86", ink: "#0d0d0d" },
];

export const colorById = (id: string): FabricColor => COLORS.find((color) => color.id === id) ?? (COLORS[0] as FabricColor);

/** Ink swatches offered for graphics and text. */
export const INKS = [
	{ name: "Ink black", hex: "#0d0d0d" },
	{ name: "Off-white", hex: "#f2f1ec" },
	{ name: "Electric orange", hex: "#ff4f1f" },
	{ name: "Kunyit yellow", hex: "#f4c430" },
	{ name: "Pandan green", hex: "#3fa34d" },
	{ name: "Biru blue", hex: "#2f5bea" },
];

export interface PrintMethod {
	id: MethodId;
	name: string;
	/** Minimum pieces per design. */
	minimum: number;
	/** Price per piece for each print zone. */
	zone: Record<ZoneId, number>;
	leadDays: string;
	note: string;
}

export const METHODS: PrintMethod[] = [
	{
		id: "dtg",
		name: "DTG print",
		minimum: 1,
		zone: { front: 45000, back: 55000, sleeve: 20000 },
		leadDays: "3 to 5 working days",
		note: "Direct to garment with water-based inks: full colour and photos, no minimum, soft hand feel",
	},
	{
		id: "screen",
		name: "Screen print",
		minimum: 24,
		zone: { front: 26000, back: 30000, sleeve: 14000 },
		leadDays: "7 to 10 working days",
		note: "Plastisol screen print in up to 4 spot colours: punchy, durable and cheaper from 24 pieces per design",
	},
];

export const methodById = (id: MethodId): PrintMethod => METHODS.find((method) => method.id === id) ?? (METHODS[0] as PrintMethod);

export const ZONES: { id: ZoneId; name: string; view: "front" | "back" | "side" }[] = [
	{ id: "front", name: "Front", view: "front" },
	{ id: "back", name: "Back", view: "back" },
	{ id: "sleeve", name: "Left sleeve", view: "side" },
];

/** Price tiers on the total pieces of one design; the discount applies to blank plus print. */
export const TIERS = [
	{ min: 1, max: 11, off: 0, label: "1 to 11 pcs" },
	{ min: 12, max: 23, off: 0.1, label: "12 to 23 pcs" },
	{ min: 24, max: 47, off: 0.17, label: "24 to 47 pcs" },
	{ min: 48, max: Number.POSITIVE_INFINITY, off: 0.25, label: "48+ pcs" },
] as const;

export const XXL_SURCHARGE = 10000;

export const tierFor = (quantity: number) => [...TIERS].reverse().find((tier) => quantity >= tier.min) ?? TIERS[0];

export interface PriceInput {
	garment: GarmentId;
	weight: number;
	method: MethodId;
	zones: ZoneId[];
	sizes: Record<SizeId, number>;
}

export interface PriceQuote {
	quantity: number;
	tier: (typeof TIERS)[number];
	/** Per piece before the tier discount, without the XXL surcharge. */
	listUnit: number;
	unit: number;
	xxl: number;
	total: number;
	savings: number;
	next?: { tier: (typeof TIERS)[number]; needed: number; unit: number };
	/** Screen print is unavailable below its minimum. */
	belowMinimum: boolean;
}

const roundTo500 = (value: number) => Math.round(value / 500) * 500;

export function quote(input: PriceInput): PriceQuote {
	const garment = garmentById(input.garment);
	const weight = garment.weights.find((w) => w.gsm === input.weight) ?? (garment.weights[0] as Weight);
	const method = methodById(input.method);
	const print = input.zones.reduce((sum, zone) => sum + method.zone[zone], 0);
	const listUnit = weight.price + print;
	const quantity = SIZES.reduce((sum, size) => sum + (input.sizes[size] ?? 0), 0);
	const tier = tierFor(Math.max(1, quantity));
	const unit = roundTo500(listUnit * (1 - tier.off));
	const xxl = (input.sizes.XXL ?? 0) * XXL_SURCHARGE;
	const total = unit * quantity + xxl;
	const nextTier = TIERS.find((candidate) => candidate.min > Math.max(1, quantity));
	return {
		quantity,
		tier,
		listUnit,
		unit,
		xxl,
		total,
		savings: (listUnit - unit) * quantity,
		next: nextTier ? { tier: nextTier, needed: nextTier.min - quantity, unit: roundTo500(listUnit * (1 - nextTier.off)) } : undefined,
		belowMinimum: quantity < method.minimum,
	};
}

/** Lowest per-piece price for a garment, for "from" prices and AggregateOffer. */
export function priceRange(garmentId: GarmentId): { low: number; high: number } {
	const garment = garmentById(garmentId);
	const prices = garment.weights.map((w) => w.price);
	const dtgFront = METHODS[0]?.zone.front ?? 0;
	const high = Math.max(...prices) + dtgFront;
	const low = roundTo500((Math.min(...prices) + (METHODS[1]?.zone.front ?? 0)) * (1 - 0.25));
	return { low, high };
}
