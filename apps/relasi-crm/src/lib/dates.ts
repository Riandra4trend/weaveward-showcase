export const DAY = 86_400_000;

export function startOfDay(ts: number): number {
	const d = new Date(ts);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}

export function endOfDay(ts: number): number {
	return startOfDay(ts) + DAY - 1;
}

export function addDays(ts: number, days: number): number {
	const d = new Date(ts);
	d.setDate(d.getDate() + days);
	return d.getTime();
}

export function startOfWeek(ts: number): number {
	const d = new Date(startOfDay(ts));
	const offset = (d.getDay() + 6) % 7; // Monday first
	d.setDate(d.getDate() - offset);
	return d.getTime();
}

export function startOfMonth(ts: number): number {
	const d = new Date(ts);
	return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function addMonths(ts: number, months: number): number {
	const d = new Date(ts);
	return new Date(d.getFullYear(), d.getMonth() + months, 1).getTime();
}

export function startOfQuarter(ts: number): number {
	const d = new Date(ts);
	return new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1).getTime();
}

export function endOfQuarter(ts: number): number {
	return addMonths(startOfQuarter(ts), 3) - 1;
}

export function quarterLabel(ts: number): string {
	const d = new Date(ts);
	return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
}

export function isSameDay(a: number, b: number): boolean {
	return startOfDay(a) === startOfDay(b);
}

export function daysBetween(a: number, b: number): number {
	return Math.round((startOfDay(b) - startOfDay(a)) / DAY);
}

/** Value for <input type="date">. */
export function toDateInput(ts: number): string {
	const d = new Date(ts);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Value for <input type="datetime-local">. */
export function toDateTimeInput(ts: number): string {
	const d = new Date(ts);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${toDateInput(ts)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromDateInput(value: string): number {
	const [y, m, d] = value.split("-").map(Number);
	return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0).getTime();
}

export function fromDateTimeInput(value: string): number {
	return new Date(value).getTime();
}
