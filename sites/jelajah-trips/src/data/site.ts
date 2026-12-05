/** Brand facts used by the layout, JSON-LD, llms.txt and the footer. Every fact is fictional. */
export const SITE = {
	name: "Jelajah Trips",
	tagline: "Small-group trips across Indonesia, run by the people who live there.",
	description:
		"Jelajah Trips is an Indonesian marketplace for tours and activities run by local operators: Komodo, Bromo, Borobudur, Bali, Raja Ampat, Lake Toba, Toraja, Lombok and Jakarta, with per-person prices that already include every fee.",
	/** The schema.org type of the business, for example ClothingStore, Dentist or TravelAgency. */
	schemaType: "TravelAgency",
	/** .example is reserved for documentation, so these addresses can never reach a real inbox. */
	email: "hello@jelajah.example",
	/** Jakarta numbers never start with 0 after the area code, so this cannot ring a real line. */
	telephone: "+62 21 0418 2290",
	whatsapp: "+62 21 0418 2291",
	address: {
		streetAddress: "Jl. Cikini Raya 42, Lantai 3",
		addressLocality: "Jakarta Pusat",
		addressRegion: "DKI Jakarta",
		postalCode: "10330",
	},
	hours: "Every day, 06:00 to 22:00 WIB",
	openingHours: "Mo-Su 06:00-22:00",
	themeColor: "#123d2e",
	founded: 2019,
	payments: ["Visa and Mastercard", "BCA virtual account", "Mandiri virtual account", "BNI virtual account", "BRI virtual account", "QRIS", "GoPay", "OVO", "DANA", "ShopeePay"],
} as const;

/** Policies shown in the help centre, the footer, llms.txt and the checkout. */
export const POLICIES = {
	pricing:
		"Every price is per person and already includes the operator's fee, government tax, national park and entrance tickets where listed as included, and our service fee. The total at checkout is the total you pay.",
	cancellation:
		"Trips marked Free cancellation refund in full up to the cut-off shown on each trip (usually 24 or 48 hours before the start). Later cancellations follow the timeline on the trip page. Refunds go back to the original payment method within 3 to 7 working days.",
	weather:
		"If an operator cancels for weather, sea state or a volcanic alert, you choose a new date or a full refund. We never charge for a cancellation the operator makes.",
	seats:
		"Seats left come straight from the operator's departure list. When a date shows 3 seats left, three seats are left.",
	support: "Our Jakarta team answers chat and email every day from 06:00 to 22:00 WIB, and operators carry a 24-hour field number on every voucher.",
} as const;
