const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

/** Rp 128.000 (non-breaking space after Rp). */
export function rp(value: number): string {
	return rupiah.format(Math.round(value)).replace(/\s/g, "\u00a0");
}

/** Signed rupiah for adjustments: "-Rp 5.000". */
export function rpSigned(value: number): string {
	const abs = rp(Math.abs(value));
	return value < 0 ? `-${abs}` : abs;
}

/** Compact rupiah for chart axes: "Rp 1,2 jt". */
export function rpCompact(value: number): string {
	if (Math.abs(value) >= 1_000_000) return `Rp ${decimal.format(value / 1_000_000)} jt`;
	if (Math.abs(value) >= 1_000) return `Rp ${plain.format(Math.round(value / 1_000))} rb`;
	return `Rp ${plain.format(value)}`;
}

export function num(value: number): string {
	return plain.format(value);
}

export function num1(value: number): string {
	return decimal.format(value);
}

export function compactNum(value: number): string {
	return compact.format(value);
}

export function pct(value: number, digits = 1): string {
	return `${(value * 100).toFixed(digits).replace(".", ",")}%`;
}

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const dayShortFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" });
const weekdayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "2-digit", month: "short" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
const longFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function fmtDate(at: number): string {
	return dayFmt.format(at);
}
export function fmtDay(at: number): string {
	return dayShortFmt.format(at);
}
export function fmtWeekday(at: number): string {
	return weekdayFmt.format(at);
}
export function fmtTime(at: number): string {
	return timeFmt.format(at).replace(":", ".");
}
export function fmtDateTime(at: number): string {
	return `${dayFmt.format(at)}, ${fmtTime(at)}`;
}
export function fmtLong(at: number): string {
	return longFmt.format(at);
}

export function startOfDay(at: number): number {
	const d = new Date(at);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
export function endOfDay(at: number): number {
	return startOfDay(at) + 86_400_000 - 1;
}
export function addDays(at: number, days: number): number {
	const d = new Date(at);
	d.setDate(d.getDate() + days);
	return d.getTime();
}
/** yyyy-mm-dd in local time, for date inputs and CSV. */
export function isoDay(at: number): string {
	const d = new Date(at);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function parseIsoDay(value: string): number {
	const [y, m, d] = value.split("-").map(Number);
	return new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1).getTime();
}

export function relativeTime(at: number, now = Date.now()): string {
	const minutes = Math.round((now - at) / 60_000);
	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours} h ago`;
	const days = Math.round(hours / 24);
	return `${days} d ago`;
}

export function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

export function uid(prefix: string): string {
	return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Downloads rows as a UTF-8 CSV file with a BOM so spreadsheet apps read rupiah and names correctly. */
export function downloadCsv(filename: string, rows: (string | number)[][]): void {
	const escape = (value: string | number) => {
		const text = String(value);
		return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
	};
	const csv = `\ufeff${rows.map((row) => row.map(escape).join(",")).join("\n")}`;
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Hour the trading day rolls over. Before 06.00 the cafe is still on the previous day's books. */
export const DAY_CUTOFF_HOUR = 6;

/** Midnight of the current trading day: after midnight and before 06.00 that is yesterday. */
export function businessDay(at = Date.now()): number {
	const d = new Date(at);
	if (d.getHours() < DAY_CUTOFF_HOUR) d.setDate(d.getDate() - 1);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
