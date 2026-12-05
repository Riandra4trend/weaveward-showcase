const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat("en-US");
const dateShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const dateMedium = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const monthShort = new Intl.DateTimeFormat("en-GB", { month: "short" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });

/** Rp 1.250.000, the way Indonesian invoices print it. */
export function formatRupiah(value: number): string {
	return rupiah.format(Math.round(value)).replace(/\u00a0/g, " ");
}

/** Compact rupiah for dense UI: Rp 1,25 M (miliar), Rp 850 jt (juta), Rp 12 rb (ribu). */
export function formatRupiahCompact(value: number): string {
	const sign = value < 0 ? "-" : "";
	const abs = Math.abs(value);
	const fmt = (n: number, digits: number) =>
		n.toLocaleString("id-ID", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
	if (abs >= 1e12) return `${sign}Rp ${fmt(abs / 1e12, 2)} T`;
	if (abs >= 1e9) return `${sign}Rp ${fmt(abs / 1e9, abs >= 1e11 ? 0 : 2)} M`;
	if (abs >= 1e6) return `${sign}Rp ${fmt(abs / 1e6, abs >= 1e8 ? 0 : 1)} jt`;
	if (abs >= 1e3) return `${sign}Rp ${fmt(abs / 1e3, 0)} rb`;
	return `${sign}Rp ${fmt(abs, 0)}`;
}

export function formatNumber(value: number): string {
	return integer.format(value);
}

export function formatPercent(value: number, digits = 0): string {
	return `${(value * 100).toFixed(digits)}%`;
}

export function formatDate(ts: number): string {
	return dateMedium.format(ts);
}

export function formatDateShort(ts: number): string {
	return dateShort.format(ts);
}

export function formatDateLong(ts: number): string {
	return dateLong.format(ts);
}

export function formatTime(ts: number): string {
	return time.format(ts);
}

export function formatMonthYear(ts: number): string {
	return monthYear.format(ts);
}

export function formatMonthShort(ts: number): string {
	return monthShort.format(ts);
}

export function formatWeekday(ts: number): string {
	return weekday.format(ts);
}

export function formatDateTime(ts: number): string {
	return `${dateShort.format(ts)}, ${time.format(ts)}`;
}

/** "in 3 days", "2 days ago", "today", "yesterday". */
export function formatRelativeDay(ts: number, now = Date.now()): string {
	const day = 86_400_000;
	const start = (t: number) => {
		const d = new Date(t);
		d.setHours(0, 0, 0, 0);
		return d.getTime();
	};
	const diff = Math.round((start(ts) - start(now)) / day);
	if (diff === 0) return "today";
	if (diff === 1) return "tomorrow";
	if (diff === -1) return "yesterday";
	if (diff > 0) return diff < 14 ? `in ${diff} days` : `in ${Math.round(diff / 7)} weeks`;
	return -diff < 14 ? `${-diff} days ago` : `${Math.round(-diff / 7)} weeks ago`;
}

/** "5 min ago", "3 h ago", then falls back to the date. */
export function formatAgo(ts: number, now = Date.now()): string {
	const minutes = Math.round((now - ts) / 60_000);
	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours} h ago`;
	const days = Math.round(hours / 24);
	if (days < 7) return `${days} d ago`;
	return formatDateShort(ts);
}

export function initials(name: string): string {
	const parts = name.trim().split(/\s+/);
	return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
	return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
