/**
 * Order progress derived from the clock: packing starts 90 minutes before the
 * window, the rider leaves at the window start and arrives about 40 minutes in.
 * Shared by the confirmation tracker and the order history.
 */
import { hourLabel, jakartaInstant } from "./delivery";

export type StageKey = "confirmed" | "packed" | "onway" | "delivered";

export interface Stage {
	key: StageKey;
	label: string;
	detail: string;
	at: number;
	done: boolean;
	current: boolean;
}

export interface OrderTimes {
	placedAt: string;
	slot: { date: string; start: number; end: number };
}

export interface Tracking {
	stages: Stage[];
	/** 0 to 1 across the whole journey, for the progress bar. */
	progress: number;
	/** 0 to 1 within the ride, for the rider on the map. */
	ride: number;
	status: StageKey;
	headline: string;
}

const time = (ms: number) => new Date(ms + 7 * 3600_000).toISOString().slice(11, 16);

export function track(order: OrderTimes, now: number = Date.now()): Tracking {
	const placed = Date.parse(order.placedAt);
	const windowStart = jakartaInstant(order.slot.date, order.slot.start).getTime();
	const packStart = Math.max(placed + 60_000, windowStart - 90 * 60_000);
	const packed = Math.max(packStart + 60_000, windowStart - 30 * 60_000);
	const leave = Math.max(packed + 60_000, windowStart);
	const arrive = leave + 40 * 60_000;
	const stages: Stage[] = [
		{ key: "confirmed", label: "Order confirmed", detail: `Placed at ${time(placed)}`, at: placed, done: true, current: false },
		{ key: "packed", label: "Packed", detail: `Picked, weighed and chilled by ${time(packed)}`, at: packed, done: now >= packed, current: false },
		{ key: "onway", label: "On the way", detail: `Rider leaves Cilandak at ${time(leave)}`, at: leave, done: now >= leave, current: false },
		{ key: "delivered", label: "Delivered", detail: `Expected about ${time(arrive)}, within ${hourLabel(order.slot.start)} to ${hourLabel(order.slot.end)}`, at: arrive, done: now >= arrive, current: false },
	];
	const lastDone = [...stages].reverse().find((stage) => stage.done)!;
	const next = stages.find((stage) => !stage.done);
	(next ?? lastDone).current = true;
	const status = lastDone.key;
	const progress = Math.min(1, Math.max(0, (now - placed) / (arrive - placed)));
	const ride = Math.min(1, Math.max(0, (now - leave) / (arrive - leave)));
	const headline =
		status === "delivered"
			? "Delivered. Enjoy your groceries"
			: status === "onway"
				? `On the way, arriving about ${time(arrive)}`
				: status === "packed"
					? `Packed and waiting for the rider at ${time(leave)}`
					: now >= packStart
						? "Being packed at the Cilandak dark store"
						: `Confirmed. Packing starts at ${time(packStart)}`;
	return { stages, progress, ride, status, headline };
}

/** The bounds of the journey, for the demo fast-forward. */
export function journeyBounds(order: OrderTimes): { from: number; to: number } {
	const stages = track(order).stages;
	return { from: stages[0]!.at, to: stages[3]!.at + 5 * 60_000 };
}
