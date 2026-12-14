/** The order status timeline shown on the confirmation and tracking pages. */
import type { OrderRecord } from "./store";

export interface TimelineStep {
	title: string;
	detail: string;
	at: Date | null;
	state: "done" | "current" | "upcoming" | "problem";
}

const TIME = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export function formatTime(date: Date): string {
	return `${TIME.format(date)} WIB`;
}

/** Hours after payment at which each fulfilment step completes. */
const AFTER_PAYMENT = [0, 2, 6, 24];

export function timeline(order: OrderRecord, now = new Date()): TimelineStep[] {
	const placed = new Date(order.placedAt);
	const paid = order.paidAt ? new Date(order.paidAt) : order.status === "cod" ? placed : null;
	const steps: TimelineStep[] = [{ title: "Order placed", detail: `Order ${order.number} received`, at: placed, state: "done" }];

	if (order.status === "awaiting") {
		steps.push({ title: "Waiting for payment", detail: `${order.payment.label}, before ${formatTime(new Date(order.expiresAt))}`, at: null, state: "current" });
	} else if (order.status === "expired") {
		steps.push({ title: "Payment expired", detail: "The payment window closed. Choose a new payment method to continue.", at: new Date(order.expiresAt), state: "problem" });
	} else {
		steps.push({
			title: order.status === "cod" ? "Confirmed for cash on delivery" : "Payment confirmed",
			detail: order.status === "cod" ? "Pay the courier in cash when the parcel arrives" : `Paid with ${order.payment.label}`,
			at: paid,
			state: "done",
		});
	}

	const fulfilment = [
		{ title: "Washed and packed", detail: "Washed soft, folded and wrapped at our Kembangan studio" },
		{ title: "Handed to the courier", detail: `${order.courier}, tracking number ${order.awb}` },
		{ title: "On the way", detail: `In transit to ${order.city}` },
		{ title: "Delivered", detail: `Expected ${order.arrival}` },
	];
	const elapsedHours = paid ? (now.getTime() - paid.getTime()) / 3600000 : -1;
	const reached = paid ? AFTER_PAYMENT.filter((hours, index) => index > 0 && elapsedHours >= hours).length + (order.progress ?? 0) : 0;
	let currentSet = order.status !== "paid" && order.status !== "cod";
	fulfilment.forEach((step, index) => {
		const done = paid !== null && index < reached;
		const at = done && paid ? new Date(paid.getTime() + (AFTER_PAYMENT[index + 1] ?? 48) * 3600000) : null;
		let state: TimelineStep["state"] = done ? "done" : "upcoming";
		if (!done && !currentSet) {
			state = "current";
			currentSet = true;
		}
		steps.push({ title: step.title, detail: step.detail, at: done ? (at && at.getTime() <= now.getTime() ? at : now) : null, state });
	});
	return steps;
}

export function timelineHtml(steps: TimelineStep[], escape: (value: string) => string): string {
	return `<ol class="timeline">${steps
		.map(
			(step) =>
				`<li class="timeline__step is-${step.state}"><span class="timeline__dot" aria-hidden="true"></span><div><p class="timeline__title">${escape(step.title)}${step.state === "current" ? ' <span class="badge">Now</span>' : ""}</p><p class="timeline__detail">${escape(step.detail)}</p>${step.at ? `<p class="timeline__time">${formatTime(step.at)}</p>` : ""}</div></li>`,
		)
		.join("")}</ol>`;
}
