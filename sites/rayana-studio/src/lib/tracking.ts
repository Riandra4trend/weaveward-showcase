/**
 * The status timeline of an order, worked out from when it was placed and
 * paid and the courier's delivery days. The latest step that has happened is
 * the current one; steps still ahead show their expected time.
 */
import { arrivalDates, dispatchDate } from "./shipping";
import type { OrderRecord } from "./store";

export interface TrackStep {
	title: string;
	detail: string;
	at: Date | null;
	state: "done" | "current" | "upcoming";
}

const at = (date: Date, hours: number, minutes = 0) => {
	const copy = new Date(date);
	copy.setHours(hours, minutes, 0, 0);
	return copy;
};

/** A tracking number in the courier's usual format, derived from the order number. */
export function airwayBill(order: OrderRecord): string {
	const digits = order.number.replace(/\D/g, "").padEnd(12, "7").slice(0, 12);
	const prefix = order.courier.startsWith("JNE") ? "CGK" : order.courier.startsWith("J&T") ? "JP" : order.courier.startsWith("SiCepat") ? "0042" : order.courier.startsWith("AnterAja") ? "10" : "GK-";
	return `${prefix}${digits}`;
}

export function timeline(order: OrderRecord, now = new Date()): TrackStep[] {
	const placed = new Date(order.placedAt);
	const steps: Omit<TrackStep, "state">[] = [{ title: "Order placed", detail: `Order ${order.number}, ${order.lines.reduce((n, l) => n + l.qty, 0)} pieces`, at: placed }];

	if (order.status === "awaiting" || order.status === "expired") {
		steps.push({
			title: order.status === "expired" ? "Payment time ran out" : "Waiting for payment",
			detail: order.status === "expired" ? "The order was cancelled and nothing was charged" : "Pay before the timer ends to confirm the order",
			at: order.status === "expired" ? new Date(order.expiresAt) : null,
		});
		return steps.map((step, index) => ({ ...step, state: index === 0 ? "done" : "current" }));
	}

	const confirmed = order.status === "paid" && order.paidAt ? new Date(order.paidAt) : placed;
	steps.push(
		order.status === "cod"
			? { title: "Order confirmed", detail: "Cash on delivery: pay the courier when the parcel arrives", at: confirmed }
			: { title: "Payment received", detail: "Your payment was confirmed", at: confirmed },
	);
	const dispatch = dispatchDate(confirmed);
	const sameDay = order.courierDays[1] === 0;
	const packed = new Date(Math.max(confirmed.getTime() + 90 * 60_000, at(dispatch, 9).getTime()));
	const handed = at(dispatch, sameDay ? Math.min(15, packed.getHours() + 1) : 16);
	const [first] = arrivalDates(order.courierDays, confirmed);
	const outFor = sameDay ? new Date(handed.getTime() + 20 * 60_000) : at(first, 8, 30);
	const delivered = sameDay ? new Date(handed.getTime() + 2 * 3600_000) : at(first, 14, 10);

	steps.push(
		{ title: "Packed at the Bekasi workshop", detail: "Checked, folded and sealed in a paper mailer", at: packed },
		{ title: `Handed to ${order.courier}`, detail: `Tracking number ${airwayBill(order)}`, at: handed },
	);
	if (!sameDay) steps.push({ title: "In transit", detail: `On the way to the ${order.city} hub`, at: new Date(handed.getTime() + 10 * 3600_000) });
	steps.push(
		{ title: "Out for delivery", detail: `With the ${order.courier} driver in ${order.city}`, at: outFor },
		{ title: "Delivered", detail: order.status === "cod" ? "Paid in cash to the courier" : `To ${order.name} at ${order.address}`, at: delivered },
	);

	/* The latest step that has happened is the current one; earlier steps are done. */
	const next = steps.findIndex((step) => step.at && step.at.getTime() > now.getTime());
	const current = next === -1 ? steps.length - 1 : Math.max(0, next - 1);
	return steps.map((step, index) => ({ ...step, state: index < current ? "done" : index === current ? "current" : "upcoming" }));
}

const FORMAT = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const formatStamp = (date: Date) => `${FORMAT.format(date)} WIB`;
