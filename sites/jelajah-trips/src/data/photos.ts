import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/photos/*.jpg", { eager: true });

/** Descriptive alt text for every photo, written after looking at each one. */
export const PHOTO_ALT = {
	"padar-sunrise": "A traveller wrapped in an ikat cloth watches sunrise over Padar Island's curving bay and anchored boats",
	"padar-aerial": "Padar Island's three crescent bays and golden ridges seen from the summit viewpoint",
	"padar-dusk": "Padar's red ridges and a bay full of anchored boats under a violet dusk sky",
	"komodo-dragon": "A Komodo dragon resting on the dry forest floor of Komodo National Park",
	"phinisi-komodo": "A wooden phinisi boat cruising past the brown hills of the Komodo islands",
	"labuan-bajo-harbour": "Dozens of boats anchored in Labuan Bajo harbour at golden hour with small islands beyond",
	"bromo-sunrise": "Batok cone and smoking Bromo crater at sunrise, with steam clouds lit pink",
	"bromo-misty": "Mount Bromo and Semeru rising above a sea of morning mist in the Tengger caldera",
	"bromo-jeep": "A yellow jeep crossing the black sand sea below the green ridges of the Tengger caldera",
	"ijen-crater": "Kawah Ijen's turquoise acid lake with clouds of sulphur steam drifting over the crater wall",
	"ijen-hiker": "A hiker in a mustard shawl standing among sulphur rocks above the turquoise Ijen crater lake",
	"ijen-lake": "The Ijen crater lake in bright morning light, ringed by rust and grey volcanic cliffs",
	"borobudur-sunrise": "Bell-shaped stupas on Borobudur's upper terrace in soft sunrise haze",
	"borobudur-stupas": "Latticed stone stupas on Borobudur's circular terraces under a blue sky",
	"borobudur-buddha": "A seated stone Buddha on Borobudur looking out over green forest towards Merapi",
	prambanan: "The tall spires of Prambanan temple at the end of a stone path on a clear day",
	kelingking: "Kelingking cliff on Nusa Penida dropping into turquoise water and a white beach",
	"manta-snorkel": "Reef manta rays gliding beneath the surface off Nusa Penida",
	"ubud-terraces": "Stepped rice terraces under tall coconut palms near Ubud",
	"ubud-terraces-aerial": "Bright green rice terraces curving between palm trees, seen from above",
	"cycling-paddies": "Two cyclists riding a quiet lane between flooded green rice paddies",
	"market-chillies": "Baskets of red chillies, shallots and aubergines at a morning market stall in Bali",
	offerings: "Woven palm-leaf offering baskets decorated with flowers on a temple ledge in Ubud",
	piaynemo: "Piaynemo's mushroom-shaped karst islands in turquoise water, with a speedboat wake",
	"raja-ampat-karst": "Forested limestone islets and a small jetty in a calm Raja Ampat lagoon",
	"piaynemo-view": "Green karst islets scattered across clear blue water in Raja Ampat",
	"reef-fish": "A school of pink anthias over sea fans and hard coral on a Raja Ampat reef",
	"reef-snorkeller": "A snorkeller in a black wetsuit floating over a dense field of plate corals",
	"toba-hills": "Lake Toba and the Samosir shoreline seen from forested hills under a broken sky",
	"toba-morning-boat": "A wooden ferry crossing the calm grey water of Lake Toba at dawn",
	"batak-houses": "A row of Batak Toba houses with soaring saddle-shaped roofs and carved gables",
	"batak-carvings": "A carved Batak house above stone figures in a village on Samosir",
	"toraja-roof": "The sweeping boat-shaped roof and painted gable of a Toraja tongkonan house",
	"toraja-carving": "Close detail of red, black and white pa'ssura carvings on a tongkonan wall",
	"kota-tua": "Visitors walking across Fatahillah Square in front of the white colonial museum in Kota Tua, Jakarta",
	"kerak-telor": "Vendors cooking kerak telor over charcoal at a street stall in Jakarta",
	"satay-smoke": "Satay skewers smoking over a charcoal grill at a night market",
	"warung-snacks": "An older woman at a warung counter lined with traditional snacks and a brass kettle",
	"rinjani-crater": "Segara Anak crater lake and the new cone inside Rinjani's caldera from the summit",
	"rinjani-summit": "Three hikers raising their arms on Rinjani's crater rim above the caldera",
	"rinjani-trail": "Hikers with backpacks walking a grassy trail through misty Rinjani foothills",
	"gili-turtle": "A green sea turtle surfacing for air in clear water off the Gili islands",
	"gili-snorkel": "A snorkeller and a green turtle over coral heads in clear blue water",
	"gili-beach": "A thatched shade umbrella and a driftwood swing on a white Gili beach",
} as const;

export type PhotoName = keyof typeof PHOTO_ALT;

export function photo(name: PhotoName): ImageMetadata {
	const file = files[`../assets/photos/${name}.jpg`];
	if (!file) throw new Error(`Missing photo ${name}`);
	return file.default;
}

export function alt(name: PhotoName): string {
	return PHOTO_ALT[name];
}
