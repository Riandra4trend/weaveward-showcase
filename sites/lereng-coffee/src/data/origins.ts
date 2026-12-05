/** The seven highland regions Lereng buys from. Producers and lots are fictional. */
export type OriginKey = "gayo" | "kerinci" | "java" | "kintamani" | "toraja" | "flores" | "wamena";

export interface Origin {
	key: OriginKey;
	name: string;
	region: string;
	island: string;
	/** Longitude and latitude, used to place the marker on the map. */
	lon: number;
	lat: number;
	altitude: string;
	harvest: string;
	processes: string;
	character: string;
	story: string;
	partnerSince: string;
	photo: string;
	photoAlt: string;
	/** The colour used for this origin's bag art and map marker. */
	color: string;
}

export const ORIGINS: Origin[] = [
	{
		key: "gayo",
		name: "Gayo",
		region: "Bener Meriah and Aceh Tengah, Aceh",
		island: "Sumatra",
		lon: 96.85,
		lat: 4.62,
		altitude: "1.300 to 1.700 masl",
		harvest: "October to March",
		processes: "Wet-hulled, natural",
		character: "Heavy body, dark chocolate, cedar and a long, spiced finish",
		story:
			"Around Lake Laut Tawar, smallholders grow coffee under lamtoro shade trees on volcanic soil. We buy from a group of 46 farming families near Wih Pesam who sort cherry by hand twice before it reaches the pulper.",
		partnerSince: "2019",
		photo: "origin-gayo",
		photoAlt: "Lake Laut Tawar surrounded by green hills near Takengon in the Gayo highlands",
		color: "#2f5a3f",
	},
	{
		key: "kerinci",
		name: "Kerinci",
		region: "Kayu Aro, Kerinci, Jambi",
		island: "Sumatra",
		lon: 101.27,
		lat: -1.7,
		altitude: "1.400 to 1.750 masl",
		harvest: "April to August",
		processes: "Honey, washed",
		character: "Bright and juicy, with red fruit, lime and brown sugar",
		story:
			"On the slopes below Mount Kerinci, a women's collective of 30 growers took over a former tea estate edge in 2016. Their honey lots dry on raised beds for 14 days and taste like a fruit stall in the morning.",
		partnerSince: "2021",
		photo: "origin-kerinci",
		photoAlt: "Terraced green fields beneath a volcano wrapped in cloud in the Sumatran highlands",
		color: "#2e6f6a",
	},
	{
		key: "java",
		name: "Java Preanger",
		region: "Mount Malabar and Mount Puntang, Jawa Barat",
		island: "Java",
		lon: 107.6,
		lat: -7.1,
		altitude: "1.200 to 1.600 masl",
		harvest: "May to September",
		processes: "Washed, natural",
		character: "Milk chocolate, roasted almond and a clean, sweet finish",
		story:
			"Preanger is our home turf, two hours south of the roastery. We visit every harvest, cup the lots on site with the growers and pick up cherry samples in the back of our own van.",
		partnerSince: "2019",
		photo: "origin-java",
		photoAlt: "Morning light over rolling green plantations and twin volcanic peaks in the Java highlands",
		color: "#c2552d",
	},
	{
		key: "kintamani",
		name: "Kintamani",
		region: "Kintamani, Bangli, Bali",
		island: "Bali",
		lon: 115.35,
		lat: -8.25,
		altitude: "1.100 to 1.500 masl",
		harvest: "May to October",
		processes: "Natural, washed",
		character: "Citrus peel, tangerine and honey, grown between orange trees",
		story:
			"Farmers on the Batur caldera rim plant coffee between mandarin orange trees under the subak abian system, a shared rulebook that also bans chemical pesticides. You can taste the citrus in the cup.",
		partnerSince: "2020",
		photo: "origin-kintamani",
		photoAlt: "Mount Batur rising above green forest under a blue sky in Kintamani, Bali",
		color: "#c98a1e",
	},
	{
		key: "toraja",
		name: "Toraja",
		region: "Sapan and Pulu Pulu, Tana Toraja, Sulawesi Selatan",
		island: "Sulawesi",
		lon: 119.9,
		lat: -3.05,
		altitude: "1.400 to 1.900 masl",
		harvest: "May to October",
		processes: "Wet-hulled, washed",
		character: "Syrupy body, dark cocoa, clove and a hint of black tea",
		story:
			"Toraja coffee grows on steep mountain plots that only reach the road by motorbike. Our partner, a third generation collector in Sapan, pays a premium for fully ripe cherry and dries it on bamboo racks above the village.",
		partnerSince: "2020",
		photo: "origin-toraja",
		photoAlt: "Aerial view of forested mountains and green valleys in the Sulawesi highlands",
		color: "#7a3b4a",
	},
	{
		key: "flores",
		name: "Flores Bajawa",
		region: "Bajawa, Ngada, Nusa Tenggara Timur",
		island: "Flores",
		lon: 120.98,
		lat: -8.79,
		altitude: "1.200 to 1.650 masl",
		harvest: "May to September",
		processes: "Washed, natural",
		character: "Cocoa nib, plum and jasmine with a round, creamy body",
		story:
			"Under the Inerie volcano, Ngada farmers grow coffee around their clan villages. The washing station we work with ferments cherry for 36 hours in tiled tanks and shares the cupping score with every grower.",
		partnerSince: "2022",
		photo: "origin-flores",
		photoAlt: "Traditional cone shaped thatched houses on a green field surrounded by forested hills in Flores",
		color: "#3e5c8a",
	},
	{
		key: "wamena",
		name: "Wamena",
		region: "Baliem Valley, Jayawijaya, Papua Pegunungan",
		island: "Papua",
		lon: 138.95,
		lat: -4.1,
		altitude: "1.550 to 2.000 masl",
		harvest: "April to July",
		processes: "Washed",
		character: "Gentle and sweet: hazelnut, caramel, red apple",
		story:
			"In the Baliem Valley coffee is grown with no chemical inputs in small garden plots. Lots are tiny, often under 300 kg, and fly out of Wamena by cargo plane before they reach our roaster in Bandung.",
		partnerSince: "2023",
		photo: "origin-wamena",
		photoAlt: "Misty green valleys and mountain ridges in the Papua highlands",
		color: "#5a4a2e",
	},
];

export const originByKey = Object.fromEntries(ORIGINS.map((origin) => [origin.key, origin])) as Record<OriginKey, Origin>;

/* ---------- map geometry ---------- */

/** The bounding box of the map projection (equirectangular is honest enough near the equator). */
export const MAP = { west: 94.6, east: 141.4, north: 6.6, south: -11.2, width: 1000 } as const;
export const MAP_HEIGHT = Math.round(((MAP.north - MAP.south) / (MAP.east - MAP.west)) * MAP.width);

export function project(lon: number, lat: number): [number, number] {
	const x = ((lon - MAP.west) / (MAP.east - MAP.west)) * MAP.width;
	const y = ((MAP.north - lat) / (MAP.north - MAP.south)) * MAP_HEIGHT;
	return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

/** Simplified island outlines as longitude and latitude pairs, smoothed into curves when drawn. */
export const ISLANDS: { name: string; points: [number, number][] }[] = [
	{
		name: "Sumatra",
		points: [
			[95.3, 5.6], [96.4, 5.25], [97.5, 5.15], [98.3, 4.2], [98.8, 3.7], [99.7, 3.1], [100.4, 2.2], [101.1, 1.9], [101.9, 1.7],
			[102.6, 1.0], [103.4, 0.6], [103.7, -0.4], [104.4, -1.1], [104.9, -2.2], [105.9, -3.1], [106.0, -4.1], [105.8, -5.8],
			[105.2, -5.9], [104.6, -5.9], [104.0, -5.3], [103.2, -4.6], [102.4, -4.0], [101.6, -3.1], [100.9, -2.3], [100.4, -1.2],
			[99.8, -0.3], [99.1, 0.6], [98.6, 1.6], [98.0, 2.3], [97.4, 3.0], [96.7, 3.8], [96.0, 4.6], [95.3, 5.2],
		],
	},
	{
		name: "Java",
		points: [
			[105.2, -6.75], [105.8, -6.05], [106.8, -6.05], [107.6, -6.2], [108.4, -6.35], [108.9, -6.8], [110.0, -6.9], [110.6, -6.6],
			[111.3, -6.6], [112.1, -6.9], [112.8, -7.1], [113.6, -7.7], [114.4, -7.75], [114.45, -8.3], [114.0, -8.6], [113.0, -8.3],
			[112.0, -8.3], [111.0, -8.2], [110.0, -8.05], [109.0, -7.75], [108.2, -7.75], [107.4, -7.5], [106.4, -7.4], [105.5, -6.95],
		],
	},
	{ name: "Madura", points: [[112.7, -6.92], [113.6, -6.87], [114.1, -7.0], [113.6, -7.2], [112.8, -7.2]] },
	{ name: "Bali", points: [[114.45, -8.1], [115.15, -8.05], [115.7, -8.38], [115.35, -8.65], [115.2, -8.85], [114.6, -8.4]] },
	{ name: "Lombok", points: [[116.05, -8.25], [116.6, -8.2], [116.75, -8.6], [116.6, -8.9], [116.05, -8.85]] },
	{ name: "Sumbawa", points: [[116.85, -8.5], [117.4, -8.15], [118.3, -8.25], [119.1, -8.4], [119.0, -8.8], [118.0, -8.9], [117.0, -9.05]] },
	{
		name: "Flores",
		points: [[119.8, -8.45], [120.6, -8.3], [121.5, -8.6], [122.4, -8.45], [123.0, -8.25], [122.85, -8.65], [121.6, -8.9], [120.5, -8.85], [119.8, -8.75]],
	},
	{ name: "Sumba", points: [[119.0, -9.45], [119.9, -9.35], [120.8, -10.05], [120.0, -10.3], [119.1, -9.85]] },
	{ name: "Timor", points: [[123.5, -10.25], [124.4, -9.55], [125.6, -8.95], [127.0, -8.35], [126.2, -9.0], [125.1, -9.6], [124.1, -10.25], [123.6, -10.4]] },
	{
		name: "Borneo",
		points: [
			[109.0, 1.4], [109.6, 2.0], [111.2, 2.6], [113.0, 3.3], [114.4, 4.6], [115.6, 5.4], [116.8, 6.9], [117.7, 6.4], [119.2, 5.2],
			[118.2, 4.3], [117.8, 3.1], [118.9, 1.1], [117.9, 0.8], [117.5, -0.5], [116.6, -1.5], [116.3, -3.4], [115.3, -4.0],
			[114.5, -3.5], [113.0, -3.2], [111.8, -3.5], [110.2, -2.95], [110.0, -1.6], [109.1, -0.6], [108.9, 0.6],
		],
	},
	{
		name: "Sulawesi",
		points: [
			[125.2, 1.6], [124.6, 1.2], [123.5, 0.95], [122.4, 1.05], [121.3, 1.1], [120.6, 0.9], [120.0, 0.6], [119.8, 0.0],
			[119.75, -0.7], [119.45, -1.4], [119.0, -2.2], [118.8, -2.9], [119.3, -3.4], [119.55, -4.0], [119.6, -4.7], [119.4, -5.4],
			[119.6, -5.6], [120.3, -5.55], [120.4, -4.8], [120.35, -3.8], [120.6, -3.0], [121.1, -2.7], [121.3, -3.5], [121.6, -4.4],
			[122.0, -4.9], [122.6, -5.4], [123.1, -4.9], [122.7, -4.3], [122.4, -3.6], [122.1, -2.6], [121.9, -2.0], [122.4, -1.65],
			[122.9, -1.5], [123.4, -1.2], [122.9, -0.85], [122.0, -0.8], [121.3, -0.95], [120.7, -1.25], [120.25, -0.7], [120.4, 0.15],
			[121.0, 0.4], [122.0, 0.45], [123.0, 0.45], [124.0, 0.45], [124.7, 0.75],
		],
	},
	{ name: "Halmahera", points: [[127.6, 1.9], [128.1, 1.2], [128.7, 1.5], [128.1, 0.5], [128.8, 0.3], [128.0, -0.6], [127.5, 0.0], [127.7, 1.0]] },
	{ name: "Seram", points: [[128.0, -3.2], [129.5, -2.8], [130.8, -3.4], [130.6, -3.9], [129.3, -3.5], [128.3, -3.6]] },
	{ name: "Buru", points: [[126.0, -3.3], [126.9, -3.1], [127.25, -3.5], [126.9, -3.85], [126.1, -3.75]] },
	{ name: "Bangka", points: [[105.2, -1.6], [106.0, -1.75], [106.8, -2.9], [106.0, -3.1], [105.4, -2.3]] },
	{ name: "Belitung", points: [[107.6, -2.6], [108.3, -2.6], [108.3, -3.2], [107.6, -3.2]] },
	{
		name: "Papua",
		points: [
			[131.0, -1.0], [131.9, -0.4], [133.2, -0.7], [134.1, -0.9], [134.2, -2.0], [134.7, -2.9], [135.4, -3.3], [136.3, -2.3],
			[137.4, -1.6], [138.7, -1.8], [139.8, -2.3], [141.0, -2.6], [141.0, -9.1], [140.2, -8.3], [139.0, -8.1], [138.3, -8.4],
			[137.7, -7.5], [138.1, -6.6], [137.2, -5.3], [136.0, -4.7], [134.8, -4.1], [133.6, -3.9], [132.8, -4.1], [132.0, -3.2],
			[132.8, -2.75], [133.1, -2.45], [132.1, -2.2], [131.3, -1.5],
		],
	},
];

/** Catmull-Rom smoothing turns the coarse outlines into soft, hand-drawn coastlines. */
export function islandPath(points: [number, number][]): string {
	const p = points.map(([lon, lat]) => project(lon, lat));
	const n = p.length;
	const at = (i: number) => p[(i + n) % n] as [number, number];
	let d = `M${at(0)[0]},${at(0)[1]}`;
	for (let i = 0; i < n; i += 1) {
		const p0 = at(i - 1);
		const p1 = at(i);
		const p2 = at(i + 1);
		const p3 = at(i + 2);
		const c1x = p1[0] + (p2[0] - p0[0]) / 6;
		const c1y = p1[1] + (p2[1] - p0[1]) / 6;
		const c2x = p2[0] - (p3[0] - p1[0]) / 6;
		const c2y = p2[1] - (p3[1] - p1[1]) / 6;
		d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0]},${p2[1]}`;
	}
	return `${d}Z`;
}

/** Where the roastery sits, so the map can show the road from each slope to Bandung. */
export const ROASTERY_POINT = project(107.63, -6.86);
