import { Clock, Gift, type LucideIcon, Package } from "lucide-react";
import type { BundleSlot, Product, PromotionType } from "../../db/schema";

/** Monday first, as the week reads on a cafe rota. Values are Date.getDay() numbers. */
export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const TYPE_META: Record<PromotionType, { label: string; icon: LucideIcon; tile: string; blurb: string }> = {
	"happy-hour": { label: "Happy hour", icon: Clock, tile: "bg-amber-50 text-[#92400e] ring-amber-200", blurb: "A percentage off one category during a time window" },
	bxgy: { label: "Buy X get Y", icon: Gift, tile: "bg-rose-50 text-[#be123c] ring-rose-200", blurb: "The cheapest items in each group are free" },
	bundle: { label: "Bundle", icon: Package, tile: "bg-sky-50 text-info ring-sky-200", blurb: "A fixed price for one item from every slot" },
};

/** 14.00 style clock label; 1440 reads as 24.00. */
export function clockLabel(minute: number): string {
	return `${String(Math.floor(minute / 60)).padStart(2, "0")}.${String(minute % 60).padStart(2, "0")}`;
}

export function windowLabel(startMinute: number, endMinute: number): string {
	return startMinute === 0 && endMinute >= 1440 ? "All day" : `${clockLabel(startMinute)} to ${clockLabel(endMinute)}`;
}

/** "Every day", "Weekdays", "Weekends" or the list of days in week order. */
export function daysLabel(days: number[]): string {
	const set = new Set(days);
	if (set.size === 7) return "Every day";
	if (set.size === 5 && [1, 2, 3, 4, 5].every((day) => set.has(day))) return "Weekdays";
	if (set.size === 2 && set.has(0) && set.has(6)) return "Weekends";
	return DAY_ORDER.filter((day) => set.has(day))
		.map((day) => DAY_SHORT[day])
		.join(", ");
}

/** Regular price of the cheapest item in every slot added up, the price a bundle undercuts. */
export function regularBundlePrice(slots: BundleSlot[], products: Product[]): number {
	return slots.reduce((sum, slot) => {
		const prices = products.filter((product) => slot.productIds?.includes(product.id) || (slot.categoryId && product.categoryId === slot.categoryId)).map((product) => product.price);
		return sum + (prices.length ? Math.min(...prices) : 0);
	}, 0);
}
