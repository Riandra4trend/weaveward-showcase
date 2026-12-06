const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const twoDecimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** "Rp 12.450.000" with a no-break space, so an amount never wraps after "Rp". */
export function rp(value: number): string {
	return rupiah.format(Math.round(value)).replace(/\s/g, "\u00a0");
}

/** Compact rupiah in the Indonesian style: "Rp 6,52 M" (miliar), "Rp 450 jt" (juta), "Rp 85 rb" (ribu). */
export function rpShort(value: number): string {
	const sign = value < 0 ? "-" : "";
	const abs = Math.abs(value);
	const nb = "\u00a0";
	if (abs >= 1e9) return `${sign}Rp${nb}${twoDecimal.format(abs / 1e9)}${nb}M`;
	if (abs >= 1e6) return `${sign}Rp${nb}${abs >= 1e8 ? integer.format(abs / 1e6) : oneDecimal.format(abs / 1e6)}${nb}jt`;
	if (abs >= 1e3) return `${sign}Rp${nb}${integer.format(abs / 1e3)}${nb}rb`;
	return `${sign}Rp${nb}${integer.format(abs)}`;
}

/** Axis ticks: "6,5 M", "450 jt" without the currency symbol. */
export function axisRp(value: number): string {
	const abs = Math.abs(value);
	if (abs >= 1e9) return `${twoDecimal.format(value / 1e9)}\u00a0M`;
	if (abs >= 1e6) return `${integer.format(value / 1e6)}\u00a0jt`;
	if (abs >= 1e3) return `${integer.format(value / 1e3)}\u00a0rb`;
	return integer.format(value);
}

export function num(value: number): string {
	return integer.format(value);
}

export function dec(value: number): string {
	return twoDecimal.format(value);
}

/** 0.1234 -> "12,3%" */
export function pct(ratio: number, digits = 1): string {
	if (!Number.isFinite(ratio)) return "0%";
	return `${new Intl.NumberFormat("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(ratio * 100)}%`;
}

export function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

export function plural(count: number, one: string, many = `${one}s`): string {
	return `${num(count)} ${count === 1 ? one : many}`;
}
