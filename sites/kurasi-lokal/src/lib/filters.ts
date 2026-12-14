/** Price bands for listing filters, shared by the server-rendered options and the client filter script. */
export const PRICE_BANDS = [
	{ id: "under-200", label: "Under Rp 200.000", min: 0, max: 199_999 },
	{ id: "200-300", label: "Rp 200.000 to Rp 300.000", min: 200_000, max: 300_000 },
	{ id: "300-500", label: "Rp 300.001 to Rp 500.000", min: 300_001, max: 500_000 },
	{ id: "over-500", label: "Over Rp 500.000", min: 500_001, max: Number.MAX_SAFE_INTEGER },
] as const;

export const PRICE_RANGES: Record<string, [number, number]> = Object.fromEntries(PRICE_BANDS.map((band) => [band.id, [band.min, band.max]]));
