/** Run club sessions, events, kitted teams and the brand story. Every person, team and event is fictional. */

export interface WeeklyRun {
	day: string;
	time: string;
	place: string;
	city: string;
	distance: string;
	pace: string;
	note: string;
}

export const WEEKLY_RUNS: WeeklyRun[] = [
	{ day: "Wednesday", time: "05.30 WIB", place: "Dadaha Sports Complex, main gate", city: "Tasikmalaya", distance: "5 km", pace: "6.30 to 7.30 min/km", note: "Easy loop around the stadium, walkers welcome" },
	{ day: "Saturday", time: "05.30 WIB", place: "Taman Kota Tasikmalaya, Jalan Otto Iskandardinata", city: "Tasikmalaya", distance: "8 km", pace: "5.30 to 6.30 min/km", note: "Tempo group and easy group, coffee afterwards" },
	{ day: "Sunday", time: "05.00 WIB", place: "Situ Gede lake, north car park", city: "Tasikmalaya", distance: "10 to 16 km", pace: "All paces", note: "Long run round the lake, water station every 4 km" },
	{ day: "Sunday", time: "06.00 WIB", place: "Gelora Bung Karno, Gate 10", city: "Jakarta", distance: "7 km", pace: "6.00 to 7.00 min/km", note: "Run by our Jakarta stock room crew" },
];

export interface ClubEvent {
	id: string;
	name: string;
	kind: string;
	start: string;
	end: string;
	place: string;
	address: string;
	city: string;
	summary: string;
	capacity: number;
	going: number;
	free: boolean;
	price?: number;
}

export const EVENTS: ClubEvent[] = [
	{
		id: "akhir-tahun-10k-2026",
		name: "GERAK Akhir Tahun 10K",
		kind: "Community run",
		start: "2026-12-27T05:30:00+07:00",
		end: "2026-12-27T08:30:00+07:00",
		place: "Dadaha Sports Complex",
		address: "Jalan Dadaha, Nagarawangi, Cihideung",
		city: "Tasikmalaya",
		summary: "Our year-end 10K through the city and back to Dadaha, with a 5K option, pacers every 30 minutes and breakfast at the finish.",
		capacity: 400,
		going: 286,
		free: false,
		price: 75_000,
	},
	{
		id: "run-clinic-januari-2027",
		name: "First 5K Run Clinic",
		kind: "Workshop",
		start: "2027-01-09T06:00:00+07:00",
		end: "2027-01-09T08:00:00+07:00",
		place: "Taman Kota Tasikmalaya",
		address: "Jalan Otto Iskandardinata",
		city: "Tasikmalaya",
		summary: "Two hours for complete beginners: warm-up drills, easy pacing, how to choose shoes, and a gentle first 3 km together.",
		capacity: 40,
		going: 23,
		free: true,
	},
	{
		id: "futsal-cup-gerak-2027",
		name: "Piala GERAK Futsal Cup",
		kind: "Tournament",
		start: "2027-01-23T08:00:00+07:00",
		end: "2027-01-24T17:00:00+07:00",
		place: "GOR Sukapura",
		address: "Jalan Sukapura, Kahuripan, Tawang",
		city: "Tasikmalaya",
		summary: "Sixteen community futsal teams over two days. Every registered team gets a set of numbered GERAK training bibs.",
		capacity: 16,
		going: 11,
		free: false,
		price: 350_000,
	},
	{
		id: "jakarta-night-run-2027",
		name: "Jakarta Night Run with GERAK",
		kind: "Community run",
		start: "2027-02-06T19:30:00+07:00",
		end: "2027-02-06T21:30:00+07:00",
		place: "Gelora Bung Karno, Gate 10",
		address: "Jalan Pintu Satu Senayan",
		city: "Jakarta",
		summary: "A 6 km night loop around Senayan led by our Jakarta crew, with reflective bibs and a cold drink at the end.",
		capacity: 150,
		going: 64,
		free: true,
	},
];

export interface KittedTeam {
	name: string;
	city: string;
	kit: string;
	pieces: number;
}

export const TEAMS: KittedTeam[] = [
	{ name: "Sukapura Futsal Club", city: "Tasikmalaya", kit: "Tim jerseys with names and numbers, bibs", pieces: 48 },
	{ name: "Lari Pagi Ciamis", city: "Ciamis", kit: "Sublimated run club jerseys and singlets", pieces: 120 },
	{ name: "SMA Negeri Tawang PE Department", city: "Tasikmalaya", kit: "Harian training pants and Polos tees", pieces: 360 },
	{ name: "Garut Volley Putri", city: "Garut", kit: "Jerseys and Laju shorts", pieces: 30 },
	{ name: "Dago Office Running Squad", city: "Bandung", kit: "Kabut windbreakers with logo print", pieces: 64 },
	{ name: "Bekasi Ballers", city: "Bekasi", kit: "Stadion track jackets and pants", pieces: 36 },
];

export interface WallPhoto {
	src: string;
	alt: string;
	caption: string;
	position?: string;
}

/** The community photo wall, three columns on a laptop, two on a phone. */
export const WALL: WallPhoto[] = [
	{ src: "co-runclub", alt: "GERAK Run Club members in matching green tees running together down a city road", caption: "Saturday tempo group, Taman Kota", position: "50% 40%" },
	{ src: "je-team", alt: "A player in a yellow team jersey printed with number 14 looking across a grass pitch", caption: "Sukapura FC home kit" },
	{ src: "co-jog", alt: "A group of runners, some in hijab, jogging along a tree-lined street at dawn", caption: "Sunday long run, Situ Gede" },
	{ src: "je-futsal", alt: "A futsal player in a yellow training bib striking the ball in an indoor hall", caption: "Piala GERAK, quarter-final" },
	{ src: "co-marathon", alt: "A smiling runner in hijab and a race bib flashing a peace sign among other runners", caption: "Akhir Tahun 10K, kilometre 7" },
	{ src: "je-singlet", alt: "A runner in a black singlet and race bib on a road through trees", caption: "Pace singlet, race day" },
	{ src: "co-team", alt: "A community football team in yellow and black jerseys lined up on a pitch under palm trees", caption: "Lari Pagi Ciamis, team photo", position: "50% 70%" },
	{ src: "sh-track", alt: "A runner in black shorts and tee on a red running track", caption: "Track Tuesday intervals" },
	{ src: "je-run", alt: "A runner in a teal jersey on a road between tall pine trees", caption: "Lari jersey on the pine road" },
];

export const STORY = {
	intro:
		"GERAK started in 2017 on a rented sewing table in Tawang, Tasikmalaya, making one product: celana training that cost less than a lunch for two and lasted longer than anything at the market.",
	paragraphs: [
		"Tasikmalaya has sewn clothes for the rest of Indonesia for generations. Our founders, Asep Kurniawan and Rina Maharani, grew up between konveksi workshops, and saw the same thing every season: the best training pants in the country were made here and sold under other names. So they sewed their own label into the waistband.",
		"The first year we sold 2,000 pairs through marketplace stores and to resellers who came to the workshop with a motorbike and a big bag. Today GERAK makes training pants, joggers, running shorts, track jackets, windbreakers, graphic tees and jerseys, cut, sewn and printed by 42 people under one roof on Jalan Sutisna Senjaya.",
		"We still sell mostly the way we started: straight to people who train, and through about 600 resellers across Indonesia who order mixed packs of 12 or more. The team order form on this site is the same one our crew fills in when a futsal club walks in with a list of names and numbers.",
	],
	numbers: [
		{ value: "42", label: "people in our Tasikmalaya workshop and print room" },
		{ value: "600+", label: "active resellers across 28 provinces" },
		{ value: "1.3 M", label: "pairs of training pants sewn since 2017" },
		{ value: "24 h", label: "from paid order to courier pickup" },
	],
	process: [
		{ title: "Knit and cut", text: "We buy babyterry, fleece, lotto and benzema knit from mills in Bandung and Majalaya, rest it for a day so it relaxes, and cut up to 60 layers at a time from our own patterns." },
		{ title: "Sew and check", text: "Four sewing lines run overlock, flatlock and coverstitch machines. Every waistband is stretched by hand and every zip is opened and closed before a piece is folded." },
		{ title: "Print and pack", text: "Graphic tees and team names are screen printed and pressed in our print room. Orders are packed in recyclable polybags and handed to the couriers at 16.00 every working day." },
	],
	principles: [
		{ title: "Priced for people who train", text: "Most of our pants cost less than Rp 160.000. We keep it there by making everything ourselves and selling directly." },
		{ title: "Sizes up to XXXL", text: "Every piece we sell comes in six sizes, because teams are not all the same shape." },
		{ title: "Wholesale without the hassle", text: "From 12 pieces, mixed sizes, with one form and one invoice. No minimum per style." },
		{ title: "Fixed if it fails", text: "Seams that open or zips that break in the first year are repaired or replaced free." },
	],
};
