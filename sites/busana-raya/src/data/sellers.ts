/** The eight independent seller shops on Busana Raya. Every shop, person and figure is fictional. */
export interface Seller {
	slug: string;
	name: string;
	city: string;
	region: string;
	since: number;
	owner: string;
	tagline: string;
	about: string;
	story: string;
	specialties: string[];
	rating: number;
	ratingCount: number;
	followers: number;
	responseTime: string;
	packing: string;
	photo: string;
	photoPosition?: string;
	/** Tint used for the shop's tile and banner. */
	tone: "emerald" | "saffron" | "plum" | "rose" | "sky" | "sage" | "sand" | "lilac";
	badge: "Raya Pilihan" | "Grosir Andalan" | "Star Seller";
}

export const SELLERS: Seller[] = [
	{
		slug: "griya-hijab-masaran",
		name: "Griya Hijab Masaran",
		city: "Sragen",
		region: "Jawa Tengah",
		since: 2014,
		owner: "Ibu Darsini Wulandari",
		tagline: "Segi empat voal and paris by the dozen, cut and hemmed in Masaran",
		about:
			"A family workshop of fourteen tailors in Masaran that cuts and hems voal and paris squares every morning. Most of its orders go to resellers who buy by the kodi.",
		story:
			"Ibu Darsini started with two sewing machines and a stall at Pasar Bunder Sragen. Today the workshop sends out around 3.000 squares a week, still hemmed by hand-fed machines so the edges lie flat after washing.",
		specialties: ["Segi empat voal", "Segi empat paris", "Bella square", "Kodi packs for resellers"],
		rating: 4.9,
		ratingCount: 18240,
		followers: 96400,
		responseTime: "Replies within 15 minutes",
		packing: "Packed the same working day",
		photo: "grosir-stack",
		tone: "emerald",
		badge: "Grosir Andalan",
	},
	{
		slug: "kerudung-sae",
		name: "Kerudung Sae",
		city: "Sragen",
		region: "Jawa Tengah",
		since: 2017,
		owner: "Mbak Ratna Kusumastuti",
		tagline: "Pashmina in ceruty, plisket, kaos and printed voal",
		about:
			"A pashmina specialist in Sambungmacan with its own pleating press. Known for ceruty babydoll that does not slip and for plisket that keeps its pleats after twenty washes.",
		story:
			"Ratna sold her first pashmina from a WhatsApp group of forty friends. The shop now dyes small batches of seasonal colours every month and keeps the classics, from mocca to navy, in stock all year.",
		specialties: ["Pashmina ceruty babydoll", "Pashmina plisket", "Pashmina kaos rayon", "Printed pashmina"],
		rating: 4.9,
		ratingCount: 12610,
		followers: 71200,
		responseTime: "Replies within 30 minutes",
		packing: "Packed the same working day",
		photo: "scarves-ladder",
		photoPosition: "50% 40%",
		tone: "plum",
		badge: "Star Seller",
	},
	{
		slug: "butik-lontar",
		name: "Butik Lontar",
		city: "Surakarta",
		region: "Jawa Tengah",
		since: 2012,
		owner: "Ibu Hartini Sasongko",
		tagline: "Gamis, rok and tunik from a Laweyan family boutique",
		about:
			"A boutique in Laweyan, Solo, that designs gamis and skirts for everyday wear and for Lebaran, sewn by partner tailors around Sukoharjo. Every gamis is busui friendly or says clearly when it is not.",
		story:
			"Butik Lontar began as a corner of a batik shop on Jalan Dr. Rajiman. The founder's daughters now run the design side and still try every pattern on themselves before it goes to the tailors.",
		specialties: ["Gamis brukat and ceruty", "Busui friendly gamis", "Rok plisket and span", "Tunik linen"],
		rating: 4.8,
		ratingCount: 9420,
		followers: 58300,
		responseTime: "Replies within 1 hour",
		packing: "Packed within 1 working day",
		photo: "boutique-rail",
		photoPosition: "50% 30%",
		tone: "saffron",
		badge: "Raya Pilihan",
	},
	{
		slug: "parahyangan-outfit",
		name: "Parahyangan Outfit",
		city: "Bandung",
		region: "Jawa Barat",
		since: 2018,
		owner: "Teh Nisa Rahmawati",
		tagline: "Ready-to-wear outfit muslimah sets from Bandung",
		about:
			"A Bandung label that sells matched outfits: shirt and skirt, outer and inner, cardigan and kulot. Each set is styled so it works with a plain pashmina, and every piece can also be worn alone.",
		story:
			"Nisa styled her friends for campus events before she started selling the outfits she put together. The shop opened a reseller programme in 2020 and now ships to more than 600 resellers across Java.",
		specialties: ["Outfit sets", "Kemeja and rok", "Outer and inner", "Kulot sets"],
		rating: 4.8,
		ratingCount: 7350,
		followers: 44800,
		responseTime: "Replies within 1 hour",
		packing: "Packed within 1 working day",
		photo: "colour-group",
		photoPosition: "50% 35%",
		tone: "sky",
		badge: "Star Seller",
	},
	{
		slug: "nayla-instan",
		name: "Nayla Instan",
		city: "Yogyakarta",
		region: "DI Yogyakarta",
		since: 2019,
		owner: "Mbak Nayla Puspitasari",
		tagline: "Bergo, khimar and instant hijab you can wear in ten seconds",
		about:
			"An instant hijab shop in Sleman making bergo with a padded pet, serut styles and long khimar for daily wear, school runs and prayer. All jersey and diamond fabrics are tested for sweat and shine.",
		story:
			"Nayla designed her first bergo for her mother, who wanted a hijab she could put on without pins. The padded pet that keeps its shape is still cut by hand in the shop.",
		specialties: ["Bergo with pet", "Hijab serut", "Khimar instan", "Jersey and diamond fabrics"],
		rating: 4.9,
		ratingCount: 10980,
		followers: 63500,
		responseTime: "Replies within 20 minutes",
		packing: "Packed the same working day",
		photo: "serut-instan",
		photoPosition: "50% 25%",
		tone: "rose",
		badge: "Raya Pilihan",
	},
	{
		slug: "mukena-sekar-melati",
		name: "Mukena Sekar Melati",
		city: "Tasikmalaya",
		region: "Jawa Barat",
		since: 2010,
		owner: "Ibu Euis Komalasari",
		tagline: "Mukena with lace and embroidery from Tasikmalaya",
		about:
			"An embroidery house in Kawalu, Tasikmalaya, making mukena in katun jepang, rayon and silk-feel fabrics. Lace edges are finished by the same embroiderers who supply wedding kebaya makers.",
		story:
			"Ibu Euis learned computer embroidery in 2008 and set up four machines in her front room two years later. The house now has twenty machines and finishes every lace edge by hand.",
		specialties: ["Mukena renda", "Mukena katun jepang", "Mukena travel", "Matching prayer mats"],
		rating: 4.9,
		ratingCount: 8120,
		followers: 52600,
		responseTime: "Replies within 1 hour",
		packing: "Packed within 1 working day",
		photo: "mukena-renda-detail",
		tone: "lilac",
		badge: "Raya Pilihan",
	},
	{
		slug: "koko-kauman",
		name: "Koko Kauman",
		city: "Pekalongan",
		region: "Jawa Tengah",
		since: 2015,
		owner: "Pak Hasan Basri",
		tagline: "Koko and kurta for Friday prayer and family gatherings",
		about:
			"A menswear workshop near Kampung Kauman, Pekalongan, making koko shirts in toyobo, katun and linen blends. Sizes run from S to XXL, with matching boys' sizes from the sister shop.",
		story:
			"Pak Hasan was a cutter for a batik exporter for twelve years before opening his own workshop. His koko are cut a little longer in the body so they sit well over a sarung.",
		specialties: ["Koko lengan panjang", "Kurta", "Embroidered koko", "Father and son sets"],
		rating: 4.8,
		ratingCount: 5230,
		followers: 31700,
		responseTime: "Replies within 2 hours",
		packing: "Packed within 1 working day",
		photo: "tailor-shop",
		tone: "sage",
		badge: "Star Seller",
	},
	{
		slug: "si-kecil-shalih",
		name: "Si Kecil Shalih",
		city: "Klaten",
		region: "Jawa Tengah",
		since: 2020,
		owner: "Mbak Fitri Handayani",
		tagline: "Soft hijab and koko for children aged 2 to 10",
		about:
			"A children's modest-wear shop in Klaten. Fabrics are chosen for sensitive skin, elastic is covered, and every instant hijab for girls has a soft pet that will not press on the forehead.",
		story:
			"Fitri started sewing for her own twins because she could not find a kids' hijab that stayed comfortable through a school day. Parents now order matching sets for Lebaran from September.",
		specialties: ["Hijab instan anak", "Koko anak", "Gamis anak", "Family sets"],
		rating: 4.9,
		ratingCount: 3980,
		followers: 24100,
		responseTime: "Replies within 1 hour",
		packing: "Packed within 1 working day",
		photo: "ayah-anak",
		tone: "sand",
		badge: "Raya Pilihan",
	},
];

export function sellerBySlug(slug: string): Seller {
	const seller = SELLERS.find((entry) => entry.slug === slug);
	if (!seller) throw new Error(`Unknown seller ${slug}`);
	return seller;
}
