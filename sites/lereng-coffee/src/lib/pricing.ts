/** Pricing rules shared by the product pages, the subscription builder, the cart and llms.txt. */

export type BeanSize = "200g" | "500g" | "1kg";
export type DripSize = "box10" | "box20";
export type Size = BeanSize | DripSize;
export type Grind = "whole" | "espresso" | "v60" | "french";
export type Frequency = 1 | 2 | 4;

export const BEAN_SIZES: { key: BeanSize; label: string; note: string; factor: number }[] = [
	{ key: "200g", label: "200 g", note: "About 13 cups", factor: 1 },
	{ key: "500g", label: "500 g", note: "About 33 cups", factor: 2.3 },
	{ key: "1kg", label: "1 kg", note: "About 66 cups", factor: 4.2 },
];

export const DRIP_SIZES: { key: DripSize; label: string; note: string; factor: number }[] = [
	{ key: "box10", label: "Box of 10", note: "10 single cups", factor: 1 },
	{ key: "box20", label: "Box of 20", note: "20 single cups", factor: 1.85 },
];

/** Grinding to order costs a little: the grinder is purged and calibrated for every bag. */
export const GRINDS: { key: Grind; label: string; note: string; fee: number }[] = [
	{ key: "whole", label: "Whole bean", note: "Freshest, grind at home", fee: 0 },
	{ key: "espresso", label: "Espresso", note: "Fine, dialled for 18 g shots", fee: 8000 },
	{ key: "v60", label: "V60", note: "Medium fine, for pour-over", fee: 5000 },
	{ key: "french", label: "French press", note: "Coarse, also for cold brew", fee: 5000 },
];

export const FREQUENCIES: { key: Frequency; label: string; discount: number; perYear: number }[] = [
	{ key: 1, label: "Every week", discount: 0.15, perYear: 52 },
	{ key: 2, label: "Every 2 weeks", discount: 0.12, perYear: 26 },
	{ key: 4, label: "Every 4 weeks", discount: 0.1, perYear: 13 },
];

/** The base price of the roaster's choice subscription per 200 g. */
export const ROASTERS_CHOICE_BASE = 118000;

const roundThousand = (value: number) => Math.round(value / 1000) * 1000;

export function sizeFactor(size: Size): number {
	return [...BEAN_SIZES, ...DRIP_SIZES].find((option) => option.key === size)?.factor ?? 1;
}

export function grindFee(grind: Grind, size: Size): number {
	const fee = GRINDS.find((option) => option.key === grind)?.fee ?? 0;
	// Bigger bags take longer to grind in batches, so the fee scales gently with size.
	if (size === "500g") return fee * 2;
	if (size === "1kg") return fee * 3;
	return fee;
}

/** Price of one bag: the base price is for 200 g (or a box of 10 drip bags). */
export function coffeePrice(basePrice: number, size: Size, grind: Grind = "whole"): number {
	const isDrip = size === "box10" || size === "box20";
	return roundThousand(basePrice * sizeFactor(size)) + (isDrip ? 0 : grindFee(grind, size));
}

export function subscriptionPrice(basePrice: number, size: BeanSize, grind: Grind, frequency: Frequency) {
	const full = coffeePrice(basePrice, size, grind);
	const plan = FREQUENCIES.find((option) => option.key === frequency) ?? FREQUENCIES[2]!;
	const perDelivery = roundThousand(full * (1 - plan.discount));
	return {
		full,
		perDelivery,
		saving: full - perDelivery,
		savingPerYear: (full - perDelivery) * plan.perYear,
		discount: plan.discount,
		perYear: plan.perYear,
	};
}

export const SHIPPING = [
	{
		key: "jne",
		label: "JNE Reguler",
		eta: "2 to 3 working days across Indonesia",
		price: 18000,
		freeOver: 350000,
		bandungOnly: false,
	},
	{
		key: "sicepat",
		label: "SiCepat BEST",
		eta: "1 to 2 working days to Java and Bali",
		price: 24000,
		freeOver: null,
		bandungOnly: false,
	},
	{
		key: "gosend",
		label: "GoSend Instant",
		eta: "Within 2 hours, Bandung only, 08:00 to 17:00",
		price: 28000,
		freeOver: null,
		bandungOnly: true,
	},
] as const;

export type ShippingKey = (typeof SHIPPING)[number]["key"];

export const PAYMENTS = [
	{ key: "qris", label: "QRIS", note: "Scan with any bank or e-wallet app" },
	{ key: "va", label: "Bank virtual account", note: "BCA, Mandiri, BNI, BRI or Permata" },
	{ key: "ewallet", label: "E-wallet", note: "GoPay, OVO, DANA or ShopeePay" },
] as const;

export type PaymentKey = (typeof PAYMENTS)[number]["key"];
