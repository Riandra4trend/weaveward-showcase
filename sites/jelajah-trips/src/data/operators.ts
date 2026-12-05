/** Local operators. Every name, person and number here is fictional. */
export interface Operator {
	slug: string;
	name: string;
	destination: string;
	base: string;
	founded: number;
	founder: string;
	guides: number;
	languages: string[];
	responseTime: string;
	bio: string;
	standards: string[];
	/** Two letters for the monogram avatar. */
	monogram: string;
	color: string;
	email: string;
}

export const OPERATORS: Operator[] = [
	{
		slug: "bajo-sail-collective",
		name: "Bajo Sail Collective",
		destination: "labuan-bajo",
		base: "Labuan Bajo, West Manggarai",
		founded: 2016,
		founder: "Yohanes Dapa",
		guides: 14,
		languages: ["English", "Bahasa Indonesia", "Italian"],
		responseTime: "within 2 hours",
		bio: "Yohanes grew up in Kampung Ujung, the fishing quarter below Labuan Bajo's harbour hill, and started with one wooden boat and his uncle as captain. The collective now runs four speedboats and two phinisi crewed by families from Labuan Bajo and Komodo village, and pays its ranger guides above the park's day rate.",
		standards: ["Life jackets in adult and child sizes on every boat", "Captain and crew from Labuan Bajo and Komodo village", "Reef-safe sunscreen on board, no single-use plastic bottles"],
		monogram: "BS",
		color: "#1d6a8f",
		email: "crew@bajosail.example",
	},
	{
		slug: "tengger-trails",
		name: "Tengger Trails",
		destination: "east-java",
		base: "Tumpang, Malang",
		founded: 2014,
		founder: "Wahyu Setiawan",
		guides: 11,
		languages: ["English", "Bahasa Indonesia", "Dutch"],
		responseTime: "within 3 hours",
		bio: "Wahyu is Tenggerese, from a farming family in Ngadas on the caldera rim. Tengger Trails runs its own jeeps with drivers from Ngadas and Tumpang, and keeps groups to six per jeep so everyone gets a window. The team also guides Ijen with partners in Licin village.",
		standards: ["Jeeps serviced every 5,000 km, logs shown on request", "Drivers rested at least 8 hours before a midnight start", "Gas masks checked and filters replaced every trip"],
		monogram: "TT",
		color: "#a8430b",
		email: "halo@tenggertrails.example",
	},
	{
		slug: "jogja-heritage-walks",
		name: "Jogja Heritage Walks",
		destination: "yogyakarta",
		base: "Prawirotaman, Yogyakarta",
		founded: 2017,
		founder: "Dewi Lestari Ningsih",
		guides: 9,
		languages: ["English", "Bahasa Indonesia", "Japanese", "French"],
		responseTime: "within 2 hours",
		bio: "Dewi studied archaeology at Gadjah Mada University and spent six years guiding the conservation teams' visitors before founding Jogja Heritage Walks. Every guide on the team has a degree in history, archaeology or Javanese literature, and can read the reliefs with you panel by panel.",
		standards: ["Upper-terrace Borobudur tickets confirmed before you pay", "Every guide holds a degree in history, archaeology or Javanese literature", "Small groups of 10 or fewer"],
		monogram: "JH",
		color: "#123d2e",
		email: "tour@jogjaheritage.example",
	},
	{
		slug: "sawah-and-sea-bali",
		name: "Sawah and Sea Bali",
		destination: "bali",
		base: "Peliatan, Ubud",
		founded: 2015,
		founder: "I Made Arsana",
		guides: 18,
		languages: ["English", "Bahasa Indonesia", "Mandarin", "German"],
		responseTime: "within 1 hour",
		bio: "Made runs land trips from his family compound in Peliatan and the sea side from Sanur with his cousin Komang. The cycling routes pass through villages that receive a fee for every rider, and the cooking school is his mother's kitchen.",
		standards: ["Helmets and serviced bikes in four frame sizes", "Licensed boat captains and a lifeguard on snorkel days", "Village fee paid for every cycling guest"],
		monogram: "SS",
		color: "#2c6b53",
		email: "om@sawahsea.example",
	},
	{
		slug: "kri-reef-guides",
		name: "Kri Reef Guides",
		destination: "raja-ampat",
		base: "Kri Island, Raja Ampat",
		founded: 2018,
		founder: "Yance Mambrasar",
		guides: 8,
		languages: ["English", "Bahasa Indonesia"],
		responseTime: "within 6 hours",
		bio: "Yance is from Arborek and learned to dive with the reef survey teams in the 2000s. Kri Reef Guides is owned by four Raja Ampat families. The dive centre runs on solar power and every guest gets a reef briefing before the first dive.",
		standards: ["One dive leader for every four divers", "Oxygen kit and first aid on every boat", "Marine park fee paid to the local conservation fund"],
		monogram: "KR",
		color: "#1d6a8f",
		email: "dive@krireef.example",
	},
	{
		slug: "samosir-pusaka",
		name: "Samosir Pusaka",
		destination: "lake-toba",
		base: "Tuktuk, Samosir",
		founded: 2019,
		founder: "Rina Sitanggang",
		guides: 6,
		languages: ["English", "Bahasa Indonesia", "German"],
		responseTime: "within 4 hours",
		bio: "Rina's family has run a guesthouse in Tuktuk since the 1980s. She started Samosir Pusaka to take guests beyond the souvenir stalls, to weavers, village elders and the family kitchens around the island.",
		standards: ["Village fees paid to each village association", "Lunch cooked by host families, not restaurants", "Boat life jackets for every guest"],
		monogram: "SP",
		color: "#a8430b",
		email: "horas@samosirpusaka.example",
	},
	{
		slug: "rantepao-roots",
		name: "Rantepao Roots",
		destination: "tana-toraja",
		base: "Rantepao, North Toraja",
		founded: 2016,
		founder: "Yohana Rante Allo",
		guides: 7,
		languages: ["English", "Bahasa Indonesia", "French"],
		responseTime: "within 4 hours",
		bio: "Yohana's family keeps a tongkonan in Kete Kesu. Her guides are Torajan and arrange every visit through the family who owns the house or the grave, which is why ceremonies are joined only by invitation.",
		standards: ["Visits arranged with house-owning families", "No visits to ceremonies without an invitation", "Guides from Toraja, paid per day not per commission"],
		monogram: "RR",
		color: "#123d2e",
		email: "salam@rantepaoroots.example",
	},
	{
		slug: "segara-anak-treks",
		name: "Segara Anak Treks",
		destination: "lombok",
		base: "Senaru, North Lombok",
		founded: 2013,
		founder: "Lalu Ahmad Zaini",
		guides: 22,
		languages: ["English", "Bahasa Indonesia", "Dutch", "Spanish"],
		responseTime: "within 3 hours",
		bio: "Lalu has guided Rinjani since he was nineteen. Segara Anak Treks employs porters from Senaru on fixed wages with boots, jackets and insurance, and carries every piece of rubbish off the mountain. The team also runs the Gili snorkelling boats from Bangsal.",
		standards: ["Porters paid fixed wages with boots and insurance", "All rubbish carried down, tents and food carried up", "Guide to guest ratio of 1 to 4 on the crater rim"],
		monogram: "SA",
		color: "#2c6b53",
		email: "trek@segaraanak.example",
	},
	{
		slug: "betawi-bites",
		name: "Betawi Bites",
		destination: "jakarta",
		base: "Glodok, West Jakarta",
		founded: 2020,
		founder: "Andreas Wijaya",
		guides: 5,
		languages: ["English", "Bahasa Indonesia", "Mandarin"],
		responseTime: "within 1 hour",
		bio: "Andreas grew up above his grandfather's coffee shop in Glodok. Betawi Bites pays every stall the full menu price for the tasting plates, and the walks avoid main roads so you hear the city instead of the traffic.",
		standards: ["Stalls paid full menu price for every tasting", "Bottled water and hand wipes for every guest", "Walks under 5 km on mostly level ground"],
		monogram: "BB",
		color: "#a8430b",
		email: "makan@betawibites.example",
	},
];

export function operator(slug: string): Operator {
	const found = OPERATORS.find((item) => item.slug === slug);
	if (!found) throw new Error(`Unknown operator ${slug}`);
	return found;
}
