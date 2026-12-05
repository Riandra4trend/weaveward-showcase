/** The public price list. Fictional prices in rupiah, valid for 2026 and 2027. */
import type { TreatmentSlug } from "./treatments";

export interface PriceItem {
	name: string;
	from: number;
	to?: number;
	unit?: string;
	note?: string;
}

export interface PriceGroup {
	id: string;
	title: string;
	treatment?: TreatmentSlug;
	items: PriceItem[];
}

export const PRICE_GROUPS: PriceGroup[] = [
	{
		id: "general",
		title: "Check-ups and prevention",
		treatment: "checkup-scaling",
		items: [
			{ name: "General consultation", from: 250000 },
			{ name: "Check-up", from: 350000 },
			{ name: "Check-up with scaling, polishing and bitewing X-rays", from: 650000 },
			{ name: "Scaling and polishing only", from: 450000 },
			{ name: "Fluoride varnish", from: 250000 },
			{ name: "Periapical X-ray", from: 150000, unit: "per image" },
			{ name: "Panoramic X-ray", from: 350000, note: "Kemang on site; Dago at the partner lab next door" },
		],
	},
	{
		id: "restorative",
		title: "Fillings and root canals",
		treatment: "fillings",
		items: [
			{ name: "Composite filling, small", from: 450000, unit: "per tooth" },
			{ name: "Composite filling, medium to large", from: 700000, to: 1200000, unit: "per tooth" },
			{ name: "Root canal treatment, front tooth", from: 1800000, to: 2500000, unit: "per tooth" },
			{ name: "Root canal treatment, molar", from: 3200000, to: 4500000, unit: "per tooth" },
			{ name: "Zirconia crown", from: 4500000, to: 6500000, unit: "per tooth" },
			{ name: "Simple extraction", from: 500000, unit: "per tooth" },
			{ name: "Wisdom tooth surgery", from: 2500000, to: 5000000, unit: "per tooth" },
		],
	},
	{
		id: "orthodontics",
		title: "Braces and aligners",
		treatment: "orthodontics",
		items: [
			{ name: "Orthodontic consultation with 3D scan", from: 500000, note: "Deducted from your treatment if you go ahead" },
			{ name: "Metal braces, full treatment", from: 12000000, to: 18000000 },
			{ name: "Ceramic braces, full treatment", from: 18000000, to: 25000000 },
			{ name: "Clear aligners, full treatment", from: 35000000, to: 75000000 },
			{ name: "Replacement retainer", from: 1500000, unit: "per arch" },
		],
	},
	{
		id: "cosmetic",
		title: "Whitening and implants",
		treatment: "whitening",
		items: [
			{ name: "Take-home whitening trays with gel", from: 1900000 },
			{ name: "In-clinic whitening", from: 2500000 },
			{ name: "In-clinic whitening with take-home trays", from: 4000000 },
			{ name: "Single implant with abutment and crown", from: 15000000, to: 25000000, unit: "per tooth" },
			{ name: "Bone graft", from: 3500000 },
			{ name: "Night guard", from: 2200000 },
		],
	},
	{
		id: "children",
		title: "Children and emergencies",
		treatment: "childrens-dentistry",
		items: [
			{ name: "Children's check-up", from: 300000 },
			{ name: "Children's check-up with fluoride varnish", from: 550000 },
			{ name: "Fissure sealant", from: 300000, unit: "per tooth" },
			{ name: "Filling on a baby tooth", from: 400000, to: 900000, unit: "per tooth" },
			{ name: "Emergency assessment with X-ray", from: 400000 },
			{ name: "Same-day emergency treatment", from: 400000, to: 1500000 },
		],
	},
];

export const PAYMENT_METHODS = [
	{ name: "Cash", detail: "Rupiah only, at reception" },
	{ name: "Debit cards", detail: "All GPN debit cards" },
	{ name: "Credit cards", detail: "Visa, Mastercard and JCB" },
	{ name: "QRIS", detail: "Scan with any banking or e-wallet app" },
	{ name: "Bank transfer", detail: "Virtual account issued on your receipt" },
	{ name: "0 percent instalments", detail: "Orthodontics only, 3, 6 or 12 months" },
] as const;

export const INSTALMENT_BANKS = ["BCA", "Mandiri", "BNI", "BRI", "CIMB Niaga"] as const;
export const INSTALMENT_TENORS = [3, 6, 12] as const;
export const INSTALMENT_MINIMUM = 3000000;
