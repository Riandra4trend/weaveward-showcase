/** The stay a visitor is searching for, read from and written to the URL. */
import { addDays, defaultDates, formatShort, isISODate, MAX_NIGHTS, nightsBetween, todayISO } from "./pricing";

export interface StayQuery {
	/** Free text as typed, for example "Ubud". */
	q: string;
	region: string;
	area: string;
	checkIn: string;
	checkOut: string;
	adults: number;
	children: number;
	rooms: number;
}

function clampInt(value: string | null, min: number, max: number, fallback: number): number {
	const parsed = Number.parseInt(value ?? "", 10);
	return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

/** Reads a stay from query parameters, repairing anything invalid instead of failing. */
export function readStay(params: URLSearchParams, today: string = todayISO()): StayQuery {
	const fallback = defaultDates(today);
	let checkIn = params.get("in");
	let checkOut = params.get("out");
	if (!isISODate(checkIn) || checkIn < today) checkIn = fallback.checkIn;
	if (!isISODate(checkOut) || checkOut <= checkIn) checkOut = addDays(checkIn, Math.max(1, nightsBetween(fallback.checkIn, fallback.checkOut)));
	if (nightsBetween(checkIn, checkOut) > MAX_NIGHTS) checkOut = addDays(checkIn, MAX_NIGHTS);
	const rooms = clampInt(params.get("rooms"), 1, 8, 1);
	return {
		q: (params.get("q") ?? "").trim().slice(0, 80),
		region: params.get("region") ?? "",
		area: params.get("area") ?? "",
		checkIn,
		checkOut,
		adults: clampInt(params.get("adults"), rooms, 16, Math.max(2, rooms)),
		children: clampInt(params.get("children"), 0, 8, 0),
		rooms,
	};
}

export function stayParams(stay: StayQuery): URLSearchParams {
	const params = new URLSearchParams();
	if (stay.q) params.set("q", stay.q);
	if (stay.region) params.set("region", stay.region);
	if (stay.area) params.set("area", stay.area);
	params.set("in", stay.checkIn);
	params.set("out", stay.checkOut);
	params.set("adults", String(stay.adults));
	if (stay.children) params.set("children", String(stay.children));
	params.set("rooms", String(stay.rooms));
	return params;
}

export function guestsLabel(stay: Pick<StayQuery, "adults" | "children" | "rooms">): string {
	const guests = stay.adults + stay.children;
	return `${guests} guest${guests === 1 ? "" : "s"}, ${stay.rooms} room${stay.rooms === 1 ? "" : "s"}`;
}

export function stayLabel(stay: StayQuery): string {
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	return `${formatShort(stay.checkIn)} to ${formatShort(stay.checkOut)}, ${nights} night${nights === 1 ? "" : "s"}`;
}
