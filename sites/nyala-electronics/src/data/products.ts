import type { BrandName } from "./site";

export type CategoryKey = "audio" | "wearables" | "smart-home" | "accessories";
export type ColourFamily = "Black" | "White" | "Grey" | "Silver" | "Green" | "Blue" | "Beige";
export type Connectivity = "Bluetooth" | "Wi-Fi" | "Zigbee" | "2.4 GHz dongle" | "USB-C" | "3.5 mm jack";

export interface Category {
	key: CategoryKey;
	name: string;
	path: string;
	/** Short line for cards. */
	blurb: string;
	/** One paragraph for the category page and llms-full.txt. */
	intro: string;
	photo: string;
	photoAlt: string;
	position?: string;
}

export interface Colour {
	name: string;
	hex: string;
	family: ColourFamily;
	/** Units in stock for each option value, in the same order as `option.values` (one entry if there is no option). */
	stock: number[];
	/** Extra cost of this colour over the base price. */
	delta?: number;
}

export interface OptionGroup {
	/** "Storage", "Capacity", "Pack", "Length" or "Switch". */
	label: string;
	values: { label: string; delta: number }[];
}

export interface Photo {
	src: string;
	alt: string;
	position?: string;
	/** Zooms into the frame for a close-up crop. */
	zoom?: boolean;
}

export interface SpecGroup {
	group: string;
	items: [string, string][];
}

export interface Product {
	slug: string;
	name: string;
	brand: BrandName;
	category: CategoryKey;
	/** What it is, in two or three words. */
	kind: string;
	tagline: string;
	description: string;
	sku: string;
	price: number;
	rating: number;
	reviewCount: number;
	/** Ratings from 5 stars down to 1 star; sums to reviewCount. */
	ratingSplit: [number, number, number, number, number];
	/** Longest stated battery life in hours, or null for mains-powered and battery products. */
	batteryHours: number | null;
	batteryLabel: string | null;
	connectivity: Connectivity[];
	launched: string;
	isNew?: boolean;
	warrantyMonths: number;
	photos: Photo[];
	colours: Colour[];
	option?: OptionGroup;
	highlights: { title: string; body: string }[];
	keySpecs: { name: string; value: string }[];
	specs: SpecGroup[];
	inBox: string[];
}

export const CATEGORIES: Category[] = [
	{
		key: "audio",
		name: "Audio",
		path: "/shop/audio/",
		blurb: "Earbuds, headphones and speakers",
		intro:
			"Noise-cancelling earbuds, over-ear headphones, a gaming headset and two speakers that survive a day at the beach. Every Nyala audio product gets free firmware updates for three years and a 2-year warranty.",
		photo: "aura",
		photoAlt: "Black over-ear headphones resting on a dark surface",
		position: "50% 50%",
	},
	{
		key: "wearables",
		name: "Wearables",
		path: "/shop/wearables/",
		blurb: "Smartwatches and fitness bands",
		intro:
			"AMOLED smartwatches and fitness bands that track sleep, heart rate and SpO2, with batteries rated from 7 to 21 days. Straps use a standard 20 or 22 mm pin, so any local strap fits.",
		photo: "orbit",
		photoAlt: "Black square smartwatch showing the time on a dark grey surface",
		position: "50% 55%",
	},
	{
		key: "smart-home",
		name: "Smart home",
		path: "/shop/smart-home/",
		blurb: "Cameras, lighting, plugs and sensors",
		intro:
			"Cameras, bulbs, plugs and sensors that run local automations through the Nyala Home Hub, so the lights still switch on when the internet drops. Matter support means they also work with the home apps you already use.",
		photo: "home-flatlay",
		photoAlt: "White smart home camera, hub and sensor beside a phone on a dark table",
		position: "50% 60%",
	},
	{
		key: "accessories",
		name: "Accessories",
		path: "/shop/accessories/",
		blurb: "Chargers, power banks and desk gear",
		intro:
			"GaN chargers, a 65 W power bank, braided cables, a 3-in-1 charging stand and desk gear such as a hot-swap mechanical keyboard. Every cable and charger is rated for the full wattage on its label.",
		photo: "keys75",
		photoAlt: "Black and white mechanical keyboard on a dark desk mat",
		position: "50% 55%",
	},
];

export const PRODUCTS: Product[] = [
	/* ---------- audio ---------- */
	{
		slug: "nyala-pulse-buds-pro",
		name: "Pulse Buds Pro",
		brand: "Nyala",
		category: "audio",
		kind: "Noise-cancelling earbuds",
		tagline: "42 dB adaptive noise cancelling in a 4.6 g bud",
		description:
			"Pulse Buds Pro cancel up to 42 dB of cabin and traffic noise, adjust that level every 600 milliseconds and still run 8 hours on a charge. Six microphones keep calls clear on a motorbike ride, and multipoint lets them hop between your laptop and phone without re-pairing.",
		sku: "NY-PBP-26",
		price: 1_899_000,
		rating: 4.7,
		reviewCount: 412,
		ratingSplit: [318, 67, 15, 7, 5],
		batteryHours: 40,
		batteryLabel: "8 h buds, 40 h with case",
		connectivity: ["Bluetooth", "USB-C"],
		launched: "2026-11-12",
		isNew: true,
		warrantyMonths: 24,
		photos: [
			{ src: "buds-pro", alt: "Pulse Buds Pro in Obsidian sitting in their open charging case on a dark surface", position: "50% 45%" },
			{ src: "buds-pro-2", alt: "Hand holding the open Pulse Buds Pro charging case against a dark jacket", position: "50% 45%" },
			{ src: "audio-flatlay", alt: "Pulse Buds Pro beside an Ombak Tide speaker on black fabric", position: "50% 55%" },
			{ src: "buds-pro", alt: "Close-up of the Pulse Buds Pro touch surface", position: "50% 55%", zoom: true },
		],
		colours: [
			{ name: "Obsidian", hex: "#17191d", family: "Black", stock: [18] },
			{ name: "Frost", hex: "#e8ebef", family: "White", stock: [4] },
			{ name: "Lime Edition", hex: "#c6ff3d", family: "Green", stock: [0], delta: 100_000 },
		],
		highlights: [
			{ title: "Adaptive ANC to 42 dB", body: "Feed-forward and feedback mics re-tune cancelling 100 times a minute, from KRL carriage to quiet office." },
			{ title: "40 hours in your pocket", body: "8 hours per charge, 32 more in the case, and 10 minutes of USB-C gives 2 hours of play." },
			{ title: "Calls that cut through wind", body: "Six microphones and a bone-conduction sensor isolate your voice up to 30 km/h of wind." },
			{ title: "Two devices at once", body: "Multipoint keeps a laptop and phone connected, with LE Audio ready for the next update." },
		],
		keySpecs: [
			{ name: "Noise cancelling", value: "Adaptive, up to 42 dB" },
			{ name: "Battery life", value: "8 h buds, 40 h with case" },
			{ name: "Bluetooth", value: "5.4, multipoint" },
			{ name: "Water resistance", value: "IP55" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "11 mm dynamic, titanium-coated"],
					["Frequency response", "20 Hz to 40 kHz"],
					["Noise cancelling", "Adaptive, up to 42 dB"],
					["Codecs", "AAC, SBC, LC3, hi-res 24-bit/96 kHz"],
					["Spatial audio", "Head-tracked, app toggle"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback, ANC on", "8 h buds, 40 h with case"],
					["Quick charge", "10 min for 2 h"],
					["Charging", "USB-C and Qi wireless"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.4, multipoint"],
					["Range", "Up to 15 m"],
					["App", "Nyala Sound for Android and iOS"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "4.6 g per bud, 46 g case"],
					["Water resistance", "IP55"],
					["Controls", "Touch and squeeze"],
					["Microphones", "6 plus bone-conduction sensor"],
				],
			},
		],
		inBox: ["Pulse Buds Pro and charging case", "Silicone tips in XS, S, M and L", "USB-C to USB-C cable, 50 cm", "Quick start guide"],
	},
	{
		slug: "nyala-pulse-buds-lite",
		name: "Pulse Buds Lite",
		brand: "Nyala",
		category: "audio",
		kind: "True wireless earbuds",
		tagline: "Everyday earbuds with 30 hours of play",
		description:
			"Pulse Buds Lite keep the Nyala tuning and the 2-year warranty at an entry price. Environmental noise reduction keeps your voice clear on calls, a low-latency mode syncs with mobile games, and the case slips into a jeans coin pocket.",
		sku: "NY-PBL-25",
		price: 649_000,
		rating: 4.4,
		reviewCount: 986,
		ratingSplit: [612, 241, 78, 33, 22],
		batteryHours: 30,
		batteryLabel: "7 h buds, 30 h with case",
		connectivity: ["Bluetooth", "USB-C"],
		launched: "2025-08-20",
		warrantyMonths: 24,
		photos: [
			{ src: "buds-lite", alt: "Pulse Buds Lite in Frost resting on their charging case against a black background", position: "50% 40%" },
			{ src: "buds-lite-2", alt: "Two Pulse Buds Lite earbuds floating on a black background", position: "50% 50%" },
			{ src: "buds-lite", alt: "Close-up of a Pulse Buds Lite earbud tip", position: "50% 70%", zoom: true },
		],
		colours: [
			{ name: "Frost", hex: "#eceef1", family: "White", stock: [64] },
			{ name: "Graphite", hex: "#3a3e45", family: "Grey", stock: [27] },
		],
		highlights: [
			{ title: "30 hours with the case", body: "7 hours per charge and three full top-ups in the case." },
			{ title: "Clear calls", body: "Dual mics with environmental noise reduction filter traffic and fans." },
			{ title: "60 ms game mode", body: "Low-latency mode keeps footsteps in sync on mobile games." },
		],
		keySpecs: [
			{ name: "Battery life", value: "7 h buds, 30 h with case" },
			{ name: "Bluetooth", value: "5.3" },
			{ name: "Water resistance", value: "IPX4" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "10 mm dynamic"],
					["Frequency response", "20 Hz to 20 kHz"],
					["Noise cancelling", "Call noise reduction only"],
					["Codecs", "AAC, SBC"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback, ANC on", "7 h buds, 30 h with case"],
					["Quick charge", "10 min for 1.5 h"],
					["Charging", "USB-C"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Range", "Up to 10 m"],
					["App", "Nyala Sound for Android and iOS"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "4.1 g per bud, 38 g case"],
					["Water resistance", "IPX4"],
					["Controls", "Touch"],
					["Microphones", "2"],
				],
			},
		],
		inBox: ["Pulse Buds Lite and charging case", "Silicone tips in S, M and L", "USB-C cable, 30 cm", "Quick start guide"],
	},
	{
		slug: "nyala-aura-anc",
		name: "Aura ANC Over-Ear",
		brand: "Nyala",
		category: "audio",
		kind: "Over-ear headphones",
		tagline: "45 hours of quiet, folded flat",
		description:
			"Aura is the headphone we built for the Jakarta to Denpasar flight and the open-plan office. Memory-foam cushions spread the clamp evenly, 40 mm drivers carry a warm but detailed tuning, and the ANC holds for 45 hours before a 5-minute top-up adds 4 more.",
		sku: "NY-AUR-26",
		price: 3_299_000,
		rating: 4.8,
		reviewCount: 233,
		ratingSplit: [196, 28, 5, 2, 2],
		batteryHours: 45,
		batteryLabel: "45 h with ANC on",
		connectivity: ["Bluetooth", "USB-C", "3.5 mm jack"],
		launched: "2026-10-02",
		isNew: true,
		warrantyMonths: 24,
		photos: [
			{ src: "aura", alt: "Aura ANC headphones in Graphite on a dark surface, side view", position: "50% 50%" },
			{ src: "aura-2", alt: "Aura ANC headphones lying on black stone with soft side light", position: "50% 55%" },
			{ src: "aura-3", alt: "Aura ANC headphones resting on dark textured fabric", position: "50% 50%" },
			{ src: "life-headphones", alt: "Man holding Aura headphones in a dark studio", position: "40% 40%" },
		],
		colours: [
			{ name: "Graphite", hex: "#2b2e33", family: "Black", stock: [22] },
			{ name: "Sand", hex: "#cbbfa8", family: "Beige", stock: [3] },
		],
		highlights: [
			{ title: "45-hour battery with ANC", body: "Enough for a week of commutes; 5 minutes of USB-C adds 4 hours." },
			{ title: "Comfort for long flights", body: "Memory-foam cushions and a 268 g frame spread the clamp evenly." },
			{ title: "Wired when you want it", body: "USB-C audio and a 3.5 mm jack for in-flight entertainment." },
			{ title: "Folds flat", body: "Ear cups swivel flat into a 3 cm hard case." },
		],
		keySpecs: [
			{ name: "Noise cancelling", value: "Adaptive, up to 40 dB" },
			{ name: "Battery life", value: "45 h with ANC on" },
			{ name: "Driver", value: "40 mm dynamic" },
			{ name: "Weight", value: "268 g" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "40 mm dynamic, bio-cellulose"],
					["Frequency response", "4 Hz to 40 kHz"],
					["Noise cancelling", "Adaptive, up to 40 dB"],
					["Codecs", "AAC, SBC, LC3, hi-res 24-bit/96 kHz"],
					["Spatial audio", "Head-tracked, app toggle"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback, ANC on", "45 h"],
					["Quick charge", "5 min for 4 h"],
					["Charging", "USB-C"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.4, multipoint"],
					["Range", "Up to 15 m"],
					["Wired", "USB-C audio and 3.5 mm"],
					["App", "Nyala Sound for Android and iOS"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "268 g"],
					["Water resistance", "Not rated"],
					["Controls", "Touch panel and ANC button"],
					["Microphones", "8"],
				],
			},
		],
		inBox: ["Aura ANC headphones", "Hard travel case", "USB-C cable, 1 m", "3.5 mm audio cable, 1.2 m", "Dual-pin flight adapter"],
	},
	{
		slug: "ombak-studio-h1",
		name: "Ombak Studio H1",
		brand: "Ombak Acoustics",
		category: "audio",
		kind: "Monitor headphones",
		tagline: "Flat studio tuning, now wireless",
		description:
			"Studio H1 is Ombak Acoustics' closed-back monitor headphone, tuned flat in their Bandung studio for mixing and podcast editing. Use it wired for zero latency, or switch to Bluetooth for 60 hours of listening away from the desk.",
		sku: "OM-SH1-25",
		price: 2_149_000,
		rating: 4.6,
		reviewCount: 158,
		ratingSplit: [113, 31, 8, 4, 2],
		batteryHours: 60,
		batteryLabel: "60 h on Bluetooth",
		connectivity: ["Bluetooth", "3.5 mm jack", "USB-C"],
		launched: "2025-06-14",
		warrantyMonths: 12,
		photos: [
			{ src: "studio-h1", alt: "Ombak Studio H1 headphones from above on a matte black surface", position: "50% 60%" },
			{ src: "studio-h1", alt: "Close-up of the Studio H1 ear cup and swivel hinge", position: "65% 72%", zoom: true },
		],
		colours: [{ name: "Matte Black", hex: "#141518", family: "Black", stock: [11] }],
		highlights: [
			{ title: "Flat monitor tuning", body: "Within 3 dB from 30 Hz to 18 kHz, so mixes translate to other speakers." },
			{ title: "Hybrid wired and wireless", body: "Analogue cable for the studio, Bluetooth 5.3 with 60 hours for everything else." },
			{ title: "Replaceable everything", body: "Pads, cable and headband cushion are sold separately at Ombak service centres." },
		],
		keySpecs: [
			{ name: "Driver", value: "50 mm dynamic" },
			{ name: "Battery life", value: "60 h on Bluetooth" },
			{ name: "Impedance", value: "38 ohm" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "50 mm dynamic, closed back"],
					["Frequency response", "15 Hz to 28 kHz"],
					["Impedance", "38 ohm"],
					["Noise cancelling", "Passive isolation only"],
					["Codecs", "AAC, SBC"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback, ANC on", "60 h on Bluetooth (no ANC)"],
					["Quick charge", "10 min for 5 h"],
					["Charging", "USB-C"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Range", "Up to 10 m"],
					["Wired", "3.5 mm with 6.35 mm adapter"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "295 g"],
					["Water resistance", "Not rated"],
					["Controls", "Physical buttons"],
					["Microphones", "1 for calls"],
				],
			},
		],
		inBox: ["Studio H1 headphones", "Coiled 3.5 mm cable, 3 m", "6.35 mm adapter", "USB-C charging cable", "Drawstring pouch"],
	},
	{
		slug: "nyala-arena-headset",
		name: "Arena Wireless Headset",
		brand: "Nyala",
		category: "audio",
		kind: "Gaming headset",
		tagline: "Lag-free 2.4 GHz with a mic you can pull off",
		description:
			"Arena pairs a 2.4 GHz dongle for lag-free PC and console play with Bluetooth for your phone, and mixes both so you can take a WhatsApp call mid-match. The detachable boom mic is tuned for voice chat, and the cyan rim light can be switched off to save battery.",
		sku: "NY-ARN-25",
		price: 1_099_000,
		rating: 4.5,
		reviewCount: 341,
		ratingSplit: [228, 74, 22, 10, 7],
		batteryHours: 35,
		batteryLabel: "35 h, light off",
		connectivity: ["2.4 GHz dongle", "Bluetooth", "USB-C"],
		launched: "2025-11-03",
		warrantyMonths: 24,
		photos: [
			{ src: "arena", alt: "Arena gaming headset with a cyan rim light on a reflective black surface", position: "50% 45%" },
			{ src: "arena", alt: "Close-up of the Arena ear cup and its cyan light", position: "35% 50%", zoom: true },
		],
		colours: [{ name: "Black and Cyan", hex: "#101216", family: "Black", stock: [16] }],
		highlights: [
			{ title: "2.4 GHz and Bluetooth together", body: "Game audio over the dongle and calls over Bluetooth, mixed in one headset." },
			{ title: "Detachable boom mic", body: "Cardioid capsule with a flip-to-mute boom; built-in mic for on the go." },
			{ title: "35-hour battery", body: "With the rim light off; 26 hours with it on." },
		],
		keySpecs: [
			{ name: "Wireless", value: "2.4 GHz dongle and Bluetooth 5.3" },
			{ name: "Battery life", value: "35 h, light off" },
			{ name: "Latency", value: "Under 20 ms on 2.4 GHz" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "50 mm dynamic"],
					["Frequency response", "20 Hz to 20 kHz"],
					["Noise cancelling", "Passive isolation only"],
					["Codecs", "SBC, AAC"],
					["Spatial audio", "Virtual 7.1 on PC"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback, ANC on", "35 h, light off"],
					["Quick charge", "15 min for 4 h"],
					["Charging", "USB-C"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Range", "Up to 12 m on 2.4 GHz"],
					["Wired", "USB-C"],
					["Compatibility", "PC, PlayStation, Switch, Android"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "312 g"],
					["Water resistance", "Not rated"],
					["Controls", "Volume wheel, mic mute, mode switch"],
					["Microphones", "Detachable boom plus built-in"],
				],
			},
		],
		inBox: ["Arena headset", "2.4 GHz USB-C dongle with USB-A adapter", "Detachable boom mic", "USB-C cable, 1.5 m"],
	},
	{
		slug: "ombak-tide-speaker",
		name: "Ombak Tide",
		brand: "Ombak Acoustics",
		category: "audio",
		kind: "Portable speaker",
		tagline: "IP67, floats, and plays for 18 hours",
		description:
			"Tide is a 20 W rugged speaker that floats, survives a drop onto concrete from 1.2 metres and lasts a full day at the beach. Pair two for stereo, or link up to 50 Tide speakers for a warung night that needs volume.",
		sku: "OM-TDE-26",
		price: 1_249_000,
		rating: 4.6,
		reviewCount: 527,
		ratingSplit: [380, 102, 26, 12, 7],
		batteryHours: 18,
		batteryLabel: "18 h at 50% volume",
		connectivity: ["Bluetooth", "USB-C"],
		launched: "2026-03-11",
		warrantyMonths: 12,
		photos: [
			{ src: "tide", alt: "Ombak Tide speaker lying on dark fabric with hard shadows", position: "50% 55%" },
			{ src: "tide-2", alt: "Ombak Tide control buttons in soft light on black fabric", position: "50% 50%" },
			{ src: "audio-flatlay", alt: "Ombak Tide beside a pair of earbuds on a dark surface", position: "50% 40%" },
		],
		colours: [
			{ name: "Charcoal", hex: "#26292e", family: "Black", stock: [31] },
			{ name: "Lagoon", hex: "#1c6f86", family: "Blue", stock: [8] },
		],
		highlights: [
			{ title: "Floats and survives drops", body: "IP67 rating, it floats in a pool and is drop-tested from 1.2 m." },
			{ title: "18-hour battery", body: "At 50% volume; it also charges your phone over USB-C." },
			{ title: "Party mode for 50", body: "Stereo pair two Tides or link up to 50 from the Ombak app." },
		],
		keySpecs: [
			{ name: "Output", value: "20 W" },
			{ name: "Battery life", value: "18 h at 50% volume" },
			{ name: "Water resistance", value: "IP67, floats" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "Racetrack woofer and 16 mm tweeter"],
					["Output", "20 W"],
					["Frequency response", "60 Hz to 20 kHz"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback", "18 h at 50% volume"],
					["Charging", "USB-C, 3.5 h full charge"],
					["Power out", "Charges a phone over USB-C"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Range", "Up to 30 m outdoors"],
					["Pairing", "Stereo pair or link up to 50"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "540 g"],
					["Water resistance", "IP67, floats"],
					["Size", "18.2 x 7.4 x 7.1 cm"],
				],
			},
		],
		inBox: ["Ombak Tide speaker", "USB-C cable, 1 m", "Carry strap"],
	},
	{
		slug: "ombak-reef-mini",
		name: "Ombak Reef Mini",
		brand: "Ombak Acoustics",
		category: "audio",
		kind: "Pocket speaker",
		tagline: "A 5 W puck that clips to your bag",
		description:
			"Reef Mini is a palm-sized speaker with a 5 W driver, a carabiner loop and 12 hours of play. It is the one to clip to a motorbike tank bag or a shower rail, and the built-in mic turns it into a speakerphone.",
		sku: "OM-RFM-25",
		price: 549_000,
		rating: 4.3,
		reviewCount: 389,
		ratingSplit: [221, 103, 38, 16, 11],
		batteryHours: 12,
		batteryLabel: "12 h",
		connectivity: ["Bluetooth", "USB-C"],
		launched: "2025-04-22",
		warrantyMonths: 12,
		photos: [
			{ src: "reef", alt: "Ombak Reef Mini from above, showing its round grille and power button on black", position: "50% 62%" },
			{ src: "reef", alt: "Close-up of the Reef Mini grille", position: "50% 62%", zoom: true },
		],
		colours: [
			{ name: "Black", hex: "#16171a", family: "Black", stock: [44] },
			{ name: "Lime", hex: "#c6ff3d", family: "Green", stock: [5] },
		],
		highlights: [
			{ title: "12-hour battery", body: "A full day of background music from a 190 g puck." },
			{ title: "IP65", body: "Dust-tight and safe in the shower or a tropical downpour." },
			{ title: "Speakerphone", body: "Built-in mic with echo cancelling for hands-free calls." },
		],
		keySpecs: [
			{ name: "Output", value: "5 W" },
			{ name: "Battery life", value: "12 h" },
			{ name: "Water resistance", value: "IP65" },
		],
		specs: [
			{
				group: "Sound",
				items: [
					["Driver", "45 mm full range"],
					["Output", "5 W"],
					["Frequency response", "90 Hz to 20 kHz"],
				],
			},
			{
				group: "Battery",
				items: [
					["Playback", "12 h"],
					["Charging", "USB-C, 2 h full charge"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Range", "Up to 15 m"],
					["Pairing", "Stereo pair two Reef Minis"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "190 g"],
					["Water resistance", "IP65"],
					["Size", "9.4 x 9.4 x 4.2 cm"],
				],
			},
		],
		inBox: ["Ombak Reef Mini", "Carabiner", "USB-C cable, 50 cm"],
	},

	/* ---------- wearables ---------- */
	{
		slug: "nyala-orbit-watch-2",
		name: "Orbit Watch 2",
		brand: "Nyala",
		category: "wearables",
		kind: "Smartwatch",
		tagline: "Dual-band GPS and 7 days between charges",
		description:
			"Orbit Watch 2 puts a 1.78-inch AMOLED, dual-band GPS and offline music into a 9.8 mm aluminium case. It tracks sleep stages, SpO2 and heart rhythm, answers calls from the wrist, and lasts 7 days of typical use. The 32 GB model stores up to 7,000 songs for phone-free runs.",
		sku: "NY-OW2-26",
		price: 2_799_000,
		rating: 4.6,
		reviewCount: 274,
		ratingSplit: [196, 52, 15, 7, 4],
		batteryHours: 168,
		batteryLabel: "7 days typical use",
		connectivity: ["Bluetooth", "Wi-Fi"],
		launched: "2026-11-26",
		isNew: true,
		warrantyMonths: 24,
		photos: [
			{ src: "orbit", alt: "Orbit Watch 2 in Midnight showing a bold digital clock face on dark grey fabric", position: "50% 55%" },
			{ src: "orbit-2", alt: "Orbit Watch 2 showing a workout face beside a game controller", position: "55% 55%" },
			{ src: "orbit-3", alt: "Orbit Watch 2 lying next to its white magnetic charging cable", position: "50% 50%" },
			{ src: "life-run", alt: "Runner checking pace on a smartwatch in a green park", position: "50% 50%" },
		],
		colours: [
			{ name: "Midnight", hex: "#17181c", family: "Black", stock: [12, 6] },
			{ name: "Silver", hex: "#c9ced6", family: "Silver", stock: [7, 0] },
		],
		option: {
			label: "Storage",
			values: [
				{ label: "16 GB", delta: 0 },
				{ label: "32 GB", delta: 400_000 },
			],
		},
		highlights: [
			{ title: "Dual-band GPS", body: "L1 and L5 satellites hold your line between Sudirman towers." },
			{ title: "7-day battery", body: "Typical use with always-on display off; 18 hours of continuous GPS." },
			{ title: "Health suite", body: "Sleep stages, SpO2, heart rhythm alerts and stress tracking." },
			{ title: "Music on the wrist", body: "Store playlists offline on the 32 GB model and pair your earbuds directly." },
		],
		keySpecs: [
			{ name: "Display", value: "1.78 in AMOLED, 2000 nits" },
			{ name: "Battery life", value: "7 days typical use" },
			{ name: "GPS", value: "Dual-band L1 and L5" },
			{ name: "Water resistance", value: "5 ATM" },
		],
		specs: [
			{
				group: "Display",
				items: [
					["Screen", "1.78 in AMOLED, 368 x 448"],
					["Brightness", "Up to 2000 nits"],
					["Always-on display", "Yes"],
				],
			},
			{
				group: "Health and fitness",
				items: [
					["Sensors", "Heart rate, SpO2, skin temperature"],
					["GPS", "Dual-band L1 and L5"],
					["Sport modes", "120 plus auto-detect for 7"],
					["Sleep tracking", "Stages and breathing rate"],
				],
			},
			{
				group: "Battery",
				items: [
					["Typical use", "7 days"],
					["Continuous GPS", "18 h"],
					["Charging", "Magnetic, 0 to 100% in 60 min"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3, calls from the wrist"],
					["Wi-Fi", "2.4 GHz for updates and music sync"],
					["Payments", "Not supported"],
					["Storage", "16 GB or 32 GB"],
				],
			},
			{
				group: "Build",
				items: [
					["Case", "44 mm aluminium, 9.8 mm thin"],
					["Weight", "32 g without strap"],
					["Water resistance", "5 ATM"],
					["Strap", "22 mm quick release"],
				],
			},
		],
		inBox: ["Orbit Watch 2 with sport strap", "Magnetic charging cable, 1 m", "Quick start guide"],
	},
	{
		slug: "nyala-orbit-lite",
		name: "Orbit Lite",
		brand: "Nyala",
		category: "wearables",
		kind: "Smartwatch",
		tagline: "AMOLED, GPS and 10 days for under Rp 1,3 juta",
		description:
			"Orbit Lite covers the essentials well: a sharp 1.6-inch AMOLED, built-in GPS, sleep and heart tracking, and 10 days of battery. It is light enough to sleep in and runs the same Nyala Fit app as Orbit Watch 2.",
		sku: "NY-OWL-25",
		price: 1_299_000,
		rating: 4.5,
		reviewCount: 618,
		ratingSplit: [402, 148, 41, 16, 11],
		batteryHours: 240,
		batteryLabel: "10 days typical use",
		connectivity: ["Bluetooth"],
		launched: "2025-09-09",
		warrantyMonths: 24,
		photos: [
			{ src: "orbit-lite", alt: "Orbit Lite in Cloud White on a wrist beside a denim jacket", position: "55% 70%" },
			{ src: "orbit-lite-2", alt: "Hand holding Orbit Lite with its analogue face lit against a dark background", position: "50% 45%" },
		],
		colours: [
			{ name: "Cloud White", hex: "#eef0f2", family: "White", stock: [26] },
			{ name: "Midnight", hex: "#17181c", family: "Black", stock: [38] },
		],
		highlights: [
			{ title: "10-day battery", body: "Typical use with heart rate on; 2 weeks in saver mode." },
			{ title: "Built-in GPS", body: "Leave the phone at home and still get pace and route." },
			{ title: "Light enough to sleep in", body: "26 g with a soft silicone strap." },
		],
		keySpecs: [
			{ name: "Display", value: "1.6 in AMOLED" },
			{ name: "Battery life", value: "10 days typical use" },
			{ name: "GPS", value: "Built-in, single band" },
		],
		specs: [
			{
				group: "Display",
				items: [
					["Screen", "1.6 in AMOLED, 320 x 386"],
					["Brightness", "Up to 1000 nits"],
					["Always-on display", "Yes"],
				],
			},
			{
				group: "Health and fitness",
				items: [
					["Sensors", "Heart rate, SpO2"],
					["GPS", "Built-in, single band"],
					["Sport modes", "100 plus"],
					["Sleep tracking", "Stages"],
				],
			},
			{
				group: "Battery",
				items: [
					["Typical use", "10 days"],
					["Continuous GPS", "12 h"],
					["Charging", "Magnetic, 0 to 100% in 90 min"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3, call notifications"],
					["Wi-Fi", "None"],
					["Payments", "Not supported"],
				],
			},
			{
				group: "Build",
				items: [
					["Case", "41 mm polymer"],
					["Weight", "26 g without strap"],
					["Water resistance", "5 ATM"],
					["Strap", "20 mm quick release"],
				],
			},
		],
		inBox: ["Orbit Lite with silicone strap", "Magnetic charging cable", "Quick start guide"],
	},
	{
		slug: "kilat-band-5",
		name: "Kilat Band 5",
		brand: "Kilat Labs",
		category: "wearables",
		kind: "Fitness band",
		tagline: "Two weeks of tracking on a 19 g band",
		description:
			"Kilat Band 5 is a slim fitness band with a 1.1-inch AMOLED, heart rate and SpO2 tracking, and a 14-day battery. It counts steps, laps and badminton sessions, buzzes for WhatsApp messages and wakes you with a silent alarm.",
		sku: "KL-BD5-26",
		price: 549_000,
		rating: 4.4,
		reviewCount: 1204,
		ratingSplit: [752, 297, 96, 37, 22],
		batteryHours: 336,
		batteryLabel: "14 days typical use",
		connectivity: ["Bluetooth"],
		launched: "2026-05-18",
		warrantyMonths: 12,
		photos: [
			{ src: "band", alt: "Kilat Band 5 lit up on a wrist in low light showing heart rate", position: "40% 55%" },
			{ src: "band-2", alt: "Woman checking a Kilat Band 5 during a run in the park", position: "50% 45%" },
		],
		colours: [
			{ name: "Black", hex: "#141518", family: "Black", stock: [88] },
			{ name: "Lime", hex: "#c6ff3d", family: "Green", stock: [21] },
			{ name: "Ocean", hex: "#2a6fd6", family: "Blue", stock: [0] },
		],
		highlights: [
			{ title: "14-day battery", body: "A full fortnight with heart rate every 10 minutes." },
			{ title: "Silent alarm", body: "A wrist buzz wakes you for Subuh without waking the house." },
			{ title: "Swim-proof", body: "5 ATM with lap counting in the pool." },
		],
		keySpecs: [
			{ name: "Display", value: "1.1 in AMOLED" },
			{ name: "Battery life", value: "14 days typical use" },
			{ name: "Water resistance", value: "5 ATM" },
		],
		specs: [
			{
				group: "Display",
				items: [
					["Screen", "1.1 in AMOLED, 126 x 294"],
					["Brightness", "Up to 600 nits"],
					["Always-on display", "No"],
				],
			},
			{
				group: "Health and fitness",
				items: [
					["Sensors", "Heart rate, SpO2"],
					["GPS", "Connected to phone"],
					["Sport modes", "60"],
					["Sleep tracking", "Stages"],
				],
			},
			{
				group: "Battery",
				items: [
					["Typical use", "14 days"],
					["Charging", "Magnetic, 0 to 100% in 70 min"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.2, notifications"],
					["Wi-Fi", "None"],
					["Payments", "Not supported"],
				],
			},
			{
				group: "Build",
				items: [
					["Case", "Polymer capsule"],
					["Weight", "19 g with strap"],
					["Water resistance", "5 ATM"],
					["Strap", "Kilat clip-in, 3 sizes"],
				],
			},
		],
		inBox: ["Kilat Band 5 capsule and strap", "Magnetic charger", "Quick start guide"],
	},
	{
		slug: "kilat-trail-gps",
		name: "Kilat Trail GPS",
		brand: "Kilat Labs",
		category: "wearables",
		kind: "Outdoor GPS watch",
		tagline: "Offline maps and 21 days for Rinjani and back",
		description:
			"Trail GPS is Kilat Labs' outdoor watch: a titanium bezel, sapphire glass, offline topographic maps of Indonesia and 40 hours of full GPS tracking. Breadcrumb navigation and a barometric altimeter guide you down when the clouds roll in.",
		sku: "KL-TRL-26",
		price: 3_499_000,
		rating: 4.7,
		reviewCount: 96,
		ratingSplit: [74, 16, 4, 1, 1],
		batteryHours: 504,
		batteryLabel: "21 days smartwatch mode",
		connectivity: ["Bluetooth", "Wi-Fi"],
		launched: "2026-07-30",
		warrantyMonths: 12,
		photos: [
			{ src: "trail", alt: "Kilat Trail GPS watch face glowing under blue light", position: "50% 50%" },
			{ src: "trail-2", alt: "Hiker adjusting a Kilat Trail GPS watch on his wrist", position: "50% 30%" },
			{ src: "life-run", alt: "Runner checking a GPS watch on a forest trail", position: "50% 50%" },
		],
		colours: [
			{ name: "Carbon", hex: "#1b1d21", family: "Black", stock: [6, 4] },
			{ name: "Slate Blue", hex: "#3d5873", family: "Blue", stock: [2, 0] },
		],
		option: {
			label: "Storage",
			values: [
				{ label: "32 GB", delta: 0 },
				{ label: "64 GB with full maps", delta: 500_000 },
			],
		},
		highlights: [
			{ title: "Offline maps", body: "Topographic maps of Java, Bali and Lombok on 32 GB; all of Indonesia on 64 GB." },
			{ title: "40 hours of GPS", body: "Full multi-band GPS for a two-day summit attempt." },
			{ title: "Built for rock", body: "Titanium bezel, sapphire glass and a 10 ATM rating." },
		],
		keySpecs: [
			{ name: "Display", value: "1.43 in AMOLED, sapphire" },
			{ name: "Battery life", value: "21 days smartwatch mode" },
			{ name: "GPS", value: "Dual-band, 40 h tracking" },
			{ name: "Water resistance", value: "10 ATM" },
		],
		specs: [
			{
				group: "Display",
				items: [
					["Screen", "1.43 in AMOLED, 466 x 466, sapphire"],
					["Brightness", "Up to 1500 nits"],
					["Always-on display", "Yes"],
				],
			},
			{
				group: "Health and fitness",
				items: [
					["Sensors", "Heart rate, SpO2, barometer, compass"],
					["GPS", "Dual-band, 40 h tracking"],
					["Sport modes", "150 plus"],
					["Sleep tracking", "Stages and HRV"],
				],
			},
			{
				group: "Battery",
				items: [
					["Typical use", "21 days"],
					["Continuous GPS", "40 h"],
					["Charging", "Magnetic, 0 to 100% in 2 h"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Bluetooth", "5.3"],
					["Wi-Fi", "2.4 GHz for map downloads"],
					["Payments", "Not supported"],
					["Storage", "32 GB or 64 GB"],
				],
			},
			{
				group: "Build",
				items: [
					["Case", "47 mm fibre-reinforced polymer, titanium bezel"],
					["Weight", "58 g without strap"],
					["Water resistance", "10 ATM"],
					["Strap", "22 mm quick release"],
				],
			},
		],
		inBox: ["Kilat Trail GPS with nylon strap", "Spare silicone strap", "Magnetic charging cable", "Quick start guide"],
	},

	/* ---------- smart home ---------- */
	{
		slug: "nyala-home-hub",
		name: "Nyala Home Hub",
		brand: "Nyala",
		category: "smart-home",
		kind: "Smart home hub",
		tagline: "Local automations that work when the internet does not",
		description:
			"Home Hub is the bridge that runs your lights, plugs, cameras and sensors locally. It speaks Zigbee 3.0 and Matter over Wi-Fi and Thread, keeps automations running through an internet outage, and has a 5 W speaker for door chimes and alarms. A 4-hour backup battery covers PLN blackouts.",
		sku: "NY-HUB-26",
		price: 1_199_000,
		rating: 4.5,
		reviewCount: 187,
		ratingSplit: [128, 38, 12, 5, 4],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["Wi-Fi", "Zigbee", "Bluetooth"],
		launched: "2026-09-15",
		warrantyMonths: 24,
		photos: [
			{ src: "home-hub", alt: "White Nyala Home Hub beside an indoor camera and a motion sensor", position: "30% 55%" },
			{ src: "home-flatlay", alt: "Home Hub, a camera and a sensor with the Nyala Home app on a phone", position: "50% 60%" },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [34] }],
		highlights: [
			{ title: "Runs offline", body: "Automations live on the hub, so a dropped connection never leaves you in the dark." },
			{ title: "Zigbee, Matter and Thread", body: "Pairs up to 128 devices, including other Matter-certified brands." },
			{ title: "Blackout backup", body: "A 4-hour battery keeps sensors and alarms running through a power cut." },
		],
		keySpecs: [
			{ name: "Protocols", value: "Zigbee 3.0, Matter, Thread" },
			{ name: "Devices", value: "Up to 128" },
			{ name: "Backup battery", value: "4 h" },
		],
		specs: [
			{
				group: "Core",
				items: [
					["Protocols", "Zigbee 3.0, Matter over Wi-Fi and Thread"],
					["Devices", "Up to 128"],
					["Automations", "Local, run without internet"],
					["Speaker", "5 W for chimes and alarms"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wi-Fi", "Dual-band 2.4 and 5 GHz"],
					["Bluetooth", "5.2 for setup"],
					["Ethernet", "10/100"],
				],
			},
			{
				group: "Power",
				items: [
					["Power", "USB-C, 15 W adapter included"],
					["Backup battery", "4 h"],
				],
			},
			{
				group: "Build",
				items: [
					["Size", "10.5 x 10.5 x 3.8 cm"],
					["Weight", "210 g"],
				],
			},
		],
		inBox: ["Nyala Home Hub", "15 W USB-C adapter and cable", "Ethernet cable, 1 m", "Quick start guide"],
	},
	{
		slug: "kilat-cam-360",
		name: "Kilat Cam 360",
		brand: "Kilat Labs",
		category: "smart-home",
		kind: "Pan and tilt camera",
		tagline: "2K, 360 degree pan and person alerts",
		description:
			"Cam 360 sees the whole room: 360 degree pan, 110 degree tilt and 2K video with colour night vision. On-device person detection sends a clip instead of a notification storm every time the cat walks past, and footage stays on a microSD card in the camera.",
		sku: "KL-C36-26",
		price: 599_000,
		rating: 4.4,
		reviewCount: 702,
		ratingSplit: [451, 165, 50, 22, 14],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["Wi-Fi"],
		launched: "2026-02-08",
		warrantyMonths: 12,
		photos: [
			{ src: "cam-360", alt: "White Kilat Cam 360 on a table in a bright living room", position: "50% 50%" },
			{ src: "cam-360-2", alt: "Kilat Cam 360 beside a round hub and a small sensor on a white surface", position: "70% 50%" },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [58, 22] }],
		option: {
			label: "Storage",
			values: [
				{ label: "No card", delta: 0 },
				{ label: "With 64 GB microSD", delta: 99_000 },
			],
		},
		highlights: [
			{ title: "Whole-room coverage", body: "360 degree pan and 110 degree tilt from one camera." },
			{ title: "Person detection on device", body: "Alerts only for people, processed on the camera, not in the cloud." },
			{ title: "Local storage", body: "Records to microSD up to 256 GB, no subscription required." },
		],
		keySpecs: [
			{ name: "Resolution", value: "2K, 2304 x 1296" },
			{ name: "Field of view", value: "360 degree pan, 110 degree tilt" },
			{ name: "Storage", value: "microSD up to 256 GB" },
		],
		specs: [
			{
				group: "Video",
				items: [
					["Resolution", "2K, 2304 x 1296"],
					["Field of view", "360 degree pan, 110 degree tilt"],
					["Night vision", "Colour, up to 10 m"],
					["Detection", "Person, on device"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wi-Fi", "Dual-band 2.4 and 5 GHz"],
					["Audio", "Two-way"],
					["Smart home", "Works with Nyala Home Hub"],
				],
			},
			{
				group: "Power",
				items: [
					["Power", "USB-C, 5 V adapter included"],
					["Storage", "microSD up to 256 GB"],
				],
			},
			{
				group: "Build",
				items: [
					["Size", "8.2 x 8.2 x 11.4 cm"],
					["Weight", "260 g"],
					["Mounting", "Table or ceiling"],
				],
			},
		],
		inBox: ["Kilat Cam 360", "USB-C power adapter and cable, 2 m", "Ceiling mount and screws", "64 GB microSD card (bundle only)"],
	},
	{
		slug: "nyala-sentinel-cam",
		name: "Sentinel Cam 2K",
		brand: "Nyala",
		category: "smart-home",
		kind: "Privacy indoor camera",
		tagline: "A camera with a real shutter",
		description:
			"Sentinel Cam has a motorised privacy shutter that physically covers the lens whenever someone is home, based on your phone's location. When you leave, it opens and records 2K HDR video with two-way audio, encrypted end to end and stored on the camera.",
		sku: "NY-SNT-26",
		price: 899_000,
		rating: 4.6,
		reviewCount: 214,
		ratingSplit: [156, 39, 11, 5, 3],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["Wi-Fi", "Bluetooth"],
		launched: "2026-06-02",
		warrantyMonths: 24,
		photos: [
			{ src: "sentinel", alt: "White Sentinel Cam with its black lens window on a grey wooden surface", position: "50% 55%" },
			{ src: "sentinel-2", alt: "Sentinel Cam from a three-quarter angle against white wood", position: "50% 55%" },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [19, 9] }],
		option: {
			label: "Storage",
			values: [
				{ label: "32 GB built-in", delta: 0 },
				{ label: "128 GB built-in", delta: 200_000 },
			],
		},
		highlights: [
			{ title: "Physical privacy shutter", body: "Closes when you arrive home, opens when you leave." },
			{ title: "Encrypted, stored locally", body: "End-to-end encrypted clips on built-in storage, no cloud plan needed." },
			{ title: "2K HDR", body: "Clear faces against a bright window." },
		],
		keySpecs: [
			{ name: "Resolution", value: "2K HDR" },
			{ name: "Privacy", value: "Motorised lens shutter" },
			{ name: "Storage", value: "32 GB or 128 GB built-in" },
		],
		specs: [
			{
				group: "Video",
				items: [
					["Resolution", "2K HDR, 2560 x 1440"],
					["Field of view", "130 degree diagonal"],
					["Night vision", "Infrared, up to 8 m"],
					["Detection", "Person, pet and sound"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wi-Fi", "Dual-band 2.4 and 5 GHz"],
					["Audio", "Two-way"],
					["Smart home", "Matter, works with Nyala Home Hub"],
				],
			},
			{
				group: "Power",
				items: [
					["Power", "USB-C, adapter included"],
					["Storage", "32 GB or 128 GB built-in"],
				],
			},
			{
				group: "Build",
				items: [
					["Size", "6.4 x 6.4 x 11.8 cm"],
					["Weight", "180 g"],
					["Mounting", "Table or magnetic wall plate"],
				],
			},
		],
		inBox: ["Sentinel Cam 2K", "USB-C adapter and flat cable, 3 m", "Magnetic wall plate and screws"],
	},
	{
		slug: "nyala-glow-bulb",
		name: "Glow Smart Bulb E27",
		brand: "Nyala",
		category: "smart-home",
		kind: "Smart bulb",
		tagline: "16 million colours from a standard E27 socket",
		description:
			"Glow fits any E27 socket and gives 806 lumens of tunable white, from warm 2700 K for the evening to crisp 6500 K for work, plus 16 million colours. It joins Wi-Fi directly or the Home Hub over Thread, and remembers its last state after a power cut.",
		sku: "NY-GLW-25",
		price: 279_000,
		rating: 4.5,
		reviewCount: 863,
		ratingSplit: [571, 196, 58, 23, 15],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["Wi-Fi", "Bluetooth"],
		launched: "2025-10-10",
		warrantyMonths: 24,
		photos: [
			{ src: "bulb", alt: "Glow Smart Bulb lit pink and blue against a gradient background", position: "40% 50%" },
			{ src: "bulb-2", alt: "Glow Smart Bulb lying beside a round sensor on an orange background", position: "70% 40%" },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [140, 46] }],
		option: {
			label: "Pack",
			values: [
				{ label: "2-pack", delta: 0 },
				{ label: "4-pack", delta: 249_000 },
			],
		},
		highlights: [
			{ title: "Tunable white and colour", body: "2700 to 6500 K plus 16 million colours." },
			{ title: "No hub required", body: "Works on Wi-Fi alone, or locally through the Home Hub." },
			{ title: "Remembers after a blackout", body: "Returns to its last setting when power comes back." },
		],
		keySpecs: [
			{ name: "Brightness", value: "806 lm, 9 W" },
			{ name: "Colour", value: "2700 to 6500 K and RGB" },
			{ name: "Socket", value: "E27" },
		],
		specs: [
			{
				group: "Core",
				items: [
					["Brightness", "806 lm, 9 W"],
					["Colour", "2700 to 6500 K and RGB"],
					["Lifetime", "25,000 h"],
					["Socket", "E27"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wi-Fi", "2.4 GHz"],
					["Bluetooth", "5.0 for setup"],
					["Smart home", "Matter, works with Nyala Home Hub"],
				],
			},
			{
				group: "Power",
				items: [["Input", "220 to 240 V, 50 Hz"]],
			},
		],
		inBox: ["Glow Smart Bulbs (2 or 4)", "Quick start guide"],
	},
	{
		slug: "kilat-plug-mini",
		name: "Kilat Plug Mini",
		brand: "Kilat Labs",
		category: "smart-home",
		kind: "Smart plug",
		tagline: "Schedules and energy use for any socket",
		description:
			"Plug Mini turns any appliance into a scheduled one: switch the water heater on at 05:00, cut the TV standby at midnight, and see what the AC really costs in kWh. It is rated 16 A and fits the round Type F sockets used across Indonesia.",
		sku: "KL-PLM-25",
		price: 229_000,
		rating: 4.3,
		reviewCount: 544,
		ratingSplit: [318, 140, 51, 20, 15],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["Wi-Fi"],
		launched: "2025-07-01",
		warrantyMonths: 12,
		photos: [
			{ src: "plug", alt: "Kilat Plug Mini lit with blue and pink light on a dark background", position: "40% 60%" },
			{ src: "plug", alt: "Close-up of the Kilat Plug Mini socket face", position: "35% 65%", zoom: true },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [120, 38] }],
		option: {
			label: "Pack",
			values: [
				{ label: "2-pack", delta: 0 },
				{ label: "4-pack", delta: 199_000 },
			],
		},
		highlights: [
			{ title: "Energy monitoring", body: "Live watts and monthly kWh per appliance in the app." },
			{ title: "16 A rated", body: "Safe for water heaters, rice cookers and window AC units." },
			{ title: "Schedules and timers", body: "Sunrise, sunset and countdown timers run on the plug itself." },
		],
		keySpecs: [
			{ name: "Rating", value: "16 A, 3680 W" },
			{ name: "Socket", value: "Type F" },
			{ name: "Energy monitoring", value: "Yes" },
		],
		specs: [
			{
				group: "Core",
				items: [
					["Rating", "16 A, 3680 W"],
					["Socket", "Type F"],
					["Energy monitoring", "Yes"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wi-Fi", "2.4 GHz"],
					["Smart home", "Matter, works with Nyala Home Hub"],
				],
			},
			{
				group: "Power",
				items: [["Input", "220 to 240 V, 50 Hz"]],
			},
			{
				group: "Build",
				items: [
					["Size", "5.4 x 5.4 x 7.6 cm"],
					["Weight", "88 g"],
				],
			},
		],
		inBox: ["Kilat Plug Mini (2 or 4)", "Quick start guide"],
	},
	{
		slug: "kilat-sense-kit",
		name: "Kilat Sense Starter Kit",
		brand: "Kilat Labs",
		category: "smart-home",
		kind: "Sensor kit",
		tagline: "Doors, motion and humidity, on coin cells that last 2 years",
		description:
			"The Sense Starter Kit covers the basics of a smart home: two door and window sensors, a motion sensor and a temperature and humidity sensor for the bedroom. They run for up to two years on coin cells and need the Nyala Home Hub or another Zigbee 3.0 hub.",
		sku: "KL-SNS-26",
		price: 749_000,
		rating: 4.4,
		reviewCount: 129,
		ratingSplit: [83, 29, 10, 4, 3],
		batteryHours: 17_520,
		batteryLabel: "Up to 2 years on CR2032",
		connectivity: ["Zigbee"],
		launched: "2026-04-14",
		warrantyMonths: 12,
		photos: [
			{ src: "sensor-kit", alt: "Kilat Sense kit with a round hub, a sensor and a glowing smart bulb", position: "40% 50%" },
			{ src: "sensor-kit", alt: "Close-up of the small Kilat motion sensor", position: "70% 70%", zoom: true },
		],
		colours: [{ name: "White", hex: "#f1f2f3", family: "White", stock: [41] }],
		highlights: [
			{ title: "Four sensors in one box", body: "Two door and window, one motion, one temperature and humidity." },
			{ title: "2-year coin cells", body: "Low-power Zigbee keeps each sensor running on a CR2032." },
			{ title: "Peel and stick", body: "3M-style adhesive pads, no drilling into rental walls." },
		],
		keySpecs: [
			{ name: "Sensors", value: "2 door, 1 motion, 1 climate" },
			{ name: "Battery life", value: "Up to 2 years on CR2032" },
			{ name: "Requires", value: "Zigbee 3.0 hub" },
		],
		specs: [
			{
				group: "Core",
				items: [
					["Sensors", "2 door, 1 motion, 1 climate"],
					["Motion range", "7 m, 170 degree"],
					["Climate accuracy", "0.3 degree C, 3% humidity"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Protocol", "Zigbee 3.0"],
					["Smart home", "Requires Nyala Home Hub or another Zigbee 3.0 hub"],
				],
			},
			{
				group: "Power",
				items: [["Battery", "CR2032, up to 2 years"]],
			},
		],
		inBox: ["2 door and window sensors", "1 motion sensor", "1 temperature and humidity sensor", "Adhesive pads", "CR2032 batteries, fitted"],
	},

	/* ---------- accessories ---------- */
	{
		slug: "nyala-volt-power-bank",
		name: "Volt Power Bank 65 W",
		brand: "Nyala",
		category: "accessories",
		kind: "Power bank",
		tagline: "Charges a laptop, cabin-bag legal",
		description:
			"Volt delivers 65 W over USB-C, enough to charge a 14-inch laptop, a phone and earbuds at once. The 20,000 mAh model takes a phone from flat to full four times and stays under the 100 Wh airline limit, so it rides in your cabin bag on every Indonesian carrier.",
		sku: "NY-VLT-26",
		price: 499_000,
		rating: 4.6,
		reviewCount: 931,
		ratingSplit: [668, 186, 46, 19, 12],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["USB-C"],
		launched: "2026-01-20",
		warrantyMonths: 24,
		photos: [
			{ src: "volt", alt: "Silver Volt Power Bank with braided blue cables plugged in", position: "30% 50%" },
			{ src: "volt", alt: "Close-up of the Volt USB-C port and cable", position: "25% 75%", zoom: true },
		],
		colours: [
			{ name: "Silver", hex: "#c9ced6", family: "Silver", stock: [52, 31] },
			{ name: "Graphite", hex: "#3a3e45", family: "Grey", stock: [24, 0] },
		],
		option: {
			label: "Capacity",
			values: [
				{ label: "10,000 mAh", delta: 0 },
				{ label: "20,000 mAh", delta: 200_000 },
			],
		},
		highlights: [
			{ title: "65 W USB-C", body: "Charges a 14-inch laptop to 50% in about 45 minutes." },
			{ title: "Three devices at once", body: "Two USB-C and one USB-A port share 65 W." },
			{ title: "Cabin-bag legal", body: "74 Wh on the 20,000 mAh model, below the 100 Wh airline limit." },
		],
		keySpecs: [
			{ name: "Output", value: "65 W USB-C PD" },
			{ name: "Capacity", value: "10,000 or 20,000 mAh" },
			{ name: "Ports", value: "2 USB-C, 1 USB-A" },
		],
		specs: [
			{
				group: "Power",
				items: [
					["Capacity", "10,000 mAh (37 Wh) or 20,000 mAh (74 Wh)"],
					["Output", "65 W USB-C PD"],
					["Input", "45 W USB-C"],
					["Recharge time", "1.5 h or 2.5 h"],
				],
			},
			{
				group: "Ports",
				items: [
					["USB-C", "2, both in and out"],
					["USB-A", "1, 18 W"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "205 g or 360 g"],
					["Display", "Charge level in percent"],
				],
			},
		],
		inBox: ["Volt Power Bank", "USB-C to USB-C cable, 60 cm, 100 W", "Travel pouch"],
	},
	{
		slug: "nyala-gan-65",
		name: "GaN Charger 65 W",
		brand: "Nyala",
		category: "accessories",
		kind: "Wall charger",
		tagline: "One plug for laptop, phone and watch",
		description:
			"A gallium nitride charger the size of a matchbox that replaces three bricks. The top USB-C port gives your laptop 65 W on its own, and the charger splits power intelligently when you add a phone and earbuds. Folding Type C pins slip into a pocket.",
		sku: "NY-GAN-25",
		price: 459_000,
		rating: 4.7,
		reviewCount: 1342,
		ratingSplit: [1012, 245, 52, 20, 13],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["USB-C"],
		launched: "2025-05-05",
		warrantyMonths: 24,
		photos: [
			{ src: "gan", alt: "Two black GaN Charger 65 W units with USB-C ports on a bright blue background", position: "50% 50%" },
			{ src: "gan", alt: "Close-up of the GaN Charger ports", position: "40% 45%", zoom: true },
		],
		colours: [
			{ name: "Black", hex: "#141518", family: "Black", stock: [96] },
			{ name: "White", hex: "#f1f2f3", family: "White", stock: [40] },
		],
		highlights: [
			{ title: "65 W from one port", body: "Charges most 13 and 14-inch laptops at full speed." },
			{ title: "Folding pins", body: "Type C pins fold flat for the bag." },
			{ title: "Runs cool", body: "GaN keeps the shell under 45 degree C at full load." },
		],
		keySpecs: [
			{ name: "Output", value: "65 W max" },
			{ name: "Ports", value: "2 USB-C, 1 USB-A" },
			{ name: "Size", value: "4.8 x 3.1 x 3.0 cm" },
		],
		specs: [
			{
				group: "Power",
				items: [
					["Output", "65 W max"],
					["Protocols", "USB PD 3.0, PPS"],
					["Input", "100 to 240 V"],
				],
			},
			{
				group: "Ports",
				items: [
					["USB-C", "2"],
					["USB-A", "1"],
				],
			},
			{
				group: "Build",
				items: [
					["Size", "4.8 x 3.1 x 3.0 cm"],
					["Weight", "112 g"],
					["Plug", "Folding Type C"],
				],
			},
		],
		inBox: ["GaN Charger 65 W", "Quick start guide"],
	},
	{
		slug: "nyala-braid-cable",
		name: "Braid USB-C Cable 100 W",
		brand: "Nyala",
		category: "accessories",
		kind: "Charging cable",
		tagline: "Bend-tested 30,000 times",
		description:
			"A double-braided USB-C to USB-C cable rated for 100 W charging and 480 Mbps data, with aluminium heads and a strain relief bend-tested 30,000 times. A Velcro tie keeps it tidy in the bag.",
		sku: "NY-BRD-25",
		price: 129_000,
		rating: 4.6,
		reviewCount: 2107,
		ratingSplit: [1498, 431, 104, 45, 29],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["USB-C"],
		launched: "2025-02-11",
		warrantyMonths: 24,
		photos: [
			{ src: "cable", alt: "Grey Braid USB-C cable coiled beside a phone on a beige surface", position: "50% 45%" },
			{ src: "cable", alt: "Close-up of the braided jacket and aluminium head", position: "60% 25%", zoom: true },
		],
		colours: [
			{ name: "Grey", hex: "#8c9199", family: "Grey", stock: [210, 120] },
			{ name: "Black", hex: "#141518", family: "Black", stock: [180, 95] },
		],
		option: {
			label: "Length",
			values: [
				{ label: "1 m", delta: 0 },
				{ label: "2 m", delta: 30_000 },
			],
		},
		highlights: [
			{ title: "100 W rated", body: "E-marker chip for full-speed laptop charging." },
			{ title: "30,000 bends", body: "Tested at the strain relief, where cables usually fail." },
		],
		keySpecs: [
			{ name: "Power", value: "100 W" },
			{ name: "Data", value: "480 Mbps" },
			{ name: "Length", value: "1 m or 2 m" },
		],
		specs: [
			{
				group: "Power",
				items: [
					["Power", "100 W, e-marker"],
					["Data", "480 Mbps"],
				],
			},
			{
				group: "Build",
				items: [
					["Length", "1 m or 2 m"],
					["Jacket", "Double-braided nylon"],
					["Bend test", "30,000 cycles"],
				],
			},
		],
		inBox: ["Braid USB-C Cable", "Velcro cable tie"],
	},
	{
		slug: "nyala-magdock-3in1",
		name: "MagDock 3-in-1 Stand",
		brand: "Nyala",
		category: "accessories",
		kind: "Wireless charging stand",
		tagline: "Phone, earbuds and watch from one cable",
		description:
			"MagDock charges a phone at 15 W on a magnetic tilting arm, earbuds on the base pad and a watch on the fold-out puck, all from one USB-C cable. A soft night light on the base is off by default.",
		sku: "NY-MGD-26",
		price: 899_000,
		rating: 4.5,
		reviewCount: 318,
		ratingSplit: [214, 65, 23, 9, 7],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["USB-C"],
		launched: "2026-08-19",
		warrantyMonths: 24,
		photos: [
			{ src: "magdock", alt: "Phone charging on the MagDock pad on a clean white surface", position: "50% 55%" },
			{ src: "magdock-2", alt: "Phone charging wirelessly on MagDock next to a laptop keyboard", position: "40% 50%" },
		],
		colours: [
			{ name: "White", hex: "#f1f2f3", family: "White", stock: [27] },
			{ name: "Graphite", hex: "#3a3e45", family: "Grey", stock: [14] },
		],
		highlights: [
			{ title: "Three devices, one cable", body: "15 W phone, 5 W earbuds and 2.5 W watch at once." },
			{ title: "Tilting magnetic arm", body: "Landscape for video calls, portrait for notifications." },
			{ title: "Charger included", body: "A 30 W GaN adapter in the box, not sold separately." },
		],
		keySpecs: [
			{ name: "Phone", value: "15 W magnetic" },
			{ name: "Earbuds and watch", value: "5 W and 2.5 W" },
			{ name: "Adapter", value: "30 W GaN included" },
		],
		specs: [
			{
				group: "Power",
				items: [
					["Phone", "15 W magnetic"],
					["Earbuds", "5 W Qi pad"],
					["Watch", "2.5 W puck, Nyala and Kilat watches"],
					["Adapter", "30 W GaN included"],
				],
			},
			{
				group: "Ports",
				items: [["USB-C", "1 input"]],
			},
			{
				group: "Build",
				items: [
					["Size", "16.0 x 9.0 x 14.5 cm"],
					["Weight", "330 g"],
					["Finish", "Aluminium and soft-touch silicone"],
				],
			},
		],
		inBox: ["MagDock 3-in-1 Stand", "30 W GaN adapter", "USB-C cable, 1.5 m"],
	},
	{
		slug: "kilat-keys75",
		name: "Kilat Keys75",
		brand: "Kilat Labs",
		category: "accessories",
		kind: "Mechanical keyboard",
		tagline: "Gasket-mounted, hot-swap, tri-mode",
		description:
			"Keys75 is a 75% mechanical keyboard with a gasket mount, hot-swap sockets and pre-lubed switches, so it sounds soft and deep out of the box. Connect over 2.4 GHz, Bluetooth to three devices or a USB-C cable, and expect up to 200 hours with the backlight off.",
		sku: "KL-K75-26",
		price: 1_399_000,
		rating: 4.8,
		reviewCount: 462,
		ratingSplit: [384, 58, 12, 5, 3],
		batteryHours: 200,
		batteryLabel: "200 h, backlight off",
		connectivity: ["2.4 GHz dongle", "Bluetooth", "USB-C"],
		launched: "2026-03-28",
		warrantyMonths: 12,
		photos: [
			{ src: "keys75", alt: "Kilat Keys75 with black and white keycaps on a dark desk", position: "50% 55%" },
			{ src: "keys75-2", alt: "Kilat Keys75 with warm backlight in a dim room", position: "50% 55%" },
			{ src: "life-desk", alt: "Kilat Keys75 and a Glide mouse on a dark desk setup", position: "50% 40%" },
		],
		colours: [
			{ name: "Ink", hex: "#16171a", family: "Black", stock: [15, 9] },
			{ name: "Chalk", hex: "#e6e3dc", family: "White", stock: [6, 2] },
		],
		option: {
			label: "Switch",
			values: [
				{ label: "Linear", delta: 0 },
				{ label: "Tactile", delta: 0 },
			],
		},
		highlights: [
			{ title: "Gasket mount", body: "Poron foam and silicone gaskets soften every keystroke." },
			{ title: "Hot-swap", body: "Pull and replace any 3 or 5-pin switch without soldering." },
			{ title: "Tri-mode", body: "2.4 GHz for gaming, Bluetooth for three devices, USB-C wired." },
		],
		keySpecs: [
			{ name: "Layout", value: "75%, 82 keys" },
			{ name: "Battery life", value: "200 h, backlight off" },
			{ name: "Connection", value: "2.4 GHz, Bluetooth 5.1, USB-C" },
		],
		specs: [
			{
				group: "Typing",
				items: [
					["Layout", "75%, 82 keys, ANSI"],
					["Switches", "Pre-lubed linear or tactile, hot-swap"],
					["Mount", "Gasket"],
					["Keycaps", "Double-shot PBT"],
				],
			},
			{
				group: "Battery",
				items: [
					["Battery", "4000 mAh"],
					["Battery life", "200 h, backlight off"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wireless", "2.4 GHz dongle and Bluetooth 5.1 to 3 devices"],
					["Wired", "USB-C"],
					["Compatibility", "Windows, macOS, Android, iPadOS"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "1.1 kg"],
					["Case", "Aluminium top, polycarbonate bottom"],
				],
			},
		],
		inBox: ["Kilat Keys75", "2.4 GHz USB-C dongle", "USB-C to USB-A coiled cable", "Keycap and switch puller", "Mac keycaps"],
	},
	{
		slug: "kilat-glide-mouse",
		name: "Kilat Glide",
		brand: "Kilat Labs",
		category: "accessories",
		kind: "Wireless mouse",
		tagline: "Silent clicks and 70 days a charge",
		description:
			"Glide is a sculpted wireless mouse with near-silent clicks, a free-spinning scroll wheel for long spreadsheets and a 4000 DPI sensor that tracks on glass. A one-minute charge gives a full day of work, and the battery lasts 70 days.",
		sku: "KL-GLD-25",
		price: 399_000,
		rating: 4.5,
		reviewCount: 577,
		ratingSplit: [384, 131, 38, 14, 10],
		batteryHours: 1_680,
		batteryLabel: "70 days a charge",
		connectivity: ["Bluetooth", "2.4 GHz dongle", "USB-C"],
		launched: "2025-10-28",
		warrantyMonths: 12,
		photos: [
			{ src: "mouse", alt: "Black Kilat Glide mouse on a dark surface in close-up", position: "50% 50%" },
			{ src: "life-desk", alt: "Kilat Glide beside a mechanical keyboard on a dark desk", position: "50% 75%" },
		],
		colours: [
			{ name: "Black", hex: "#141518", family: "Black", stock: [64] },
			{ name: "Pale Grey", hex: "#c7cacf", family: "Grey", stock: [29] },
		],
		highlights: [
			{ title: "Silent clicks", body: "90% quieter than a standard switch, so calls stay clean." },
			{ title: "Tracks on glass", body: "A 4000 DPI sensor works on glass desks and cafe tables." },
			{ title: "70-day battery", body: "One minute of USB-C gives a full workday." },
		],
		keySpecs: [
			{ name: "Sensor", value: "4000 DPI, tracks on glass" },
			{ name: "Battery life", value: "70 days a charge" },
			{ name: "Connection", value: "Bluetooth and 2.4 GHz" },
		],
		specs: [
			{
				group: "Tracking",
				items: [
					["Sensor", "4000 DPI, tracks on glass"],
					["Buttons", "6, silent main clicks"],
					["Scroll", "Free-spin and ratchet"],
				],
			},
			{
				group: "Battery",
				items: [
					["Battery life", "70 days a charge"],
					["Quick charge", "1 min for 1 day"],
				],
			},
			{
				group: "Connectivity",
				items: [
					["Wireless", "Bluetooth 5.1 and 2.4 GHz dongle"],
					["Wired", "USB-C charging"],
				],
			},
			{
				group: "Build",
				items: [
					["Weight", "98 g"],
					["Hand", "Right-handed"],
				],
			},
		],
		inBox: ["Kilat Glide", "2.4 GHz USB-A receiver", "USB-C cable"],
	},
	{
		slug: "nyala-hub-7in1",
		name: "Hub 7-in-1 USB-C",
		brand: "Nyala",
		category: "accessories",
		kind: "USB-C hub",
		tagline: "4K60 HDMI and 100 W pass-through",
		description:
			"The Hub 7-in-1 adds the ports your thin laptop left out: 4K60 HDMI, two 10 Gbps USB-A, a USB-C data port, SD and microSD readers and 100 W pass-through charging. The braided lead is 20 cm, long enough to sit beside a laptop stand.",
		sku: "NY-HB7-25",
		price: 549_000,
		rating: 4.4,
		reviewCount: 403,
		ratingSplit: [262, 89, 32, 12, 8],
		batteryHours: null,
		batteryLabel: null,
		connectivity: ["USB-C"],
		launched: "2025-12-01",
		warrantyMonths: 24,
		photos: [
			{ src: "usb-hub", alt: "Space Grey Hub 7-in-1 with its braided cable on white marble", position: "50% 30%" },
			{ src: "usb-hub", alt: "Close-up of the Hub 7-in-1 aluminium edge", position: "35% 20%", zoom: true },
		],
		colours: [{ name: "Space Grey", hex: "#5b6068", family: "Grey", stock: [47] }],
		highlights: [
			{ title: "4K at 60 Hz", body: "Smooth external display over HDMI 2.0." },
			{ title: "100 W pass-through", body: "Charge the laptop through the hub at up to 85 W net." },
			{ title: "Fast card readers", body: "UHS-I SD and microSD for camera and drone footage." },
		],
		keySpecs: [
			{ name: "HDMI", value: "4K at 60 Hz" },
			{ name: "Pass-through", value: "100 W PD" },
			{ name: "Ports", value: "7 in total" },
		],
		specs: [
			{
				group: "Ports",
				items: [
					["HDMI", "1, 4K at 60 Hz"],
					["USB-A", "2, 10 Gbps"],
					["USB-C", "1 data 10 Gbps, 1 PD in"],
					["Card readers", "SD and microSD, UHS-I"],
				],
			},
			{
				group: "Power",
				items: [["Pass-through", "100 W PD in, up to 85 W to laptop"]],
			},
			{
				group: "Build",
				items: [
					["Cable", "Braided, 20 cm"],
					["Weight", "92 g"],
					["Finish", "Anodised aluminium"],
				],
			},
		],
		inBox: ["Hub 7-in-1 USB-C", "Felt sleeve"],
	},
];

/* ---------- helpers ---------- */

export function getProduct(slug: string): Product {
	const product = PRODUCTS.find((entry) => entry.slug === slug);
	if (!product) throw new Error(`Unknown product ${slug}`);
	return product;
}

export function getCategory(key: CategoryKey): Category {
	const category = CATEGORIES.find((entry) => entry.key === key);
	if (!category) throw new Error(`Unknown category ${key}`);
	return category;
}

export function productPath(product: Pick<Product, "slug">): string {
	return `/products/${product.slug}/`;
}

export function productsIn(category: CategoryKey): Product[] {
	return PRODUCTS.filter((product) => product.category === category);
}

export function totalStock(product: Product): number {
	return product.colours.reduce((sum, colour) => sum + colour.stock.reduce((a, b) => a + b, 0), 0);
}

export function batteryBucket(hours: number | null): string | null {
	if (hours === null) return null;
	if (hours <= 24) return "Up to 24 hours";
	if (hours <= 72) return "1 to 3 days";
	if (hours <= 336) return "3 to 14 days";
	return "Over 14 days";
}

export const BATTERY_BUCKETS = ["Up to 24 hours", "1 to 3 days", "3 to 14 days", "Over 14 days"];

export const PRICE_BUCKETS = [
	{ id: "u500", label: "Under Rp 500.000", min: 0, max: 499_999 },
	{ id: "500-1000", label: "Rp 500.000 to 1 juta", min: 500_000, max: 999_999 },
	{ id: "1000-2000", label: "Rp 1 juta to 2 juta", min: 1_000_000, max: 1_999_999 },
	{ id: "2000", label: "Rp 2 juta and up", min: 2_000_000, max: Number.POSITIVE_INFINITY },
];

export const COLOUR_FAMILIES: { name: ColourFamily; hex: string }[] = [
	{ name: "Black", hex: "#16171a" },
	{ name: "White", hex: "#eef0f2" },
	{ name: "Grey", hex: "#7c828b" },
	{ name: "Silver", hex: "#c9ced6" },
	{ name: "Green", hex: "#c6ff3d" },
	{ name: "Blue", hex: "#2a6fd6" },
	{ name: "Beige", hex: "#cbbfa8" },
];
