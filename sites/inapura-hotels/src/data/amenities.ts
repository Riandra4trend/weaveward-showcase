import type { IconName } from "../lib/icons";
import type { AmenityKey } from "./types";

export const AMENITIES: Record<AmenityKey, { label: string; icon: IconName }> = {
	pool: { label: "Swimming pool", icon: "pool" },
	"private-pool": { label: "Private pool", icon: "waves" },
	wifi: { label: "Free Wi-Fi", icon: "wifi" },
	breakfast: { label: "Breakfast available", icon: "coffee" },
	parking: { label: "Free parking", icon: "car" },
	"airport-transfer": { label: "Airport transfer", icon: "plane" },
	spa: { label: "Spa", icon: "sparkles" },
	gym: { label: "Fitness centre", icon: "gym" },
	restaurant: { label: "Restaurant", icon: "utensils" },
	bar: { label: "Bar", icon: "wine" },
	beachfront: { label: "Beachfront", icon: "palm" },
	"kids-club": { label: "Kids club", icon: "baby" },
	"family-rooms": { label: "Family rooms", icon: "family" },
	kitchen: { label: "Kitchen", icon: "kitchen" },
	accessible: { label: "Step-free access", icon: "accessible" },
	"meeting-rooms": { label: "Meeting rooms", icon: "briefcase" },
	laundry: { label: "Laundry service", icon: "shirt" },
	yoga: { label: "Yoga classes", icon: "flower" },
	bicycles: { label: "Bicycles", icon: "bike" },
	shuttle: { label: "Free shuttle", icon: "bus" },
};

/** The amenities offered as search filters, in display order. */
export const FILTER_AMENITIES: AmenityKey[] = [
	"pool",
	"private-pool",
	"breakfast",
	"wifi",
	"parking",
	"airport-transfer",
	"spa",
	"gym",
	"beachfront",
	"kids-club",
	"family-rooms",
	"accessible",
];

export const TRAVELLER_LABELS = { family: "Families", couple: "Couples", solo: "Solo", business: "Business" } as const;
