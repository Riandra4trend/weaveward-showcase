const plain = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** Rp185.000, the price style of the Figma file (no space after Rp). */
export function rp(value: number): string {
	const sign = value < 0 ? "-" : "";
	return `${sign}Rp${plain.format(Math.round(Math.abs(value)))}`;
}

/** Rp8,4 jt and Rp221 rb for KPI tiles and chart axes. */
export function rpShort(value: number): string {
	const abs = Math.abs(value);
	if (abs >= 1_000_000) return `Rp${decimal.format(value / 1_000_000)} jt`;
	if (abs >= 1_000) return `Rp${plain.format(Math.round(value / 1_000))} rb`;
	return `Rp${plain.format(value)}`;
}

export function num(value: number): string {
	return plain.format(value);
}

export function num1(value: number): string {
	return decimal.format(value);
}

/** 0,7 kg */
export function kg(value: number): string {
	return `${decimal.format(value)} kg`;
}

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const DAYS_LONG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const pad = (value: number) => String(value).padStart(2, "0");

/** 08 Jan 2027 */
export function fmtDate(at: number): string {
	const d = new Date(at);
	return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}
/** 08 Jan */
export function fmtDay(at: number): string {
	const d = new Date(at);
	return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}`;
}
/** 14:21 */
export function fmtTime(at: number): string {
	const d = new Date(at);
	return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
/** 08 Jan 2027, 14:21 */
export function fmtDateTime(at: number): string {
	return `${fmtDate(at)}, ${fmtTime(at)}`;
}
/** 08 Jan, 14:21 */
export function fmtDayTime(at: number): string {
	return `${fmtDay(at)}, ${fmtTime(at)}`;
}
/** Jumat, 08 Januari 2027 */
export function fmtLong(at: number): string {
	const d = new Date(at);
	return `${DAYS_LONG[d.getDay()]}, ${pad(d.getDate())} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}
/** Jum, 08 Jan 2027 */
export function fmtWeekday(at: number): string {
	const d = new Date(at);
	return `${DAYS_SHORT[d.getDay()]}, ${fmtDate(at)}`;
}
/** Desember 2026 */
export function fmtMonth(at: number): string {
	const d = new Date(at);
	return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** Delivery windows such as "10-11 Jan" or "31 Des - 02 Jan". */
export function fmtRange(from: number, to: number): string {
	const a = new Date(from);
	const b = new Date(to);
	if (a.toDateString() === b.toDateString()) return fmtDay(from);
	if (a.getMonth() === b.getMonth()) return `${pad(a.getDate())}-${pad(b.getDate())} ${MONTHS_SHORT[b.getMonth()]}`;
	return `${fmtDay(from)} - ${fmtDay(to)}`;
}

export function startOfDay(at: number): number {
	const d = new Date(at);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
export function addDays(at: number, days: number): number {
	const d = new Date(at);
	d.setDate(d.getDate() + days);
	return d.getTime();
}
export function isoDay(at: number): string {
	const d = new Date(at);
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function parseIsoDay(value: string): number {
	const [y, m, d] = value.split("-").map(Number);
	return new Date(y ?? 2027, (m ?? 1) - 1, d ?? 1).getTime();
}

/** "Hari ini, 08:12", "Kemarin, 19:40" or "05 Jan 2027". */
export function fmtRelativeDay(at: number, now = Date.now()): string {
	const today = startOfDay(now);
	if (at >= today) return `Hari ini, ${fmtTime(at)}`;
	if (at >= addDays(today, -1)) return `Kemarin, ${fmtTime(at)}`;
	return fmtDate(at);
}

/** Notification time: "08:42" today, "Kemarin", or "07 Jan". */
export function fmtNoticeTime(at: number, now = Date.now()): string {
	const today = startOfDay(now);
	if (at >= today) return fmtTime(at);
	if (at >= addDays(today, -1)) return "Kemarin";
	return fmtDay(at);
}

/** mm:ss or hh:mm:ss for payment countdowns. */
export function fmtCountdown(ms: number): string {
	const total = Math.max(0, Math.floor(ms / 1000));
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = total % 60;
	return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

export function slugify(value: string): string {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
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
	downloadBlob(filename, new Blob([`\ufeff${rows.map((row) => row.map(escape).join(",")).join("\n")}`], { type: "text/csv;charset=utf-8" }));
}

export function downloadBlob(filename: string, blob: Blob): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
