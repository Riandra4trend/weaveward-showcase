/**
 * Trade-in estimator rules, shared by the /trade-in/ page, its client script,
 * the trade-in FAQ and llms-full.txt. Every value is fictional.
 */
import type { IconName } from "../lib/icons";
import { POLICY } from "./site";

export type DeviceId = "smartphone" | "tablet" | "laptop" | "smartwatch" | "audio";
export type TierId = "flagship" | "mid" | "entry";
export type AgeId = "lt1" | "1to2" | "2to3" | "gt3";
export type ConditionId = "like-new" | "good" | "fair" | "damaged";

export interface TradeInDevice {
	id: DeviceId;
	label: string;
	icon: IconName;
	examples: string;
}

export const TRADEIN_DEVICES: readonly TradeInDevice[] = [
	{ id: "smartphone", label: "Smartphone", icon: "smartphone", examples: "Android or iOS phones" },
	{ id: "tablet", label: "Tablet", icon: "tablet", examples: "8 to 13 inch tablets, Wi-Fi or cellular" },
	{ id: "laptop", label: "Laptop", icon: "laptop", examples: "Windows, Chromebook or macOS laptops" },
	{ id: "smartwatch", label: "Smartwatch", icon: "watch", examples: "Smartwatches and fitness bands" },
	{ id: "audio", label: "Earbuds or headphones", icon: "headphones", examples: "Wireless earbuds and over-ears" },
];

export const TRADEIN_TIERS: readonly { id: TierId; label: string; note: string }[] = [
	{ id: "flagship", label: "Flagship", note: "Sold new above Rp 10 juta for laptops, Rp 8 juta for phones and tablets, Rp 3 juta for wearables and audio" },
	{ id: "mid", label: "Mid-range", note: "The middle of a brand's range: good camera or screen, not the top model" },
	{ id: "entry", label: "Entry", note: "The most affordable model in a brand's range" },
];

/** Credit in rupiah for a device under 1 year old in like-new condition that powers on. */
export const TRADEIN_BASE: Record<DeviceId, Record<TierId, number>> = {
	smartphone: { flagship: 5_700_000, mid: 2_600_000, entry: 1_000_000 },
	tablet: { flagship: 5_200_000, mid: 2_400_000, entry: 900_000 },
	laptop: { flagship: 9_500_000, mid: 4_800_000, entry: 2_000_000 },
	smartwatch: { flagship: 2_600_000, mid: 1_100_000, entry: 400_000 },
	audio: { flagship: 1_300_000, mid: 550_000, entry: 180_000 },
};

export const TRADEIN_AGES: readonly { id: AgeId; label: string; factor: number }[] = [
	{ id: "lt1", label: "Under 1 year", factor: 1 },
	{ id: "1to2", label: "1 to 2 years", factor: 0.72 },
	{ id: "2to3", label: "2 to 3 years", factor: 0.5 },
	{ id: "gt3", label: "Over 3 years", factor: 0.32 },
];

export const TRADEIN_CONDITIONS: readonly { id: ConditionId; label: string; factor: number; description: string }[] = [
	{ id: "like-new", label: "Like new", factor: 1, description: "No marks you can see at arm's length, battery health above 85%" },
	{ id: "good", label: "Good", factor: 0.82, description: "Light scratches on the body, screen clear when it is on" },
	{ id: "fair", label: "Fair", factor: 0.6, description: "Visible scratches or small dents, everything still works" },
	{ id: "damaged", label: "Damaged", factor: 0.3, description: "Cracked glass, a faulty button, port or speaker, or a swollen battery" },
];

export const TRADEIN_RULES = {
	/** The estimate shows value x 0.88 to value x 1.08, because grading in store can move it either way. */
	lowFactor: 0.88,
	highFactor: 1.08,
	roundTo: 50_000,
	/** Original box and charger add 5% to the value. */
	boxBonus: 0.05,
	/** Added on top when the credit goes towards a Nyala-brand product. */
	nyalaBonus: 250_000,
	/** A device that does not power on can only be recycled; we pay up to this amount for parts. */
	recycleMax: 50_000,
	validDays: POLICY.tradeInValidDays,
} as const;

export interface TradeInInput {
	device: DeviceId;
	tier: TierId;
	age: AgeId;
	condition: ConditionId;
	powersOn: boolean;
	boxed: boolean;
}

export type TradeInEstimate =
	| { kind: "credit"; base: number; ageFactor: number; conditionFactor: number; boxFactor: number; value: number; low: number; high: number }
	| { kind: "recycle"; reason: "no-power" | "below-minimum"; low: 0; high: number };

export const TRADEIN_DEFAULTS: TradeInInput = { device: "smartphone", tier: "flagship", age: "1to2", condition: "good", powersOn: true, boxed: false };

function round(value: number): number {
	return Math.round(value / TRADEIN_RULES.roundTo) * TRADEIN_RULES.roundTo;
}

/** The estimate for one combination of answers. */
export function estimateTradeIn(input: TradeInInput): TradeInEstimate {
	if (!input.powersOn) return { kind: "recycle", reason: "no-power", low: 0, high: TRADEIN_RULES.recycleMax };
	const base = TRADEIN_BASE[input.device][input.tier];
	const ageFactor = TRADEIN_AGES.find((age) => age.id === input.age)?.factor ?? 1;
	const conditionFactor = TRADEIN_CONDITIONS.find((condition) => condition.id === input.condition)?.factor ?? 1;
	const boxFactor = input.boxed ? 1 + TRADEIN_RULES.boxBonus : 1;
	const value = base * ageFactor * conditionFactor * boxFactor;
	const high = round(value * TRADEIN_RULES.highFactor);
	if (high <= TRADEIN_RULES.recycleMax) return { kind: "recycle", reason: "below-minimum", low: 0, high: TRADEIN_RULES.recycleMax };
	const low = Math.max(TRADEIN_RULES.roundTo, round(value * TRADEIN_RULES.lowFactor));
	return { kind: "credit", base, ageFactor, conditionFactor, boxFactor, value, low, high };
}
