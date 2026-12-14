import type { Boutique } from "../data/site";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The current weekday and minutes since midnight in Jakarta time, whatever the visitor's time zone. */
function jakartaNow(now: Date): { day: number; minutes: number } {
	const wib = new Date(now.getTime() + 7 * 3600_000);
	return { day: wib.getUTCDay(), minutes: wib.getUTCHours() * 60 + wib.getUTCMinutes() };
}

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const dotted = (time: string) => time.replace(":", ".");

/** Whether a store is open now, and when it next opens or closes. */
export function openStatus(store: Boutique, now = new Date()): { open: boolean; label: string } {
	const { day, minutes } = jakartaNow(now);
	const today = store.hours.find((entry) => entry.days.includes(DAYS[day]));
	if (today && minutes >= toMinutes(today.opens) && minutes < toMinutes(today.closes)) {
		return { open: true, label: `Open now, closes ${dotted(today.closes)} WIB` };
	}
	if (today && minutes < toMinutes(today.opens)) return { open: false, label: `Closed, opens today at ${dotted(today.opens)} WIB` };
	for (let offset = 1; offset <= 7; offset += 1) {
		const next = store.hours.find((entry) => entry.days.includes(DAYS[(day + offset) % 7]));
		if (next) {
			const when = offset === 1 ? "tomorrow" : DAYS[(day + offset) % 7];
			return { open: false, label: `Closed, opens ${when} at ${dotted(next.opens)} WIB` };
		}
	}
	return { open: false, label: "Closed" };
}

export const hoursText = (store: Boutique) =>
	store.hours.map((entry) => `${entry.label} ${dotted(entry.opens)} to ${dotted(entry.closes)} WIB`).join("; ");
