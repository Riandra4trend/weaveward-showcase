/** Content for the location, facilities, progress, developer and FAQ pages. Every place name marked fictional is invented. */

/* ---------- location ---------- */

export type PlaceCategory = "transport" | "shopping" | "schools" | "health" | "leisure";

export const PLACE_CATEGORIES: { key: PlaceCategory; label: string; icon: "train" | "bag" | "school" | "health" | "tree" }[] = [
	{ key: "transport", label: "Transport", icon: "train" },
	{ key: "shopping", label: "Shopping", icon: "bag" },
	{ key: "schools", label: "Schools", icon: "school" },
	{ key: "health", label: "Hospitals", icon: "health" },
	{ key: "leisure", label: "Parks and leisure", icon: "tree" },
];

export interface Place {
	id: string;
	name: string;
	category: PlaceCategory;
	minutes: number;
	mode: "drive" | "walk";
	km: number;
	note: string;
	x: number;
	y: number;
}

/** Map coordinates use the 1000 x 700 viewBox of the illustrated area map. */
export const PLACES: Place[] = [
	{ id: "toll", name: "BSD toll gate, Jakarta to Serpong toll road", category: "transport", minutes: 4, mode: "drive", km: 2.1, note: "About 35 minutes to Senayan outside the rush hour", x: 612, y: 262 },
	{ id: "rawabuntu", name: "Rawa Buntu KRL station", category: "transport", minutes: 7, mode: "drive", km: 3, note: "KRL Commuter Line to Tanah Abang in about 45 minutes", x: 196, y: 296 },
	{ id: "cisauk", name: "Cisauk KRL station", category: "transport", minutes: 9, mode: "drive", km: 4.2, note: "Feeder shuttle every 20 minutes from the lobby in peak hours", x: 236, y: 566 },
	{ id: "airport", name: "Soekarno-Hatta Airport", category: "transport", minutes: 40, mode: "drive", km: 32, note: "Via the airport toll road; allow longer on Friday evenings", x: 950, y: 70 },
	{ id: "mall", name: "Serpong Grand Mall (fictional)", category: "shopping", minutes: 5, mode: "drive", km: 2.4, note: "Department store, cinema and a supermarket", x: 690, y: 318 },
	{ id: "promenade", name: "Lakeside Promenade (fictional)", category: "shopping", minutes: 6, mode: "drive", km: 2.8, note: "Open-air cafes and restaurants on the lake edge", x: 812, y: 540 },
	{ id: "pasar", name: "Pasar Modern Sektor XIV (fictional)", category: "shopping", minutes: 8, mode: "walk", km: 0.6, note: "Covered fresh market, open from 05:00", x: 438, y: 448 },
	{ id: "lumina", name: "Lumina International School (fictional)", category: "schools", minutes: 6, mode: "drive", km: 2.6, note: "Kindergarten to grade 12, bilingual curriculum", x: 392, y: 172 },
	{ id: "cendekia", name: "SMA Cendekia Serpong (fictional)", category: "schools", minutes: 8, mode: "drive", km: 3.4, note: "National curriculum senior high school", x: 628, y: 584 },
	{ id: "prasada", name: "Universitas Prasada (fictional)", category: "schools", minutes: 10, mode: "drive", km: 4.8, note: "Business and engineering faculties", x: 866, y: 646 },
	{ id: "hospital", name: "RS Harapan Serpong (fictional)", category: "health", minutes: 7, mode: "drive", km: 3.1, note: "General hospital with a 24 hour emergency room", x: 322, y: 470 },
	{ id: "clinic", name: "Klinik Medika Sektor XIV (fictional)", category: "health", minutes: 5, mode: "walk", km: 0.4, note: "GP, dental and a pharmacy, open daily", x: 618, y: 452 },
	{ id: "lake", name: "Taman Telaga lake park (fictional)", category: "leisure", minutes: 5, mode: "walk", km: 0.35, note: "9 hectare park with a 2.4 km jogging loop", x: 742, y: 440 },
	{ id: "golf", name: "Serpong Hijau golf course (fictional)", category: "leisure", minutes: 5, mode: "drive", km: 2, note: "18 holes, visible from the west-facing homes", x: 296, y: 236 },
];

export const SITE_ON_MAP = { x: 520, y: 372 } as const;

/* ---------- facilities ---------- */

export interface Facility {
	name: string;
	level: string;
	icon: "pool" | "dumbbell" | "book" | "child" | "tree" | "key" | "bolt" | "parcel" | "shield" | "sun";
	body: string;
	photo?: string;
	photoAlt?: string;
}

export const FACILITIES: Facility[] = [
	{ name: "25 m lap pool", level: "Level 4 deck", icon: "pool", body: "Four lanes with an infinity edge facing the lake park, a shaded deck and day beds. Open 06:00 to 21:00.", photo: "pool-infinity", photoAlt: "An infinity-edge pool with timber loungers and city towers beyond" },
	{ name: "Children's pool and splash deck", level: "Level 4 deck", icon: "child", body: "A 45 cm deep pool beside the lap pool, fenced, with a lifeguard on weekends and public holidays.", photo: "pool-edge", photoAlt: "A long blue pool edge running towards a waterfront skyline under a bright sky" },
	{ name: "Gym and studio", level: "Level 4", icon: "dumbbell", body: "Cardio, free weights and a separate studio for yoga and classes, with full-height glass onto the garden. Open 05:00 to 23:00.", photo: "gym", photoAlt: "A timber-floored gym with treadmills and weight machines beside tall windows" },
	{ name: "Library lounge and co-working", level: "Level 4", icon: "book", body: "Twenty-four work seats, two bookable meeting rooms and a reading lounge with fast fibre included in the service charge.", photo: "library", photoAlt: "A wood-panelled library lounge with full bookshelves and green velvet chairs" },
	{ name: "Arrival lobby", level: "Level 1", icon: "key", body: "Double-height marble lobby with a 24 hour concierge, drop-off under cover and a lounge for waiting guests.", photo: "lobby", photoAlt: "A modern lobby with marble floors in a radiating pattern and stone-clad walls" },
	{ name: "Sky garden", level: "Level 4 deck", icon: "tree", body: "A planted courtyard of 1,400 m2 with a 300 m jogging track, a BBQ terrace and shaded seating.", photo: "garden", photoAlt: "A courtyard between buildings thick with tropical planting and hanging greenery" },
	{ name: "Pool deck from above", level: "Level 4 deck", icon: "sun", body: "The whole deck is planned to catch the morning sun and sit in the tower's shade by mid-afternoon.", photo: "pool-aerial", photoAlt: "An aerial view of a podium deck with a pool, palm trees and loungers beside a curved tower" },
	{ name: "EV charging", level: "Levels 2 and 3", icon: "bolt", body: "Twenty-four charging bays at launch, with cabling in place for every residents' bay." },
	{ name: "Parcel room", level: "Level 1", icon: "parcel", body: "Lockers with app notifications and a chilled section for groceries." },
	{ name: "Security and access", level: "All levels", icon: "shield", body: "24 hour security, CCTV in common areas and card access to lifts that only stop at your floor." },
];

export const INTERIOR_GALLERY = [
	{ photo: "living-skyline", alt: "A warm timber living room with low armchairs and a wall of glass over a hazy city", caption: "Living room mood, Lazuardi 3 bedroom" },
	{ photo: "kitchen", alt: "An open kitchen with a grey marble island, a steel hood and glass pendant lights", caption: "Kitchen finish: stone counter and induction hob" },
	{ photo: "bedroom", alt: "A calm bedroom with a teal bedspread, sheer curtains and a full-height window", caption: "Bedroom with full-height glazing" },
	{ photo: "bathroom", alt: "A marble bathroom with a freestanding tub and a tall window", caption: "Penthouse ensuite finish" },
];

/* ---------- construction progress ---------- */

export interface Milestone {
	date: string;
	iso: string;
	title: string;
	body: string;
	state: "done" | "current" | "next";
}

export const PROGRESS = {
	overall: 14,
	stage: "Raft foundation and basement slab",
	stageProgress: 35,
	updated: "6 December 2026",
	nextUpdate: "6 January 2027",
};

export const MILESTONES: Milestone[] = [
	{ date: "14 March 2026", iso: "2026-03-14", title: "Groundbreaking", body: "Site handed over to the main contractor, hoarding and site offices set up, soil investigation confirmed.", state: "done" },
	{ date: "April to July 2026", iso: "2026-07-31", title: "Bored piling", body: "286 bored piles of 1.0 to 1.2 m diameter driven to 32 m; every pile load tested before sign-off.", state: "done" },
	{ date: "August to November 2026", iso: "2026-11-28", title: "Basement excavation", body: "Diaphragm wall completed and excavation taken to 9.5 m for two basement levels.", state: "done" },
	{ date: "December 2026 to March 2027", iso: "2027-03-31", title: "Raft foundation and basement slab", body: "First raft pour of 1,850 m3 completed on 29 November; the second and third pours follow in December and January.", state: "current" },
	{ date: "April to September 2027", iso: "2027-09-30", title: "Podium structure", body: "Levels 1 to 4: lobby, parking and the facilities deck. The show unit opens in the marketing gallery during this stage.", state: "next" },
	{ date: "October 2027 to April 2028", iso: "2028-04-30", title: "Tower structure and topping off", body: "Typical floors on an 8 day cycle; topping off planned for April 2028.", state: "next" },
	{ date: "March to September 2028", iso: "2028-09-30", title: "Facade, services and interiors", body: "Curtain wall, lifts, air conditioning, kitchens and bathrooms, floor by floor from the bottom up.", state: "next" },
	{ date: "October to November 2028", iso: "2028-11-30", title: "Testing and certificate of occupancy", body: "Systems commissioning, fire tests and the SLF inspection by the city.", state: "next" },
	{ date: "Q4 2028", iso: "2028-12-15", title: "Handover", body: "Joint inspection with each buyer, keys, and the start of the 180 day defects period.", state: "next" },
];

export const SITE_LOG = [
	{ date: "29 November 2026", text: "First raft pour finished in 19 hours with 212 truck mixers, monitored for temperature for 7 days" },
	{ date: "28 November 2026", text: "Excavation reached the final level of 9.5 m below ground" },
	{ date: "14 October 2026", text: "Dewatering wells switched to the reduced-flow phase after the rainy season began" },
	{ date: "31 July 2026", text: "Last of the 286 bored piles accepted after load testing" },
];

/* ---------- developer ---------- */

export const PROJECTS = [
	{ name: "Griya Teras Bintaro", year: "2014", place: "Bintaro, Tangerang Selatan", homes: 86, kind: "Townhouses" },
	{ name: "Lintang Park Serpong", year: "2019", place: "Serpong, Tangerang Selatan", homes: 312, kind: "Apartments in two towers" },
	{ name: "Sawala Townhouses", year: "2023", place: "Alam Sutera, Tangerang", homes: 54, kind: "Courtyard townhouses" },
	{ name: "Arunika Residences", year: "2028", place: "BSD City, Tangerang Selatan", homes: 164, kind: "Residential tower, under construction" },
];

export const TEAM = [
	{ role: "Developer", name: "PT Lintang Graha Properti (fictional)", body: "Land, funding, sales and the promise on the handover date." },
	{ role: "Architect", name: "Studio Rangka Arsitek (fictional)", body: "The curved tower, the floor plates and the facilities deck." },
	{ role: "Landscape", name: "Teduh Lanskap (fictional)", body: "The sky garden planting, chosen for shade and low watering." },
	{ role: "Main contractor", name: "PT Beton Nusantara Konstruksi (fictional)", body: "Structure, facade and the weekly site photographs." },
];

/* ---------- highlights ---------- */

export const HIGHLIGHTS = {
	location: [
		"4 minutes to the BSD toll gate on the Jakarta to Serpong toll road",
		"7 minutes to Rawa Buntu KRL station, with a peak-hour shuttle",
		"5 minutes' walk to a 9 hectare lake park",
	],
	facilities: ["25 m lap pool and children's pool on the level 4 deck", "Gym, studio, library lounge and co-working", "1,400 m2 sky garden with a 300 m jogging track"],
	sustainability: [
		"Low-E double glazing on the west and east facades to cut afternoon heat",
		"300 m3 rainwater tank that irrigates the gardens in the dry season",
		"24 EV charging bays at launch, with cabling for every bay",
		"Inverter air conditioning and LED lighting with motion sensors in corridors",
	],
	sustainabilityNote: "These are design features in the approved drawings, not a green building certification.",
};
