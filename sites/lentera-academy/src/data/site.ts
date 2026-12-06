/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Lentera Academy",
	tagline: "Light the next step of your career.",
	description:
		"Lentera Academy is an online and hybrid academy in Jakarta and Yogyakarta that teaches working professionals and fresh graduates data analytics, UI/UX design, digital marketing, web development and product management through live cohorts and self-paced courses.",
	/** The schema.org type of the business. */
	schemaType: "EducationalOrganization",
	founded: "2021",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@lentera.example",
	corporateEmail: "teams@lentera.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0491 2200",
	whatsapp: "+62 21 0491 2201",
	address: {
		streetAddress: "Jl. Cikini Raya No. 48, Menteng",
		addressLocality: "Jakarta Pusat",
		addressRegion: "DKI Jakarta",
		postalCode: "10330",
	},
	themeColor: "#3730A3",
	priceRange: "Rp 890.000 to Rp 11.900.000",
	/**
	 * The date the demo's data is written against: cohort seats, early-bird deadlines and the
	 * learner dashboard all read from this, so the demo stays coherent whenever it is opened.
	 */
	today: "2026-12-06",
} as const;

export interface Campus {
	slug: string;
	city: "Jakarta" | "Yogyakarta";
	name: string;
	streetAddress: string;
	addressLocality: string;
	addressRegion: string;
	postalCode: string;
	hours: string;
	note: string;
}

export const CAMPUSES: Campus[] = [
	{
		slug: "jakarta",
		city: "Jakarta",
		name: "Lentera Studio Cikini",
		streetAddress: "Jl. Cikini Raya No. 48, Menteng",
		addressLocality: "Jakarta Pusat",
		addressRegion: "DKI Jakarta",
		postalCode: "10330",
		hours: "Weekdays 17.30 to 22.00 WIB, Saturday 08.30 to 17.00 WIB",
		note: "Five minutes on foot from Cikini commuter line station. Two classrooms for 24 learners each and a quiet study corner",
	},
	{
		slug: "yogyakarta",
		city: "Yogyakarta",
		name: "Lentera Studio Kotabaru",
		streetAddress: "Jl. Suroto No. 12, Kotabaru",
		addressLocality: "Yogyakarta",
		addressRegion: "DI Yogyakarta",
		postalCode: "55224",
		hours: "Weekdays 17.30 to 22.00 WIB, Saturday 08.30 to 17.00 WIB",
		note: "Ten minutes from Tugu station by ojek. One classroom for 20 learners and a project room with whiteboard walls",
	},
];

export const PAYMENT_METHODS = ["QRIS", "BCA virtual account", "Mandiri virtual account", "BNI virtual account", "Credit or debit card", "GoPay", "OVO"] as const;

export const POLICY = {
	promo: { code: "LENTERA20", percent: 20, appliesTo: "self-paced courses only" },
	threeMonthMin: 1_000_000,
	sixMonthMin: 3_000_000,
	sixMonthFeePercent: 4,
	refundDays: 7,
	pathDiscountPercent: 15,
};

export const NAV = [
	{ label: "Courses", path: "/courses/" },
	{ label: "Paths", path: "/paths/" },
	{ label: "Mentors", path: "/mentors/" },
	{ label: "For teams", path: "/corporate/" },
	{ label: "Blog", path: "/blog/" },
	{ label: "FAQ", path: "/faq/" },
] as const;
