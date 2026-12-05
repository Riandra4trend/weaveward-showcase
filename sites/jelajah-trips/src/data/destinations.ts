import type { PhotoName } from "./photos";

export type TimeZone = "WIB" | "WITA" | "WIT";

export interface Destination {
	slug: string;
	name: string;
	province: string;
	island: string;
	/** One line for cards. */
	tagline: string;
	intro: string;
	image: PhotoName;
	gallery: PhotoName[];
	lat: number;
	lng: number;
	tz: TimeZone;
	airport: string;
	/** Hours from the nearest airport to where most trips start. */
	transferHours: number;
	/** 1 to 12, the months we recommend. */
	bestMonths: number[];
	bestSeason: string;
	gettingThere: string;
	stayLength: string;
	whereToStay: string;
	faq: { question: string; answer: string }[];
}

export const TZ_OFFSET: Record<TimeZone, number> = { WIB: 7, WITA: 8, WIT: 9 };

export const DESTINATIONS: Destination[] = [
	{
		slug: "labuan-bajo",
		name: "Labuan Bajo and Komodo",
		province: "East Nusa Tenggara",
		island: "Flores",
		tagline: "Dragons, pink sand and the Padar ridge at first light",
		intro:
			"Labuan Bajo is the harbour town on the western tip of Flores and the gateway to Komodo National Park. Days start on the water: speedboats and wooden phinisi head out past dozens of islands to Padar's viewpoint, the ranger-led dragon walks on Komodo and Rinca, and reefs where mantas feed on the current.",
		image: "padar-aerial",
		gallery: ["padar-sunrise", "padar-dusk", "komodo-dragon", "phinisi-komodo", "labuan-bajo-harbour"],
		lat: -8.49,
		lng: 119.88,
		tz: "WITA",
		airport: "Komodo Airport (LBJ)",
		transferHours: 0.3,
		bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
		bestSeason:
			"April to November is dry, with calm seas from April to June and September to November. December to March brings afternoon rain and choppier crossings, but trips still run on most days and the hills turn green.",
		gettingThere:
			"Direct flights reach Komodo Airport (LBJ) from Jakarta in about 2 hours 15 minutes and from Bali in about 1 hour 10 minutes. The harbour is a 10 minute drive from the airport and most hotels sit on the hill above it.",
		stayLength: "3 to 4 nights",
		whereToStay: "Stay on the harbour hill or along Jl. Soekarno-Hatta for the shortest walk to the boats; pickup is included from both.",
		faq: [
			{
				question: "Is it safe to see Komodo dragons?",
				answer:
					"Yes, with a park ranger. Every Jelajah trip that lands on Komodo or Rinca walks with a ranger carrying a forked stick, keeps at least 5 metres from the dragons and follows the park's route. Guests with an open wound or who are menstruating are asked to tell the ranger, who adjusts the walk.",
			},
			{
				question: "How much is the Komodo National Park fee?",
				answer:
					"The park fee is included in the per-person price of every Komodo trip on Jelajah. The ranger fee and the Padar landing fee are included as well, so there is nothing to pay on the day.",
			},
			{
				question: "Speedboat or phinisi?",
				answer:
					"A speedboat fits the highlights into one day (about 11 hours) and suits short stays. An overnight phinisi is slower and calmer, adds a night anchored off Padar and a sunrise hike before the day boats arrive.",
			},
		],
	},
	{
		slug: "east-java",
		name: "Bromo and Ijen",
		province: "East Java",
		island: "Java",
		tagline: "Two volcanoes, one sunrise and a blue flame",
		intro:
			"East Java holds the two volcano trips people cross the world for. Bromo's sunrise rises over the Tengger caldera and its sea of sand; Ijen's crater hides an acid lake and, before dawn, the blue flames of burning sulphur. Both start in the middle of the night and both are worth the alarm.",
		image: "bromo-misty",
		gallery: ["bromo-sunrise", "bromo-jeep", "ijen-crater", "ijen-hiker", "ijen-lake"],
		lat: -7.94,
		lng: 112.95,
		tz: "WIB",
		airport: "Abdul Rachman Saleh, Malang (MLG) or Banyuwangi (BWX)",
		transferHours: 2.5,
		bestMonths: [5, 6, 7, 8, 9, 10],
		bestSeason:
			"May to October gives the clearest sunrises. From November to April mornings can be cloudy, so we keep a free date change open on every volcano trip. When the park closes a trail for maintenance or a volcanic alert, those dates show as unavailable.",
		gettingThere:
			"Fly into Malang (MLG) or Surabaya (SUB) for Bromo and into Banyuwangi (BWX) for Ijen. The two are about 6 hours apart by road, so plan a rest day or an overnight between them.",
		stayLength: "2 to 3 nights",
		whereToStay: "Malang or Cemoro Lawang for Bromo; Banyuwangi or Licin village for Ijen.",
		faq: [
			{
				question: "How cold is Bromo at sunrise?",
				answer:
					"Between 5 and 10°C at the Penanjakan viewpoint from June to August, a little warmer the rest of the year. Bring a fleece, a windproof jacket and a hat; you can rent a thick jacket at the viewpoint for about Rp 25.000.",
			},
			{
				question: "Do I need a gas mask at Ijen?",
				answer:
					"Yes, and it is included. Your guide hands out a filter mask at the trailhead and checks the fit before you go down to the crater rim.",
			},
			{
				question: "Can I do Bromo and Ijen back to back?",
				answer:
					"Yes, but both start around midnight. Our planner flags the travel time between them (about 6 hours) and suggests a night in Banyuwangi in between.",
			},
		],
	},
	{
		slug: "yogyakarta",
		name: "Yogyakarta",
		province: "Special Region of Yogyakarta",
		island: "Java",
		tagline: "Temple stone at sunrise and the Ramayana by moonlight",
		intro:
			"Yogyakarta is Java's cultural capital, an hour from Borobudur, the world's largest Buddhist monument, and twenty minutes from the Hindu spires of Prambanan. Trips here are about timing: Borobudur before the heat and the crowds, Prambanan when the light turns gold.",
		image: "borobudur-buddha",
		gallery: ["borobudur-sunrise", "borobudur-stupas", "prambanan"],
		lat: -7.6,
		lng: 110.2,
		tz: "WIB",
		airport: "Yogyakarta International Airport (YIA)",
		transferHours: 1.2,
		bestMonths: [4, 5, 6, 7, 8, 9, 10],
		bestSeason:
			"April to October is dry and the sunrise over Merapi is clearest from June to September. Temples open all year; in the wet season showers usually come in the afternoon, after the morning trips finish.",
		gettingThere:
			"Yogyakarta International Airport (YIA) has direct flights from Jakarta (1 hour 10 minutes) and Bali (1 hour 30 minutes). The train from Jakarta Gambir takes about 6 to 8 hours.",
		stayLength: "2 to 3 nights",
		whereToStay: "Prawirotaman and Malioboro for the city; Borobudur village if you want the shortest drive at 04:00.",
		faq: [
			{
				question: "Can I still climb Borobudur?",
				answer:
					"Access to the upper terraces is limited to small, timed groups wearing the provided upanat sandals, and the quota sells out. Our Borobudur sunrise trip includes a confirmed upper-terrace ticket for every guest.",
			},
			{
				question: "What should I wear at the temples?",
				answer: "Cover shoulders and knees. A sarong is lent free at the entrance, and our guides carry spares.",
			},
		],
	},
	{
		slug: "bali",
		name: "Bali",
		province: "Bali",
		island: "Bali",
		tagline: "Rice terraces by bike, mantas off Nusa Penida",
		intro:
			"Bali needs no introduction, but it rewards a little planning. Ride downhill through rice terraces and family compounds around Ubud, cook with a market haul, then cross to Nusa Penida for reef mantas and the Kelingking cliff. Our Bali trips pick up across the south and Ubud, and we tell you exactly where they don't.",
		image: "ubud-terraces",
		gallery: ["kelingking", "manta-snorkel", "ubud-terraces-aerial", "cycling-paddies", "market-chillies", "offerings"],
		lat: -8.5,
		lng: 115.26,
		tz: "WITA",
		airport: "I Gusti Ngurah Rai, Denpasar (DPS)",
		transferHours: 1,
		bestMonths: [4, 5, 6, 7, 8, 9, 10],
		bestSeason:
			"April to October is dry season. Manta sightings at Nusa Penida are good all year, and seas are calmest from April to June and October. Wet season (November to March) brings short, heavy afternoon showers and fewer people at the viewpoints.",
		gettingThere:
			"Ngurah Rai Airport (DPS) in Denpasar has direct flights from most Indonesian cities. Ubud is about 1 hour 20 minutes from the airport; Sanur harbour, where Nusa Penida boats leave, about 30 minutes.",
		stayLength: "4 to 6 nights",
		whereToStay: "Ubud for the cycling and cooking trips, Sanur for Nusa Penida, Seminyak or Canggu if you want both within an hour.",
		faq: [
			{
				question: "Is Nusa Penida a day trip from Bali?",
				answer:
					"Yes. Fast boats from Sanur take 40 minutes. Our snorkelling day returns to Sanur by 16:30 with hotel drop-off in the south and Ubud.",
			},
			{
				question: "Which Bali areas have free pickup?",
				answer:
					"It depends on the trip: each one lists its pickup areas and our pickup checker tells you before you book. Ubud, Sanur, Seminyak, Kuta, Legian and Nusa Dua are covered on most trips; Canggu and Jimbaran are covered on some with a small fee.",
			},
		],
	},
	{
		slug: "raja-ampat",
		name: "Raja Ampat",
		province: "Southwest Papua",
		island: "Waigeo",
		tagline: "The richest reefs on the planet, from a village homestay",
		intro:
			"Raja Ampat, the Four Kings, is 1,500 islands of karst and reef at the edge of the Pacific, holding more fish and coral species than any other place on earth. Our operators are based on Waigeo and Gam, and every trip pays the regional marine park fee straight to the local conservation fund.",
		image: "piaynemo",
		gallery: ["raja-ampat-karst", "piaynemo-view", "reef-fish", "reef-snorkeller"],
		lat: -0.5,
		lng: 130.5,
		tz: "WIT",
		airport: "Domine Eduard Osok, Sorong (SOQ)",
		transferHours: 2.5,
		bestMonths: [10, 11, 12, 1, 2, 3, 4],
		bestSeason:
			"October to April has the calmest seas and the best visibility, which is why Raja Ampat is one of the few Indonesian trips that peaks over Christmas. From June to August southern winds make some crossings rough.",
		gettingThere:
			"Fly to Sorong (SOQ) via Jakarta or Makassar, then take the 2 hour fast ferry to Waisai on Waigeo. Our operators meet the ferry and transfer you to your homestay.",
		stayLength: "5 to 7 nights",
		whereToStay: "Homestays on Kri, Gam and Arborek put you on the reef; Waisai has the most rooms and the ferry.",
		faq: [
			{
				question: "Do I need a permit for Raja Ampat?",
				answer:
					"Yes, every visitor needs the regional marine park tag. It is included in the price of our Raja Ampat trips and handed to you at the first briefing.",
			},
			{
				question: "Can I snorkel if I'm not a diver?",
				answer:
					"Yes. The Piaynemo and Arborek trips are built for snorkellers; reefs start a metre below the surface and guides swim with every group.",
			},
		],
	},
	{
		slug: "lake-toba",
		name: "Lake Toba",
		province: "North Sumatra",
		island: "Sumatra",
		tagline: "A volcano-sized lake and the Batak villages around it",
		intro:
			"Lake Toba fills the crater of a supervolcano, and Samosir, the island in its middle, is the size of Singapore. Batak Toba villages keep their saddle-roofed houses, stone tombs and gondang music. Trips here are slow by design: ferries, village lunches and long views.",
		image: "toba-hills",
		gallery: ["toba-morning-boat", "batak-houses", "batak-carvings"],
		lat: 2.6,
		lng: 98.8,
		tz: "WIB",
		airport: "Silangit (DTB) or Kualanamu, Medan (KNO)",
		transferHours: 1.5,
		bestMonths: [5, 6, 7, 8],
		bestSeason:
			"May to August is driest. Rain falls in every month at Toba's altitude, usually in the afternoon, and the lake is cool all year (20 to 26°C in the day).",
		gettingThere:
			"Fly to Silangit (DTB), 1 hour 30 minutes from Parapat, or to Medan Kualanamu (KNO), about 4 hours by road. Ferries to Tuktuk on Samosir leave Parapat every hour from 08:00 to 19:00.",
		stayLength: "2 to 3 nights",
		whereToStay: "Tuktuk on Samosir for lakeside guesthouses, Parapat on the mainland for the ferry and the airport road.",
		faq: [
			{
				question: "Is Samosir an island?",
				answer:
					"Yes, a volcanic island inside Lake Toba, joined to the shore by a short bridge at Pangururan. Most visitors arrive by ferry from Parapat to Tuktuk.",
			},
			{
				question: "Can we visit a Batak village respectfully?",
				answer:
					"Our Samosir trip visits Huta Siallagan and a family in Ambarita who host the lunch. Guides explain when to take photos and when not to, and the village fee goes to the village association.",
			},
		],
	},
	{
		slug: "tana-toraja",
		name: "Tana Toraja",
		province: "South Sulawesi",
		island: "Sulawesi",
		tagline: "Boat-roofed houses, cliff graves and a living heritage",
		intro:
			"In the highlands of South Sulawesi, Toraja families keep tongkonan houses with sweeping boat-shaped roofs, rice barns and carved cliff graves watched by tau-tau effigies. Our Toraja guides grew up here and arrange visits through families, not tour buses.",
		image: "toraja-roof",
		gallery: ["toraja-carving"],
		lat: -3.05,
		lng: 119.85,
		tz: "WITA",
		airport: "Toraja Airport (TRT) or Makassar (UPG)",
		transferHours: 0.8,
		bestMonths: [6, 7, 8, 9, 10, 11, 12],
		bestSeason:
			"June to December is drier, and July to September is when many families hold rambu solo ceremonies after the harvest. Ceremonies are private events; guests join only when the family invites, and our guides ask first.",
		gettingThere:
			"Toraja Airport (TRT) has flights from Makassar several times a week. The alternative is an overnight bus from Makassar to Rantepao, about 8 to 9 hours.",
		stayLength: "2 to 3 nights",
		whereToStay: "Rantepao, the market town, puts you within 30 minutes of the main villages.",
		faq: [
			{
				question: "Is it appropriate to attend a Toraja funeral?",
				answer:
					"Only by invitation, which our guides seek from the family. Guests bring a small gift such as sugar or coffee, wear dark clothes and follow the guide's lead.",
			},
		],
	},
	{
		slug: "lombok",
		name: "Lombok and the Gilis",
		province: "West Nusa Tenggara",
		island: "Lombok",
		tagline: "Rinjani's crater rim and turtles off the Gilis",
		intro:
			"Lombok is Bali's quieter neighbour, with Mount Rinjani, Indonesia's second-highest volcano, in its north and the three car-free Gili islands off its coast. Choose a two-day crater rim trek or a day snorkelling with green turtles, or both, a day apart.",
		image: "rinjani-crater",
		gallery: ["rinjani-summit", "rinjani-trail", "gili-turtle", "gili-snorkel", "gili-beach"],
		lat: -8.6,
		lng: 116.3,
		tz: "WITA",
		airport: "Lombok International (LOP)",
		transferHours: 1.5,
		bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
		bestSeason:
			"Rinjani National Park closes from January to March every year, and treks reopen in April. April to November is dry; snorkelling at the Gilis is good all year.",
		gettingThere:
			"Lombok International Airport (LOP) has direct flights from Jakarta and Bali. Fast boats from Padang Bai in Bali reach the Gilis in about 2 hours.",
		stayLength: "3 to 5 nights",
		whereToStay: "Senaru or Sembalun for Rinjani; Gili Trawangan, Meno or Air for the turtles; Senggigi for both.",
		faq: [
			{
				question: "How hard is the Rinjani crater rim trek?",
				answer:
					"Hard. It climbs about 2,000 metres to the Senaru crater rim at 2,641 metres, over 6 to 7 hours on the first day. You need good fitness and trekking shoes; porters carry the tents, food and water.",
			},
			{
				question: "Are there cars on the Gili islands?",
				answer: "No. The Gilis have no motor vehicles; you walk, cycle or take a cidomo pony cart.",
			},
		],
	},
	{
		slug: "jakarta",
		name: "Jakarta",
		province: "DKI Jakarta",
		island: "Java",
		tagline: "Kerak telor, Kota Tua and the city at street level",
		intro:
			"Most people pass through Jakarta. Give it an evening and it gives back: Betawi street food in Glodok and Pasar Baru, the colonial squares of Kota Tua, and the city's oldest Chinese temple. Our Jakarta walks meet at a station so you skip the traffic.",
		image: "kota-tua",
		gallery: ["kerak-telor", "satay-smoke", "warung-snacks"],
		lat: -6.2,
		lng: 106.85,
		tz: "WIB",
		airport: "Soekarno-Hatta (CGK)",
		transferHours: 1,
		bestMonths: [5, 6, 7, 8, 9, 10],
		bestSeason:
			"Walks run all year. May to October is drier; in the wet season we carry umbrellas and move indoors to the covered market lanes when it pours.",
		gettingThere:
			"Soekarno-Hatta (CGK) is linked to the city by the airport train to BNI City station. Our walks meet at Jakarta Kota station, the end of the KRL commuter line and the MRT.",
		stayLength: "1 to 2 nights",
		whereToStay: "Menteng or Sudirman for the MRT to Kota; Glodok if you want to stay among the food lanes.",
		faq: [
			{
				question: "Is Jakarta street food safe?",
				answer:
					"Our food walks stop only at stalls the guide eats at every week, with cooked-to-order dishes and bottled water. Tell us about allergies when you book and the guide plans around them.",
			},
		],
	},
];

export function destination(slug: string): Destination {
	const found = DESTINATIONS.find((item) => item.slug === slug);
	if (!found) throw new Error(`Unknown destination ${slug}`);
	return found;
}

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
