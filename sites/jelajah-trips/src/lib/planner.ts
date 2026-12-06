/**
 * Trip planner logic: arranging saved trips into days, travel-time estimates
 * between trips, conflict warnings and the .ics export. Times are kept in each
 * trip's local time zone (WIB, WITA, WIT) and compared on one absolute clock.
 */
import { addDays, dayState, formatDate, parseIso, priceBooking, todayIso } from "./availability";
import type { ClientTrip } from "./client-trip";
import type { Plan, PlanItem } from "./store";

const TZ_OFFSET = { WIB: 7, WITA: 8, WIT: 9 } as const;

/** West to east, the order a sensible route through the archipelago follows. */
const ROUTE_ORDER = ["lake-toba", "jakarta", "yogyakarta", "east-java", "bali", "lombok", "labuan-bajo", "tana-toraja", "raja-ampat"];

export const MAX_DAYS = 21;

export function hoursOf(time: string): number {
	const [h, m] = time.split(":").map(Number);
	return (h ?? 0) + (m ?? 0) / 60;
}

export function clock(hours: number): string {
	const normal = ((hours % 24) + 24) % 24;
	const h = Math.floor(normal);
	const m = Math.round((normal - h) * 60);
	return `${String(m === 60 ? h + 1 : h).padStart(2, "0")}:${String(m === 60 ? 0 : m).padStart(2, "0")}`;
}

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
	const rad = Math.PI / 180;
	const dLat = (b.lat - a.lat) * rad;
	const dLng = (b.lng - a.lng) * rad;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
	return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export interface Travel {
	hours: number;
	mode: "none" | "local" | "road" | "flight";
	km: number;
}

/**
 * Door-to-door estimate between the end of one trip and the start of the next:
 * under 3 km is a short transfer, up to 350 km is by road at about 30 km/h on
 * Indonesian roads plus 1.5 hours for a ferry when the trips are on different
 * islands (a change of time zone, such as Java to Bali), and anything further
 * means a flight plus 4 hours of transfers and check-in.
 */
export function travelBetween(from: ClientTrip, to: ClientTrip): Travel {
	const distance = km(from.end, to.start);
	if (distance < 3) return { hours: 0.25, mode: distance < 0.3 ? "none" : "local", km: distance };
	const ferry = from.tz !== to.tz ? 1.5 : 0;
	if (distance <= 350) return { hours: Math.round((0.5 + ferry + distance / 30) * 2) / 2, mode: "road", km: distance };
	return { hours: Math.round((4 + distance / 700) * 2) / 2, mode: "flight", km: distance };
}

export interface Placed {
	item: PlanItem;
	trip: ClientTrip;
	date: string;
	/** Absolute hours from 00:00 UTC on the plan's start date. */
	startAbs: number;
	endAbs: number;
	localStart: number;
}

export function place(plan: Plan, item: PlanItem, trip: ClientTrip): Placed {
	const localStart = item.day * 24 + hoursOf(item.slot);
	const startAbs = localStart - TZ_OFFSET[trip.tz];
	return { item, trip, date: addDays(plan.start, item.day), startAbs, endAbs: startAbs + trip.durationHours, localStart };
}

export type WarningKind = "overlap" | "travel" | "closed" | "seats" | "rest" | "age" | "past";

export interface Warning {
	kind: WarningKind;
	severity: "error" | "warn";
	slug: string;
	message: string;
}

export function warningsFor(plan: Plan, placed: Placed[]): Warning[] {
	const warnings: Warning[] = [];
	const sorted = [...placed].sort((a, b) => a.startAbs - b.startAbs);
	const seats = plan.party.adult + plan.party.child;
	const today = todayIso();

	for (const entry of sorted) {
		const state = dayState(entry.trip, entry.date, today);
		const slot = state.slots.find((item) => item.time === entry.item.slot);
		if (state.status === "past") {
			warnings.push({ kind: "past", severity: "error", slug: entry.trip.slug, message: `${formatDate(entry.date, false)} can't be booked any more. Move the plan to a later start date.` });
		} else if (state.status === "closed") {
			warnings.push({ kind: "closed", severity: "error", slug: entry.trip.slug, message: `${entry.trip.title} doesn't run on ${formatDate(entry.date, false)}. Move it to another day.` });
		} else if (!slot || slot.seatsLeft < seats) {
			const left = slot?.seatsLeft ?? 0;
			warnings.push({
				kind: "seats",
				severity: "error",
				slug: entry.trip.slug,
				message: left === 0 ? `The ${entry.item.slot} departure on ${formatDate(entry.date, false)} is sold out.` : `Only ${left} ${left === 1 ? "seat" : "seats"} left at ${entry.item.slot} on ${formatDate(entry.date, false)}; your group needs ${seats}.`,
			});
		}
		if (plan.party.child > 0 && entry.trip.price.child === null) {
			warnings.push({ kind: "age", severity: "error", slug: entry.trip.slug, message: `${entry.trip.title} is for ages ${entry.trip.minAge} and over, so children can't join.` });
		}
	}

	for (let index = 1; index < sorted.length; index += 1) {
		const prev = sorted[index - 1]!;
		const next = sorted[index]!;
		const gap = next.startAbs - prev.endAbs;
		if (gap < 0) {
			warnings.push({
				kind: "overlap",
				severity: "error",
				slug: next.trip.slug,
				message: `Overlaps ${prev.trip.title}, which runs until ${clock(prev.localStart + prev.trip.durationHours)} ${prev.trip.tz}${prev.trip.days > 1 ? ` on ${formatDate(addDays(prev.date, Math.floor((hoursOf(prev.item.slot) + prev.trip.durationHours) / 24)), false)}` : ""}.`,
			});
			continue;
		}
		const travel = travelBetween(prev.trip, next.trip);
		if (gap < travel.hours) {
			const how = travel.mode === "flight" ? "including a flight" : travel.mode === "road" ? "by road or ferry" : "across town";
			warnings.push({
				kind: "travel",
				severity: "warn",
				slug: next.trip.slug,
				message: `Getting from ${prev.trip.destinationName} to ${next.trip.destinationName} takes about ${travel.hours} h ${how}; you have ${Math.max(0, Math.round(gap * 2) / 2)} h after ${prev.trip.title.split(/,| by | from /)[0]}.`,
			});
		} else if (gap - travel.hours < 5 && hoursOf(next.item.slot) < 6 && next.item.day !== prev.item.day) {
			warnings.push({
				kind: "rest",
				severity: "warn",
				slug: next.trip.slug,
				message: `Short night: about ${Math.max(0, Math.round((gap - travel.hours) * 2) / 2)} h between getting back and a ${next.item.slot} start.`,
			});
		}
	}
	return warnings;
}

export function totalFor(plan: Plan, placed: Placed[]): { total: number; lines: { slug: string; amount: number }[] } {
	const lines = placed.map((entry) => {
		const state = dayState(entry.trip, entry.date);
		const party = { adult: plan.party.adult, child: entry.trip.price.child === null ? 0 : plan.party.child, infant: 0 };
		return { slug: entry.trip.slug, amount: priceBooking(state, party, [], 0).total };
	});
	return { total: lines.reduce((sum, line) => sum + line.amount, 0), lines };
}

/** Places saved trips day by day along a west-to-east route, skipping closed or full departures and leaving time to travel. */
export function autoArrange(start: string, slugs: string[], trips: Map<string, ClientTrip>, party: Plan["party"]): PlanItem[] {
	const ordered = slugs
		.map((slug) => trips.get(slug))
		.filter((trip): trip is ClientTrip => Boolean(trip))
		.sort((a, b) => ROUTE_ORDER.indexOf(a.destination) - ROUTE_ORDER.indexOf(b.destination) || a.start.lng - b.start.lng || hoursOf(a.slots[0] ?? "0") - hoursOf(b.slots[0] ?? "0"));
	const items: PlanItem[] = [];
	const plan: Plan = { start, party, items };
	let last: Placed | null = null;
	const seats = party.adult + party.child;

	for (const trip of ordered) {
		let chosen: PlanItem | null = null;
		for (let day = last ? last.item.day : 0; day < MAX_DAYS && !chosen; day += 1) {
			const state = dayState(trip, addDays(start, day));
			for (const slot of trip.slots) {
				const candidate = place(plan, { slug: trip.slug, day, slot }, trip);
				const fits = state.slots.find((item) => item.time === slot && item.seatsLeft >= seats);
				const ready = !last || candidate.startAbs - last.endAbs >= travelBetween(last.trip, trip).hours + (hoursOf(slot) < 6 && last.item.day !== day ? 4 : 0);
				if (fits && ready) {
					chosen = { slug: trip.slug, day, slot };
					break;
				}
			}
		}
		const item = chosen ?? { slug: trip.slug, day: last ? Math.min(MAX_DAYS - 1, last.item.day + 1) : 0, slot: trip.slots[0]! };
		items.push(item);
		last = place(plan, item, trip);
	}
	return items;
}

/** The planner's suggested start: the next Monday at least three days away, so there is time to book. */
export function suggestedStart(): string {
	let date = addDays(todayIso(), 3);
	while (parseIso(date).getDay() !== 1) date = addDays(date, 1);
	return date;
}

/* ---------- .ics export ---------- */

function icsStamp(date: string, localHours: number, tz: keyof typeof TZ_OFFSET): string {
	const base = parseIso(date);
	const utc = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate()) + (localHours - TZ_OFFSET[tz]) * 3600_000;
	return new Date(utc).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsText(value: string): string {
	return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Folds lines at 74 octets as RFC 5545 asks. */
function fold(line: string): string {
	const parts: string[] = [];
	let rest = line;
	while (rest.length > 74) {
		parts.push(rest.slice(0, 74));
		rest = ` ${rest.slice(74)}`;
	}
	parts.push(rest);
	return parts.join("\r\n");
}

export interface IcsEvent {
	uid: string;
	date: string;
	slot: string;
	durationHours: number;
	tz: keyof typeof TZ_OFFSET;
	title: string;
	location: string;
	description: string;
	url: string;
}

export function buildIcs(events: IcsEvent[]): string {
	const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
	const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jelajah Trips//Trip planner//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Jelajah trip plan"];
	for (const event of events) {
		const start = hoursOf(event.slot);
		lines.push(
			"BEGIN:VEVENT",
			`UID:${event.uid}@jelajah.example`,
			`DTSTAMP:${now}`,
			`DTSTART:${icsStamp(event.date, start, event.tz)}`,
			`DTEND:${icsStamp(event.date, start + event.durationHours, event.tz)}`,
			`SUMMARY:${icsText(event.title)}`,
			`LOCATION:${icsText(event.location)}`,
			`DESCRIPTION:${icsText(event.description)}`,
			`URL:${event.url}`,
			"END:VEVENT",
		);
	}
	lines.push("END:VCALENDAR");
	return `${lines.map(fold).join("\r\n")}\r\n`;
}

export function downloadIcs(filename: string, content: string): void {
	const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
