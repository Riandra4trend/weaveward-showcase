/** Shared shapes for the fictional Inapura catalogue. Every name, price and review is invented. */

export type RegionSlug = "bali" | "jakarta" | "yogyakarta" | "bandung" | "labuan-bajo" | "lombok" | "surabaya" | "malang";

export type TravellerType = "family" | "couple" | "solo" | "business";

export type PropertyType = "Hotel" | "Resort" | "Villa" | "Boutique hotel" | "Guesthouse";

export type AmenityKey =
	| "pool"
	| "private-pool"
	| "wifi"
	| "breakfast"
	| "parking"
	| "airport-transfer"
	| "spa"
	| "gym"
	| "restaurant"
	| "bar"
	| "beachfront"
	| "kids-club"
	| "family-rooms"
	| "kitchen"
	| "accessible"
	| "meeting-rooms"
	| "laundry"
	| "yoga"
	| "bicycles"
	| "shuttle";

/** File names (without .jpg) in src/assets/photos. */
export type PhotoKey =
	| "hero-padar"
	| "dest-bali"
	| "dest-yogyakarta"
	| "dest-labuan-bajo"
	| "dest-jakarta"
	| "dest-lombok"
	| "dest-bandung"
	| "dest-surabaya"
	| "dest-malang"
	| "pool-villa-sunset"
	| "villa-aerial-roofs"
	| "pool-lap-garden"
	| "pool-white-villa"
	| "pool-villa-palms"
	| "villa-aerial-garden"
	| "pool-tropical-resort"
	| "resort-cliff"
	| "pool-rooftop-skyline"
	| "pool-infinity-city"
	| "pool-city-courtyard"
	| "pool-colonial"
	| "resort-garden-pool"
	| "pool-infinity-ocean"
	| "terrace-ocean-loungers"
	| "resort-thatched-pool"
	| "resort-thatched-house"
	| "villa-cliff-white"
	| "heritage-facade-night"
	| "cliff-deck-ocean"
	| "room-rattan-king"
	| "room-batik-king"
	| "room-tufted-king"
	| "room-modern-king"
	| "room-arched-queen"
	| "room-monochrome"
	| "room-twin-tropical"
	| "room-villa-wood"
	| "room-canopy-villa"
	| "room-city-suite"
	| "lobby-modern"
	| "lobby-heritage"
	| "breakfast-poolside"
	| "breakfast-table"
	| "bath-modern"
	| "bath-marble";

export interface Photo {
	key: PhotoKey;
	/** Describes what the photo shows at this property. */
	alt: string;
}

export interface Faq {
	question: string;
	answer: string;
}

export interface Room {
	/** Unique within the hotel, kebab-case, for example "deluxe-garden". */
	id: string;
	name: string;
	photo: Photo;
	/** For example "1 king bed" or "2 single beds". */
	bed: string;
	sizeM2: number;
	maxGuests: number;
	/** For example "Rice field view". */
	view: string;
	/** Room-only rate per night before the 21 percent tax and service, in rupiah. */
	baseRate: number;
	/** Three or four short features, for example "Rain shower". */
	features: string[];
	/** Only set when the inventory data says few rooms remain; drives the only scarcity message the site shows. */
	roomsLeft?: number;
}

export interface Review {
	author: string;
	/** Home city of the guest, for example "Surabaya". */
	from: string;
	type: TravellerType;
	/** Out of 10, one decimal. */
	rating: number;
	/** ISO date between 2026-08-01 and 2026-11-30. */
	date: string;
	title: string;
	body: string;
	/** For example "Deluxe Garden Room, 3 nights". */
	stayed: string;
}

export interface Landmark {
	name: string;
	km: number;
	minutes: number;
	mode: "walk" | "drive" | "boat";
}

export interface Hotel {
	slug: string;
	name: string;
	type: PropertyType;
	stars: 2 | 3 | 4 | 5;
	region: RegionSlug;
	/** Area slug from the destination's `areas`. */
	area: string;
	address: { street: string; locality: string; province: string; postalCode: string };
	lat: number;
	lng: number;
	/** One line in the property's voice. */
	tagline: string;
	/** Two short paragraphs. */
	description: string[];
	/** Three or four short reasons to stay. */
	highlights: string[];
	/** Five or six photos; the first is the cover. */
	photos: Photo[];
	/** Out of 10, one decimal. */
	rating: number;
	reviewCount: number;
	scores: { cleanliness: number; location: number; service: number; value: number };
	travellers: Record<TravellerType, { score: number; count: number }>;
	/** What guests mention most, with how many reviews mention it. */
	mentions: { label: string; count: number; tone: "positive" | "mixed" }[];
	/** Four reviews: one per traveller type. */
	reviews: Review[];
	amenities: AmenityKey[];
	rooms: Room[];
	/** Breakfast price per guest per night before tax, in rupiah. */
	breakfastPerPerson: number;
	/** True when every rate already includes breakfast. */
	breakfastIncluded: boolean;
	/** True when refundable rates can be paid at the property. */
	payAtHotel: boolean;
	/** Discount on the non-refundable saver rate, for example 0.1. */
	saverDiscount: number;
	cancellation: {
		/** Full refund until 23:59 local time this many days before check-in. */
		freeDays: number;
		/** After the free window, the partial charge applies until this many days before check-in; then the stay is non-refundable. */
		partialDays: number;
		partialCharge: "first-night" | "half";
	};
	checkIn: string;
	checkOut: string;
	policies: { children: string; deposit: string; pets: string; extra: string };
	landmarks: Landmark[];
	faq: Faq[];
}

export interface Area {
	slug: string;
	name: string;
	/** Short phrase, for example "Rice fields, yoga and slow mornings". */
	bestFor: string;
	description: string;
	lat: number;
	lng: number;
}

export interface MonthNote {
	month: "Jan" | "Feb" | "Mar" | "Apr" | "May" | "Jun" | "Jul" | "Aug" | "Sep" | "Oct" | "Nov" | "Dec";
	level: "best" | "good" | "wet" | "busy";
	note: string;
}

export interface Destination {
	slug: RegionSlug;
	name: string;
	province: string;
	island: string;
	timezone: "WIB" | "WITA";
	photo: Photo;
	tagline: string;
	intro: string[];
	/** The point "distance from" is measured to, for example the airport or the main square. */
	reference: { name: string; lat: number; lng: number };
	airport: string;
	areas: Area[];
	bestTime: { summary: string; months: MonthNote[] };
	gettingThere: string[];
	tips: string[];
	faq: Faq[];
}
