import type { PricedTrip } from "./availability";
import type { AddOn, PickupArea } from "../data/experiences";

/** The slice of a trip the browser needs for the wishlist, the planner and the checkout. */
export interface ClientTrip extends PricedTrip {
	title: string;
	url: string;
	image: string;
	imageAlt: string;
	destination: string;
	destinationName: string;
	tz: "WIB" | "WITA" | "WIT";
	lat: number;
	lng: number;
	transferHours: number;
	rating: number;
	reviewCount: number;
	durationHours: number;
	durationLabel: string;
	days: number;
	group: "small-group" | "private";
	minAge: number;
	freeCancelHours: number | null;
	halfRefundHours: number | null;
	pickup: PickupArea[];
	meetingPoint: { name: string; address: string; note: string };
	addOns: AddOn[];
	operatorName: string;
	operatorEmail: string;
	bring: string[];
	/** Where the first and last itinerary stops are, for travel-time checks in the planner. */
	start: { lat: number; lng: number; name: string };
	end: { lat: number; lng: number; name: string };
}

/** Reads the trip catalogue a page embedded as JSON. */
export function readTrips(): ClientTrip[] {
	const node = document.getElementById("trip-data");
	return node?.textContent ? (JSON.parse(node.textContent) as ClientTrip[]) : [];
}
