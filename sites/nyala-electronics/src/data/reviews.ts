export interface Review {
	id: string;
	author: string;
	city: string;
	rating: 1 | 2 | 3 | 4 | 5;
	title: string;
	body: string;
	date: string;
	/** Must be an exact colour name from the product, plus " / " and the exact option value label when the product has an `option`, e.g. "Midnight / 32 GB" or "Obsidian" */
	variant: string;
	verified: boolean;
	helpful: number;
}

export interface Question {
	id: string;
	author: string;
	city: string;
	date: string;
	question: string;
	answer: string;
	answeredBy: "Nyala Care" | "Ombak Acoustics" | "Kilat Labs";
	answerDate: string;
	helpful: number;
}

export const REVIEWS: Record<string, Review[]> = {
	"nyala-pulse-buds-pro": [
		{ id: "nyala-pulse-buds-pro-r1", author: "Dimas R.", city: "Jakarta Selatan", rating: 5, title: "The KRL finally goes quiet", body: "I ride the KRL from Bogor every morning and the adaptive ANC kills the train rumble almost completely. Multipoint between my laptop and Android phone just works.", date: "2026-11-15", variant: "Obsidian", verified: true, helpful: 98 },
		{ id: "nyala-pulse-buds-pro-r2", author: "Ayu P.", city: "Bandung", rating: 5, title: "Lime Edition looks even better in person", body: "The colour is loud in the best way and the fit is secure for my evening runs. Battery easily gets me through a full work day.", date: "2026-11-18", variant: "Lime Edition", verified: true, helpful: 41 },
		{ id: "nyala-pulse-buds-pro-r3", author: "Kevin T.", city: "Surabaya", rating: 4, title: "Great sound, case is a fingerprint magnet", body: "Noise cancelling is excellent for the price and the 8 hours per charge is real. The glossy Obsidian case picks up every smudge though.", date: "2026-11-21", variant: "Obsidian", verified: true, helpful: 33 },
		{ id: "nyala-pulse-buds-pro-r4", author: "Siti N.", city: "Medan", rating: 5, title: "Survived a sweaty commute in the rain", body: "Got caught in a downpour on an ojek ride and they kept playing without a hiccup. IP55 is doing its job.", date: "2026-11-24", variant: "Frost", verified: true, helpful: 27 },
		{ id: "nyala-pulse-buds-pro-r5", author: "Rizky A.", city: "Bekasi", rating: 4, title: "Calls are clear, wind noise less so", body: "People say my voice sounds clean indoors. On a windy overpass they still hear some rustle.", date: "2026-11-27", variant: "Frost", verified: false, helpful: 12 },
		{ id: "nyala-pulse-buds-pro-r6", author: "Putri W.", city: "Denpasar", rating: 5, title: "Perfect for the flight home", body: "Used them on a full flight from Jakarta and barely heard the engines. Still had battery left in the case for the week.", date: "2026-11-30", variant: "Obsidian", verified: true, helpful: 19 },
		{ id: "nyala-pulse-buds-pro-r7", author: "Fajar H.", city: "Yogyakarta", rating: 3, title: "Fit is tricky for small ears", body: "Sound and ANC are great, but even with the smallest tips the right bud slowly works loose. I wish there was an extra-small tip in the box.", date: "2026-12-02", variant: "Obsidian", verified: true, helpful: 15 },
		{ id: "nyala-pulse-buds-pro-r8", author: "Lestari M.", city: "Makassar", rating: 2, title: "Left bud kept disconnecting at first", body: "For the first few days the left bud dropped out every hour. A firmware update fixed most of it, but I still get the odd stutter in crowded malls.", date: "2026-12-04", variant: "Frost", verified: true, helpful: 22 },
	],
	"nyala-pulse-buds-lite": [
		{ id: "nyala-pulse-buds-lite-r1", author: "Andi S.", city: "Makassar", rating: 5, title: "Best value earbuds I have owned", body: "For the price these sound far better than my old earbuds. The case really does fit in my jeans coin pocket.", date: "2025-10-02", variant: "Frost", verified: true, helpful: 87 },
		{ id: "nyala-pulse-buds-lite-r2", author: "Nadia F.", city: "Tangerang", rating: 4, title: "Good for mobile games", body: "Low-latency mode keeps the sound synced in shooters. Bass is a little thin for my taste.", date: "2026-01-14", variant: "Graphite", verified: true, helpful: 34 },
		{ id: "nyala-pulse-buds-lite-r3", author: "Bayu K.", city: "Semarang", rating: 5, title: "Clear calls while driving for Gojek", body: "I take customer calls all day on the bike and they hear me fine thanks to the noise reduction. Battery lasts my whole shift with the case.", date: "2026-04-09", variant: "Graphite", verified: true, helpful: 56 },
		{ id: "nyala-pulse-buds-lite-r4", author: "Intan L.", city: "Depok", rating: 3, title: "Fine, but no real noise cancelling", body: "Sound is decent, but on Transjakarta I still hear everything around me. You get what you pay for.", date: "2026-07-21", variant: "Frost", verified: false, helpful: 29 },
		{ id: "nyala-pulse-buds-lite-r5", author: "Yoga P.", city: "Malang", rating: 4, title: "Light and comfortable", body: "I forget I am wearing them while studying in my kos. The white case gets dirty quickly in a backpack.", date: "2026-10-18", variant: "Frost", verified: true, helpful: 11 },
		{ id: "nyala-pulse-buds-lite-r6", author: "Rina D.", city: "Palembang", rating: 2, title: "Case hinge feels flimsy", body: "After three months the lid started to wobble. Warranty swap was easy, but I expected better build quality.", date: "2026-11-22", variant: "Graphite", verified: true, helpful: 18 },
	],
	"nyala-aura-anc": [
		{ id: "nyala-aura-anc-r1", author: "Hendra G.", city: "Jakarta Pusat", rating: 5, title: "Office open plan, solved", body: "The 40 dB adaptive ANC makes my noisy office feel like a library. At 268 g I can wear them all day.", date: "2026-10-08", variant: "Graphite", verified: true, helpful: 72 },
		{ id: "nyala-aura-anc-r2", author: "Maya S.", city: "Bandung", rating: 5, title: "Sand colour is gorgeous", body: "Soft, warm colour that matches everything. The sound is rich without being boomy.", date: "2026-10-15", variant: "Sand", verified: true, helpful: 38 },
		{ id: "nyala-aura-anc-r3", author: "Arief B.", city: "Balikpapan", rating: 5, title: "Battery that does not quit", body: "I fly Balikpapan to Jakarta twice a month and only charge these every two weeks. 45 hours with ANC on is no joke.", date: "2026-10-22", variant: "Graphite", verified: true, helpful: 44 },
		{ id: "nyala-aura-anc-r4", author: "Dewi A.", city: "Surabaya", rating: 4, title: "Comfortable but warm", body: "Lovely sound and great ANC. In Surabaya heat the ear pads get sweaty after an hour outdoors.", date: "2026-10-30", variant: "Sand", verified: true, helpful: 21 },
		{ id: "nyala-aura-anc-r5", author: "Teguh W.", city: "Semarang", rating: 5, title: "Clean detail from the 40 mm drivers", body: "Vocals are clear and the bass is tight. I listen to jazz and acoustic sets and hear details I missed before.", date: "2026-11-06", variant: "Graphite", verified: false, helpful: 9 },
		{ id: "nyala-aura-anc-r6", author: "Fitri H.", city: "Jakarta Barat", rating: 4, title: "Great, but the case is bulky", body: "Headphones are excellent. The hard case takes up a lot of room in my work bag.", date: "2026-11-13", variant: "Sand", verified: true, helpful: 14 },
		{ id: "nyala-aura-anc-r7", author: "Galih N.", city: "Denpasar", rating: 3, title: "Clamp force is strong", body: "ANC and battery are top tier. With glasses on they press too hard after two hours, though they have loosened a little.", date: "2026-11-25", variant: "Graphite", verified: true, helpful: 17 },
		{ id: "nyala-aura-anc-r8", author: "Sari K.", city: "Bogor", rating: 5, title: "Rainy season study companion", body: "Thunder and rain on the roof disappear when I turn ANC on. My new favourite purchase this year.", date: "2026-12-03", variant: "Sand", verified: true, helpful: 6 },
	],
	"ombak-studio-h1": [
		{ id: "ombak-studio-h1-r1", author: "Reza M.", city: "Yogyakarta", rating: 5, title: "Honest studio sound", body: "Flat, detailed tuning that makes mixing at home much easier. The 38 ohm impedance runs fine from my laptop.", date: "2025-08-03", variant: "Matte Black", verified: true, helpful: 64 },
		{ id: "ombak-studio-h1-r2", author: "Clara J.", city: "Jakarta Selatan", rating: 5, title: "Sixty hours is real", body: "I charge them maybe twice a month. The 50 mm drivers sound big without muddy bass.", date: "2025-12-11", variant: "Matte Black", verified: true, helpful: 31 },
		{ id: "ombak-studio-h1-r3", author: "Bima S.", city: "Malang", rating: 4, title: "Excellent, a bit heavy", body: "Sound is the best I have owned. After three hours my neck notices the weight.", date: "2026-03-19", variant: "Matte Black", verified: true, helpful: 19 },
		{ id: "ombak-studio-h1-r4", author: "Wulan T.", city: "Bandung", rating: 3, title: "Not for bass lovers", body: "Very accurate, which is great for editing podcasts. For casual listening on the bus they feel a bit dry.", date: "2026-06-25", variant: "Matte Black", verified: false, helpful: 23 },
		{ id: "ombak-studio-h1-r5", author: "Ilham F.", city: "Medan", rating: 5, title: "Wired mode saves the day", body: "When the battery finally ran low during a session I just plugged in the cable. Zero latency for recording.", date: "2026-10-12", variant: "Matte Black", verified: true, helpful: 12 },
		{ id: "ombak-studio-h1-r6", author: "Tika R.", city: "Surabaya", rating: 4, title: "Pads could breathe better", body: "Lovely sound stage. The pleather pads get warm during long edits in my un-air-conditioned room.", date: "2026-11-28", variant: "Matte Black", verified: true, helpful: 5 },
	],
	"nyala-arena-headset": [
		{ id: "nyala-arena-headset-r1", author: "Kevin T.", city: "Tangerang", rating: 5, title: "No lag on 2.4 GHz", body: "Footsteps line up perfectly with the action thanks to the sub 20 ms dongle. I switch to Bluetooth for my phone without unplugging anything.", date: "2026-01-09", variant: "Black and Cyan", verified: true, helpful: 77 },
		{ id: "nyala-arena-headset-r2", author: "Aldi P.", city: "Pontianak", rating: 4, title: "Battery great with lights off", body: "With RGB off I get well over a work week. With the lights on it drops a lot, so I keep them off.", date: "2026-03-30", variant: "Black and Cyan", verified: true, helpful: 25 },
		{ id: "nyala-arena-headset-r3", author: "Rangga D.", city: "Bekasi", rating: 5, title: "Teammates say the mic is clear", body: "No more complaints about my keyboard noise on voice chat. Comfortable for long weekend sessions.", date: "2026-06-14", variant: "Black and Cyan", verified: true, helpful: 18 },
		{ id: "nyala-arena-headset-r4", author: "Yudi H.", city: "Makassar", rating: 3, title: "Ear cups get hot", body: "Performance is excellent, but after an hour in a room without AC the cups feel like a sauna. Fabric pads would help.", date: "2026-09-02", variant: "Black and Cyan", verified: true, helpful: 14 },
		{ id: "nyala-arena-headset-r5", author: "Eka S.", city: "Jakarta Timur", rating: 2, title: "Dongle stopped pairing", body: "After a Windows update the dongle stopped connecting. Nyala Care walked me through a re-pair, but I lost an evening to it.", date: "2026-10-27", variant: "Black and Cyan", verified: false, helpful: 20 },
		{ id: "nyala-arena-headset-r6", author: "Dian L.", city: "Semarang", rating: 4, title: "Solid for console too", body: "Works on my console through the dongle with no setup. The headband could use a bit more padding.", date: "2026-11-30", variant: "Black and Cyan", verified: true, helpful: 7 },
	],
	"ombak-tide-speaker": [
		{ id: "ombak-tide-speaker-r1", author: "Putu A.", city: "Denpasar", rating: 5, title: "Floated in the pool, kept playing", body: "Knocked it into the villa pool and it just bobbed on the surface playing music. IP67 and it floats, as promised.", date: "2026-04-20", variant: "Lagoon", verified: true, helpful: 91 },
		{ id: "ombak-tide-speaker-r2", author: "Joko W.", city: "Surabaya", rating: 5, title: "Loud for its size", body: "20 W fills our backyard easily for family gatherings. Battery lasts all evening at half volume.", date: "2026-06-07", variant: "Charcoal", verified: true, helpful: 37 },
		{ id: "ombak-tide-speaker-r3", author: "Mega P.", city: "Bandung", rating: 4, title: "Great sound, strap is short", body: "Clear and punchy sound at the campsite. The strap is too short to hang from a thick branch.", date: "2026-08-15", variant: "Lagoon", verified: true, helpful: 16 },
		{ id: "ombak-tide-speaker-r4", author: "Hadi K.", city: "Medan", rating: 3, title: "Bass fades outdoors", body: "Indoors it sounds full, but at the beach the bass gets lost. Still a tough little speaker.", date: "2026-10-04", variant: "Charcoal", verified: false, helpful: 11 },
		{ id: "ombak-tide-speaker-r5", author: "Nur A.", city: "Bogor", rating: 5, title: "Kitchen speaker in the rain", body: "Lives on our open-air kitchen counter through the rainy season with no problems.", date: "2026-11-09", variant: "Charcoal", verified: true, helpful: 8 },
		{ id: "ombak-tide-speaker-r6", author: "Rudi S.", city: "Jakarta Utara", rating: 1, title: "Arrived with a dented grille", body: "The box was crushed in delivery and the grille was dented. Return was accepted within the 14 days, but it was a disappointing first impression.", date: "2026-12-01", variant: "Lagoon", verified: true, helpful: 24 },
	],
	"ombak-reef-mini": [
		{ id: "ombak-reef-mini-r1", author: "Sinta R.", city: "Yogyakarta", rating: 5, title: "Shower speaker of my dreams", body: "IP65 means it lives in my bathroom without worry. The 5 W is plenty for a small room.", date: "2025-06-02", variant: "Lime", verified: true, helpful: 45 },
		{ id: "ombak-reef-mini-r2", author: "Agus T.", city: "Balikpapan", rating: 4, title: "Tiny and tough", body: "Clips onto my bike bag on weekend rides. Do not expect any real bass.", date: "2025-11-17", variant: "Black", verified: true, helpful: 22 },
		{ id: "ombak-reef-mini-r3", author: "Lia M.", city: "Depok", rating: 4, title: "Battery as advertised", body: "I get about 12 hours at moderate volume. The buttons are stiff with wet fingers.", date: "2026-03-08", variant: "Lime", verified: true, helpful: 13 },
		{ id: "ombak-reef-mini-r4", author: "Doni F.", city: "Palembang", rating: 3, title: "Fine for podcasts only", body: "Voices are clear, but music distorts at full volume. Good as a kos room speaker, not for parties.", date: "2026-07-12", variant: "Black", verified: true, helpful: 19 },
		{ id: "ombak-reef-mini-r5", author: "Vina S.", city: "Malang", rating: 2, title: "Bluetooth drops across the room", body: "If I leave my phone on the desk and walk to the kitchen it cuts out. Range feels shorter than my old speaker.", date: "2026-10-21", variant: "Lime", verified: false, helpful: 15 },
		{ id: "ombak-reef-mini-r6", author: "Toni H.", city: "Jakarta Selatan", rating: 5, title: "Perfect gift", body: "Bought three for my nieces and they love the lime colour. Cheap enough that nobody worries about dropping it.", date: "2026-11-26", variant: "Lime", verified: true, helpful: 4 },
	],
	"nyala-orbit-watch-2": [
		{ id: "nyala-orbit-watch-2-r1", author: "Adit W.", city: "Jakarta Selatan", rating: 5, title: "Dual-band GPS is spot on", body: "My runs between the tall buildings in SCBD finally track properly thanks to L1 and L5. The 2000 nit screen is easy to read at noon.", date: "2026-11-27", variant: "Midnight / 32 GB", verified: true, helpful: 58 },
		{ id: "nyala-orbit-watch-2-r2", author: "Ayu P.", city: "Denpasar", rating: 5, title: "Swims and surfs without issue", body: "5 ATM handled a morning surf session in Canggu. Offline music on the 32 GB model is a bonus.", date: "2026-11-28", variant: "Silver / 32 GB", verified: true, helpful: 33 },
		{ id: "nyala-orbit-watch-2-r3", author: "Bagus S.", city: "Surabaya", rating: 4, title: "Great watch, strap so-so", body: "Battery hits 7 days with notifications on. The stock strap traps sweat in this humidity.", date: "2026-11-29", variant: "Midnight / 16 GB", verified: true, helpful: 21 },
		{ id: "nyala-orbit-watch-2-r4", author: "Citra N.", city: "Bandung", rating: 5, title: "Gorgeous AMOLED", body: "The display is bright and crisp and the silver case looks elegant at work.", date: "2026-11-30", variant: "Silver / 16 GB", verified: true, helpful: 12 },
		{ id: "nyala-orbit-watch-2-r5", author: "Hafiz R.", city: "Medan", rating: 4, title: "Sleep tracking needs work", body: "Workouts and GPS are excellent. Sleep data sometimes says I was awake when I was not.", date: "2026-12-01", variant: "Midnight / 16 GB", verified: false, helpful: 9 },
		{ id: "nyala-orbit-watch-2-r6", author: "Rani A.", city: "Tangerang", rating: 5, title: "Upgrade worth it", body: "Coming from the first Orbit, the screen and GPS are a huge step up.", date: "2026-12-02", variant: "Midnight / 32 GB", verified: true, helpful: 7 },
		{ id: "nyala-orbit-watch-2-r7", author: "Gilang P.", city: "Semarang", rating: 3, title: "Battery lower with always-on display", body: "With always-on display and GPS runs every day I get closer to 4 days than 7. Fine, but know what to expect.", date: "2026-12-03", variant: "Midnight / 16 GB", verified: true, helpful: 16 },
		{ id: "nyala-orbit-watch-2-r8", author: "Mira L.", city: "Makassar", rating: 1, title: "Would not pair with my phone", body: "The app could not find the watch for two days. Nyala Care sent a reset guide and it works now, but setup was frustrating.", date: "2026-12-04", variant: "Silver / 32 GB", verified: true, helpful: 11 },
	],
	"nyala-orbit-lite": [
		{ id: "nyala-orbit-lite-r1", author: "Nina S.", city: "Bekasi", rating: 5, title: "Ten days between charges", body: "I charge it on Sunday and forget about it. Built-in GPS tracks my morning walks without my phone.", date: "2025-11-05", variant: "Cloud White", verified: true, helpful: 61 },
		{ id: "nyala-orbit-lite-r2", author: "Rendy M.", city: "Pontianak", rating: 4, title: "Good starter watch", body: "Accurate heart rate and a clear 1.6 inch screen. GPS takes a while to lock under clouds.", date: "2026-02-18", variant: "Midnight", verified: true, helpful: 24 },
		{ id: "nyala-orbit-lite-r3", author: "Okta W.", city: "Malang", rating: 5, title: "Light on the wrist", body: "I sleep with it on and barely notice. The white looks clean with batik shirts.", date: "2026-05-27", variant: "Cloud White", verified: true, helpful: 15 },
		{ id: "nyala-orbit-lite-r4", author: "Bambang H.", city: "Jakarta Timur", rating: 3, title: "App notifications lag", body: "Messages sometimes arrive a minute late on the watch. Everything else is fine for the price.", date: "2026-08-30", variant: "Midnight", verified: false, helpful: 18 },
		{ id: "nyala-orbit-lite-r5", author: "Fani R.", city: "Semarang", rating: 4, title: "Great value", body: "Does everything I need for runs. Cloud White strap stains a bit from sunscreen.", date: "2026-10-23", variant: "Cloud White", verified: true, helpful: 6 },
		{ id: "nyala-orbit-lite-r6", author: "Wahyu D.", city: "Bogor", rating: 2, title: "GPS drifts in the city", body: "Single band GPS wanders off the road between tall buildings, adding distance to my runs. Fine in open parks.", date: "2026-11-19", variant: "Midnight", verified: true, helpful: 13 },
	],
	"kilat-band-5": [
		{ id: "kilat-band-5-r1", author: "Lina K.", city: "Medan", rating: 5, title: "Two weeks on a charge", body: "14 days is accurate with notifications on. Comfortable enough to forget about it.", date: "2026-06-22", variant: "Black", verified: true, helpful: 70 },
		{ id: "kilat-band-5-r2", author: "Eko P.", city: "Yogyakarta", rating: 4, title: "Small screen, big value", body: "The 1.1 inch AMOLED is bright, but long messages are cut short. For the price I cannot complain.", date: "2026-07-30", variant: "Ocean", verified: true, helpful: 26 },
		{ id: "kilat-band-5-r3", author: "Salsa M.", city: "Jakarta Selatan", rating: 5, title: "Swim tracking works", body: "Counted my laps at the pool correctly. 5 ATM gives me peace of mind.", date: "2026-09-04", variant: "Lime", verified: true, helpful: 19 },
		{ id: "kilat-band-5-r4", author: "Arif N.", city: "Bandung", rating: 3, title: "Strap clasp loosens", body: "The tracker is good but the clasp popped open twice on the KRL. I bought a third-party strap.", date: "2026-10-11", variant: "Black", verified: false, helpful: 22 },
		{ id: "kilat-band-5-r5", author: "Desi W.", city: "Denpasar", rating: 5, title: "Step counter motivates me", body: "Now I walk to the warung instead of taking the motorbike. Simple and useful.", date: "2026-11-15", variant: "Lime", verified: true, helpful: 8 },
		{ id: "kilat-band-5-r6", author: "Hari S.", city: "Balikpapan", rating: 4, title: "Accurate enough", body: "Heart rate matches the gym machines within a few beats. Charging cradle is fiddly.", date: "2026-12-02", variant: "Black", verified: true, helpful: 3 },
	],
	"kilat-trail-gps": [
		{ id: "kilat-trail-gps-r1", author: "Yusuf A.", city: "Malang", rating: 5, title: "Full maps on Bromo", body: "The 64 GB maps model guided me through fog on the Bromo trail. 40 hours of dual-band tracking covered the whole trip.", date: "2026-08-24", variant: "Carbon / 64 GB with full maps", verified: true, helpful: 54 },
		{ id: "kilat-trail-gps-r2", author: "Tania B.", city: "Bandung", rating: 5, title: "Sapphire survives rocks", body: "Scraped it against volcanic rock twice and not a mark on the screen.", date: "2026-09-13", variant: "Slate Blue / 32 GB", verified: true, helpful: 21 },
		{ id: "kilat-trail-gps-r3", author: "Rio F.", city: "Makassar", rating: 4, title: "Battery monster, big on small wrists", body: "Three weeks in smartwatch mode is amazing. It is chunky on my wrist under a shirt cuff.", date: "2026-10-05", variant: "Carbon / 32 GB", verified: true, helpful: 15 },
		{ id: "kilat-trail-gps-r4", author: "Lukman H.", city: "Medan", rating: 5, title: "10 ATM for diving trips", body: "Wore it snorkelling at Lake Toba without worry. Navigation back to the trailhead is reliable.", date: "2026-10-29", variant: "Carbon / 64 GB with full maps", verified: false, helpful: 9 },
		{ id: "kilat-trail-gps-r5", author: "Angga S.", city: "Jakarta Selatan", rating: 3, title: "App is confusing", body: "The watch is excellent but syncing routes from the app took me an hour to figure out.", date: "2026-11-18", variant: "Slate Blue / 32 GB", verified: true, helpful: 12 },
		{ id: "kilat-trail-gps-r6", author: "Dina P.", city: "Bogor", rating: 5, title: "Worth every rupiah", body: "Takes the guesswork out of jungle trails around Gunung Salak.", date: "2026-12-03", variant: "Carbon / 32 GB", verified: true, helpful: 2 },
	],
	"nyala-home-hub": [
		{ id: "nyala-home-hub-r1", author: "Irwan T.", city: "Tangerang", rating: 5, title: "Brought all my devices together", body: "Zigbee sensors, Matter plugs and Thread bulbs now live in one app. Setup took twenty minutes.", date: "2026-09-25", variant: "White", verified: true, helpful: 48 },
		{ id: "nyala-home-hub-r2", author: "Anisa R.", city: "Jakarta Barat", rating: 5, title: "Keeps working during PLN outages", body: "The 4 hour backup battery kept my sensors and alarm routines running through a blackout.", date: "2026-10-09", variant: "White", verified: true, helpful: 36 },
		{ id: "nyala-home-hub-r3", author: "Bayu S.", city: "Surabaya", rating: 4, title: "Solid, automations are basic", body: "Very reliable hub. I wish the routine editor allowed more conditions.", date: "2026-10-26", variant: "White", verified: true, helpful: 17 },
		{ id: "nyala-home-hub-r4", author: "Ratna D.", city: "Bandung", rating: 3, title: "Wi-Fi setup was fussy", body: "It refused my 5 GHz network at first and only joined the 2.4 GHz band. Works fine since then.", date: "2026-11-10", variant: "White", verified: false, helpful: 14 },
		{ id: "nyala-home-hub-r5", author: "Agung W.", city: "Denpasar", rating: 5, title: "Range covers two floors", body: "Sensors upstairs in our villa report instantly.", date: "2026-11-24", variant: "White", verified: true, helpful: 6 },
		{ id: "nyala-home-hub-r6", author: "Yanti H.", city: "Depok", rating: 2, title: "One sensor brand would not pair", body: "An older Zigbee door sensor I already owned never paired. Nyala devices are flawless though.", date: "2026-12-04", variant: "White", verified: true, helpful: 9 },
	],
	"kilat-cam-360": [
		{ id: "kilat-cam-360-r1", author: "Fikri A.", city: "Bekasi", rating: 5, title: "Watches the whole living room", body: "360 degree pan means one camera covers everything. 2K footage is sharp enough to read a package label.", date: "2026-03-12", variant: "White / With 64 GB microSD", verified: true, helpful: 66 },
		{ id: "kilat-cam-360-r2", author: "Melati S.", city: "Semarang", rating: 4, title: "Great baby monitor", body: "Night vision is clear. App notifications can be a few seconds late.", date: "2026-05-03", variant: "White / No card", verified: true, helpful: 29 },
		{ id: "kilat-cam-360-r3", author: "Gita P.", city: "Jakarta Selatan", rating: 5, title: "Keeps an eye on the cat", body: "I check on my cat from the office and the tilt lets me see under the sofa.", date: "2026-07-19", variant: "White / With 64 GB microSD", verified: true, helpful: 14 },
		{ id: "kilat-cam-360-r4", author: "Imam R.", city: "Palembang", rating: 3, title: "Motor is noisy at night", body: "The pan motor whirs loud enough to hear in a quiet room. Picture quality is good.", date: "2026-09-08", variant: "White / No card", verified: false, helpful: 18 },
		{ id: "kilat-cam-360-r5", author: "Ulfa N.", city: "Medan", rating: 2, title: "Drops off Wi-Fi", body: "Goes offline every few days and needs a power cycle. Support suggested moving the router closer, which helped a bit.", date: "2026-10-30", variant: "White / No card", verified: true, helpful: 21 },
		{ id: "kilat-cam-360-r6", author: "Rahmat K.", city: "Makassar", rating: 5, title: "microSD bundle is worth it", body: "Recording locally means no subscription. Easy to set up.", date: "2026-11-27", variant: "White / With 64 GB microSD", verified: true, helpful: 5 },
	],
	"nyala-sentinel-cam": [
		{ id: "nyala-sentinel-cam-r1", author: "Taufik H.", city: "Jakarta Timur", rating: 5, title: "Lens shutter is real privacy", body: "When we are home the lens physically closes. My wife finally agreed to have a camera inside.", date: "2026-06-20", variant: "White / 32 GB built-in", verified: true, helpful: 57 },
		{ id: "nyala-sentinel-cam-r2", author: "Wina A.", city: "Bandung", rating: 5, title: "HDR handles the bright window", body: "Our living room faces a big window and the 2K HDR keeps faces visible.", date: "2026-08-02", variant: "White / 128 GB built-in", verified: true, helpful: 23 },
		{ id: "nyala-sentinel-cam-r3", author: "Danu P.", city: "Surabaya", rating: 4, title: "Built-in storage is convenient", body: "No card to buy, and 128 GB holds weeks of clips. The mount could be sturdier.", date: "2026-09-17", variant: "White / 128 GB built-in", verified: true, helpful: 15 },
		{ id: "nyala-sentinel-cam-r4", author: "Shinta L.", city: "Tangerang", rating: 3, title: "32 GB fills up fast", body: "With continuous recording the 32 GB model only keeps a few days. I should have bought the bigger one.", date: "2026-10-14", variant: "White / 32 GB built-in", verified: false, helpful: 19 },
		{ id: "nyala-sentinel-cam-r5", author: "Robby S.", city: "Medan", rating: 5, title: "Clear night footage", body: "Caught a neighbour's cat stealing fish at 2 am in sharp detail.", date: "2026-11-12", variant: "White / 32 GB built-in", verified: true, helpful: 10 },
		{ id: "nyala-sentinel-cam-r6", author: "Mutia F.", city: "Yogyakarta", rating: 4, title: "Smooth app", body: "Live view loads fast. I wish person detection had fewer false alerts from curtains.", date: "2026-12-01", variant: "White / 128 GB built-in", verified: true, helpful: 3 },
	],
	"nyala-glow-bulb": [
		{ id: "nyala-glow-bulb-r1", author: "Indra P.", city: "Bekasi", rating: 5, title: "Warm evenings, bright work days", body: "2700 K at night and 6500 K while I work from home. 806 lumens is plenty for my bedroom.", date: "2025-11-20", variant: "White / 2-pack", verified: true, helpful: 52 },
		{ id: "nyala-glow-bulb-r2", author: "Laras W.", city: "Jakarta Selatan", rating: 5, title: "Remembers after a power cut", body: "After a PLN outage the bulbs came back in the same colour. No more blinding white at 3 am.", date: "2026-02-04", variant: "White / 4-pack", verified: true, helpful: 39 },
		{ id: "nyala-glow-bulb-r3", author: "Rizal A.", city: "Malang", rating: 4, title: "Colours are vivid", body: "Reds and blues look great. Greens are a bit pale.", date: "2026-05-15", variant: "White / 2-pack", verified: true, helpful: 14 },
		{ id: "nyala-glow-bulb-r4", author: "Kartika S.", city: "Bogor", rating: 3, title: "Wi-Fi pairing was slow", body: "One bulb took several attempts to join Wi-Fi. Through the Home Hub it was instant.", date: "2026-08-21", variant: "White / 4-pack", verified: false, helpful: 17 },
		{ id: "nyala-glow-bulb-r5", author: "Hasan B.", city: "Pontianak", rating: 5, title: "Fits our old fittings", body: "Standard E27 so it went straight into every lamp in the house.", date: "2026-10-28", variant: "White / 4-pack", verified: true, helpful: 7 },
		{ id: "nyala-glow-bulb-r6", author: "Novi R.", city: "Semarang", rating: 4, title: "Good value 4-pack", body: "Nice light quality. Slight buzz at very low brightness.", date: "2026-11-29", variant: "White / 4-pack", verified: true, helpful: 4 },
	],
	"kilat-plug-mini": [
		{ id: "kilat-plug-mini-r1", author: "Surya D.", city: "Jakarta Pusat", rating: 5, title: "Found my energy hog", body: "Energy monitoring showed my old fridge eats most of my PLN bill. Paid for itself quickly.", date: "2025-09-10", variant: "White / 2-pack", verified: true, helpful: 63 },
		{ id: "kilat-plug-mini-r2", author: "Ani M.", city: "Bandung", rating: 4, title: "Handles the water heater", body: "Rated 16 A, so it runs my water heater on a schedule. A bit wide, it blocks the next socket.", date: "2025-12-22", variant: "White / 4-pack", verified: true, helpful: 25 },
		{ id: "kilat-plug-mini-r3", author: "Firman T.", city: "Surabaya", rating: 5, title: "Fits Indonesian sockets", body: "Type F fits every wall socket in my house.", date: "2026-04-16", variant: "White / 2-pack", verified: true, helpful: 18 },
		{ id: "kilat-plug-mini-r4", author: "Dewi K.", city: "Depok", rating: 3, title: "Schedules reset sometimes", body: "After a long power cut a schedule was lost once. Otherwise reliable.", date: "2026-07-28", variant: "White / 4-pack", verified: false, helpful: 16 },
		{ id: "kilat-plug-mini-r5", author: "Udin S.", city: "Makassar", rating: 2, title: "Clicks loudly", body: "The relay click is loud in my quiet bedroom. Works fine, but I moved it to the kitchen.", date: "2026-10-19", variant: "White / 2-pack", verified: true, helpful: 12 },
		{ id: "kilat-plug-mini-r6", author: "Ratih P.", city: "Tangerang", rating: 5, title: "Rice cooker on a timer", body: "Rice is ready when I get home from the office.", date: "2026-11-23", variant: "White / 4-pack", verified: true, helpful: 6 },
	],
	"kilat-sense-kit": [
		{ id: "kilat-sense-kit-r1", author: "Aryo B.", city: "Jakarta Selatan", rating: 5, title: "Great starter set", body: "Two door sensors, motion and climate in one box. Paired to my Nyala Home Hub in minutes.", date: "2026-05-06", variant: "White", verified: true, helpful: 41 },
		{ id: "kilat-sense-kit-r2", author: "Sekar L.", city: "Yogyakarta", rating: 4, title: "Climate sensor is handy", body: "I track humidity during rainy season to stop mould in the wardrobe. The adhesive pads are weak.", date: "2026-07-10", variant: "White", verified: true, helpful: 19 },
		{ id: "kilat-sense-kit-r3", author: "Benny W.", city: "Medan", rating: 5, title: "Instant door alerts", body: "Phone pings the moment the gate door opens.", date: "2026-08-29", variant: "White", verified: true, helpful: 11 },
		{ id: "kilat-sense-kit-r4", author: "Rosa M.", city: "Bekasi", rating: 2, title: "Needs a hub, read carefully", body: "I did not realise it requires a Zigbee hub. Had to buy one separately before anything worked.", date: "2026-10-07", variant: "White", verified: false, helpful: 27 },
		{ id: "kilat-sense-kit-r5", author: "Ivan K.", city: "Bandung", rating: 3, title: "Motion sensor too sensitive", body: "Triggers when the curtains move. Repositioning helped somewhat.", date: "2026-11-11", variant: "White", verified: true, helpful: 8 },
		{ id: "kilat-sense-kit-r6", author: "Yuli A.", city: "Denpasar", rating: 4, title: "Tiny and discreet", body: "Guests do not even notice them. Wish there were more sensors in the kit.", date: "2026-12-02", variant: "White", verified: true, helpful: 2 },
	],
	"nyala-volt-power-bank": [
		{ id: "nyala-volt-power-bank-r1", author: "Dimas R.", city: "Jakarta Selatan", rating: 5, title: "Charges my laptop at full speed", body: "65 W USB-C PD runs my laptop on long KRL rides. The 20,000 mAh version gives almost a full extra charge.", date: "2026-02-15", variant: "Silver / 20,000 mAh", verified: true, helpful: 89 },
		{ id: "nyala-volt-power-bank-r2", author: "Wati S.", city: "Denpasar", rating: 5, title: "Fine on flights", body: "Carried it in my cabin bag to Bali with no questions at security.", date: "2026-04-11", variant: "Graphite / 10,000 mAh", verified: true, helpful: 42 },
		{ id: "nyala-volt-power-bank-r3", author: "Fadli H.", city: "Bandung", rating: 4, title: "Three ports, heavy brick", body: "Charges phone, earbuds and laptop at once. The 20,000 mAh is heavy in a small bag.", date: "2026-06-30", variant: "Silver / 20,000 mAh", verified: true, helpful: 21 },
		{ id: "nyala-volt-power-bank-r4", author: "Ika N.", city: "Surabaya", rating: 5, title: "PLN outage lifesaver", body: "Kept our phones and Wi-Fi router alive during a long blackout.", date: "2026-09-19", variant: "Silver / 10,000 mAh", verified: false, helpful: 15 },
		{ id: "nyala-volt-power-bank-r5", author: "Joni P.", city: "Medan", rating: 3, title: "Slow to recharge itself", body: "Output is fast but refilling the big one takes ages with a weak charger. Use a 65 W charger.", date: "2026-11-04", variant: "Graphite / 20,000 mAh", verified: true, helpful: 18 },
		{ id: "nyala-volt-power-bank-r6", author: "Sri W.", city: "Semarang", rating: 4, title: "Compact for its power", body: "The 10,000 mAh fits my pocket. Display percentage is a nice touch.", date: "2026-12-01", variant: "Silver / 10,000 mAh", verified: true, helpful: 4 },
	],
	"nyala-gan-65": [
		{ id: "nyala-gan-65-r1", author: "Aris M.", city: "Jakarta Barat", rating: 5, title: "Replaced three chargers", body: "Two USB-C and one USB-A charge laptop, phone and watch from one plug. Smaller than my old phone brick.", date: "2025-06-18", variant: "Black", verified: true, helpful: 95 },
		{ id: "nyala-gan-65-r2", author: "Puspita D.", city: "Bandung", rating: 5, title: "Travel essential", body: "At 4.8 cm it vanishes into my pouch.", date: "2025-10-30", variant: "White", verified: true, helpful: 31 },
		{ id: "nyala-gan-65-r3", author: "Hendro S.", city: "Surabaya", rating: 4, title: "Gets warm", body: "Laptop charges fast but the charger gets quite warm at full 65 W. Normal for GaN, I think.", date: "2026-03-03", variant: "Black", verified: true, helpful: 17 },
		{ id: "nyala-gan-65-r4", author: "Mila T.", city: "Malang", rating: 3, title: "Power splits when sharing", body: "With three devices plugged in the laptop slows down. Expected, but worth knowing.", date: "2026-07-07", variant: "White", verified: false, helpful: 20 },
		{ id: "nyala-gan-65-r5", author: "Oki R.", city: "Balikpapan", rating: 5, title: "Still going strong", body: "Over a year of daily use and it works like day one.", date: "2026-10-15", variant: "Black", verified: true, helpful: 9 },
		{ id: "nyala-gan-65-r6", author: "Tari L.", city: "Bogor", rating: 4, title: "Prongs fit tight", body: "Very snug in the wall socket, which I actually like. White version shows scuffs.", date: "2026-11-30", variant: "White", verified: true, helpful: 3 },
	],
	"nyala-braid-cable": [
		{ id: "nyala-braid-cable-r1", author: "Galang W.", city: "Depok", rating: 5, title: "Laptop at full 100 W", body: "Charges my laptop at full speed. The braid feels like it will outlive the laptop.", date: "2025-04-08", variant: "Black / 2 m", verified: true, helpful: 76 },
		{ id: "nyala-braid-cable-r2", author: "Ratna S.", city: "Jakarta Selatan", rating: 5, title: "No more frayed ends", body: "Survived a year in my bag and my cat's teeth.", date: "2025-09-21", variant: "Grey / 1 m", verified: true, helpful: 33 },
		{ id: "nyala-braid-cable-r3", author: "Andre P.", city: "Medan", rating: 4, title: "Slow for data", body: "Perfect for charging. Transfers are only 480 Mbps, so big video files take a while.", date: "2026-02-26", variant: "Grey / 2 m", verified: true, helpful: 28 },
		{ id: "nyala-braid-cable-r4", author: "Yeni F.", city: "Pontianak", rating: 3, title: "Stiffer than expected", body: "The braid is tough but does not coil neatly in my pouch.", date: "2026-06-12", variant: "Black / 1 m", verified: false, helpful: 13 },
		{ id: "nyala-braid-cable-r5", author: "Dodi K.", city: "Makassar", rating: 5, title: "2 m reaches the bed", body: "Finally I can scroll in bed while charging.", date: "2026-10-03", variant: "Grey / 2 m", verified: true, helpful: 8 },
		{ id: "nyala-braid-cable-r6", author: "Rika A.", city: "Semarang", rating: 4, title: "Good value", body: "Solid cable. The velcro tie came off after a month.", date: "2026-11-21", variant: "Black / 1 m", verified: true, helpful: 2 },
	],
	"nyala-magdock-3in1": [
		{ id: "nyala-magdock-3in1-r1", author: "Kevin T.", city: "Jakarta Selatan", rating: 5, title: "Clean nightstand", body: "Phone, earbuds and watch on one stand. The 30 W GaN adapter is included, which is rare.", date: "2026-08-28", variant: "Graphite", verified: true, helpful: 49 },
		{ id: "nyala-magdock-3in1-r2", author: "Asih M.", city: "Bandung", rating: 4, title: "Strong magnet", body: "Phone snaps on firmly at 15 W. The status light is bright in a dark room.", date: "2026-09-21", variant: "White", verified: true, helpful: 24 },
		{ id: "nyala-magdock-3in1-r3", author: "Bagas R.", city: "Surabaya", rating: 5, title: "Looks great on my desk", body: "Graphite matches my setup perfectly.", date: "2026-10-16", variant: "Graphite", verified: true, helpful: 10 },
		{ id: "nyala-magdock-3in1-r4", author: "Elsa P.", city: "Tangerang", rating: 3, title: "Watch puck is picky", body: "My watch has to sit exactly right or it does not charge.", date: "2026-11-03", variant: "White", verified: false, helpful: 15 },
		{ id: "nyala-magdock-3in1-r5", author: "Hanif Y.", city: "Yogyakarta", rating: 2, title: "Phone gets hot with a thick case", body: "With my rugged case it charges slowly and gets warm. Fine without a case.", date: "2026-11-20", variant: "Graphite", verified: true, helpful: 19 },
		{ id: "nyala-magdock-3in1-r6", author: "Lusi N.", city: "Denpasar", rating: 5, title: "Gift for my husband", body: "He loves it and stopped losing his chargers.", date: "2026-12-04", variant: "White", verified: true, helpful: 1 },
	],
	"kilat-keys75": [
		{ id: "kilat-keys75-r1", author: "Raka D.", city: "Jakarta Selatan", rating: 5, title: "Hot-swap heaven", body: "75% layout keeps the arrow keys and saves desk space. Switched between laptop and tablet over Bluetooth instantly.", date: "2026-04-12", variant: "Ink / Linear", verified: true, helpful: 68 },
		{ id: "kilat-keys75-r2", author: "Nabila H.", city: "Bandung", rating: 5, title: "Tactile switches feel premium", body: "Satisfying bump without being loud enough to annoy my kos neighbours.", date: "2026-06-04", variant: "Chalk / Tactile", verified: true, helpful: 29 },
		{ id: "kilat-keys75-r3", author: "Tegar S.", city: "Surabaya", rating: 4, title: "Battery lasts forever", body: "With backlight off I charge about once a month. Keycaps are a little slippery.", date: "2026-08-17", variant: "Ink / Tactile", verified: true, helpful: 16 },
		{ id: "kilat-keys75-r4", author: "Vira A.", city: "Semarang", rating: 5, title: "Chalk looks stunning", body: "Clean and minimal on my white desk.", date: "2026-10-01", variant: "Chalk / Linear", verified: false, helpful: 7 },
		{ id: "kilat-keys75-r5", author: "Bobby L.", city: "Medan", rating: 3, title: "Software is Windows only", body: "Types fine on my laptop running another OS, but the remap tool runs only on Windows. Bluetooth 5.1 also feels dated.", date: "2026-11-08", variant: "Ink / Linear", verified: true, helpful: 18 },
		{ id: "kilat-keys75-r6", author: "Satria P.", city: "Makassar", rating: 4, title: "Great for coding", body: "Linear switches are smooth. Spacebar rattles slightly.", date: "2026-12-03", variant: "Ink / Linear", verified: true, helpful: 3 },
	],
	"kilat-glide-mouse": [
		{ id: "kilat-glide-mouse-r1", author: "Wisnu A.", city: "Bekasi", rating: 5, title: "Works on the cafe glass table", body: "Tracks on glass, so I work from any cafe. Battery lasts about two months.", date: "2025-12-15", variant: "Black", verified: true, helpful: 47 },
		{ id: "kilat-glide-mouse-r2", author: "Ayu L.", city: "Yogyakarta", rating: 4, title: "Quiet clicks", body: "Silent enough for the library. A bit small for my hand.", date: "2026-03-22", variant: "Pale Grey", verified: true, helpful: 18 },
		{ id: "kilat-glide-mouse-r3", author: "Yoga S.", city: "Jakarta Timur", rating: 5, title: "Dongle and Bluetooth", body: "Dongle on my work PC, Bluetooth on my laptop, one button to switch.", date: "2026-06-26", variant: "Black", verified: true, helpful: 14 },
		{ id: "kilat-glide-mouse-r4", author: "Rahma T.", city: "Palembang", rating: 3, title: "Scroll wheel is mushy", body: "Tracking is accurate but the wheel lacks clear steps.", date: "2026-09-11", variant: "Pale Grey", verified: false, helpful: 12 },
		{ id: "kilat-glide-mouse-r5", author: "Jefri M.", city: "Pontianak", rating: 2, title: "Double clicking after months", body: "Left button started double clicking after five months. Warranty claim is in progress.", date: "2026-10-24", variant: "Black", verified: true, helpful: 16 },
		{ id: "kilat-glide-mouse-r6", author: "Sinta W.", city: "Bogor", rating: 5, title: "Perfect travel mouse", body: "Light and fast charging over USB-C.", date: "2026-11-25", variant: "Pale Grey", verified: true, helpful: 4 },
	],
	"nyala-hub-7in1": [
		{ id: "nyala-hub-7in1-r1", author: "Benny S.", city: "Jakarta Selatan", rating: 5, title: "4K60 on my monitor", body: "HDMI runs my monitor at 4K 60 Hz and 100 W pass-through keeps the laptop charged. One cable desk achieved.", date: "2026-01-12", variant: "Space Grey", verified: true, helpful: 59 },
		{ id: "nyala-hub-7in1-r2", author: "Indah P.", city: "Bandung", rating: 4, title: "Gets warm", body: "All seven ports work well. It runs hot with everything plugged in.", date: "2026-04-05", variant: "Space Grey", verified: true, helpful: 22 },
		{ id: "nyala-hub-7in1-r3", author: "Fahmi R.", city: "Surabaya", rating: 5, title: "SD reader is fast", body: "Dumps my camera cards quickly after shoots.", date: "2026-07-01", variant: "Space Grey", verified: true, helpful: 13 },
		{ id: "nyala-hub-7in1-r4", author: "Gina K.", city: "Medan", rating: 3, title: "Short attached cable", body: "The built-in cable is too short to reach my laptop stand.", date: "2026-09-26", variant: "Space Grey", verified: false, helpful: 17 },
		{ id: "nyala-hub-7in1-r5", author: "Teddy A.", city: "Makassar", rating: 1, title: "HDMI flickered out of the box", body: "My monitor flickered constantly. Nyala Care replaced it within a week and the new one is fine, but the first unit was faulty.", date: "2026-10-31", variant: "Space Grey", verified: true, helpful: 20 },
		{ id: "nyala-hub-7in1-r6", author: "Nia D.", city: "Depok", rating: 5, title: "Essential for my thin laptop", body: "Finally I can plug in my old USB-A drives again.", date: "2026-11-27", variant: "Space Grey", verified: true, helpful: 5 },
	],
};

export const QUESTIONS: Record<string, Question[]> = {
	"nyala-pulse-buds-pro": [
		{ id: "nyala-pulse-buds-pro-q1", author: "Andre P.", city: "Medan", date: "2026-11-14", question: "Can I connect them to my Android phone and Windows laptop at the same time?", answer: "Yes. Bluetooth 5.4 multipoint keeps both connected and switches audio to whichever device starts playing.", answeredBy: "Nyala Care", answerDate: "2026-11-14", helpful: 44 },
		{ id: "nyala-pulse-buds-pro-q2", author: "Lia S.", city: "Bandung", date: "2026-11-20", question: "Are they safe for running in the rain?", answer: "They are rated IP55, so sweat and rain are fine. Do not submerge them or rinse them under a tap.", answeredBy: "Nyala Care", answerDate: "2026-11-21", helpful: 31 },
		{ id: "nyala-pulse-buds-pro-q3", author: "Bayu K.", city: "Makassar", date: "2026-11-28", question: "Where do I claim warranty if I live in Makassar?", answer: "Pulse Buds Pro carry a 24-month Nyala warranty, and we have a service centre in Makassar. You can also start a claim online and send them by courier.", answeredBy: "Nyala Care", answerDate: "2026-11-29", helpful: 18 },
	],
	"nyala-pulse-buds-lite": [
		{ id: "nyala-pulse-buds-lite-q1", author: "Rudi H.", city: "Semarang", date: "2025-09-15", question: "Do they have active noise cancelling?", answer: "No. They use environmental noise reduction for calls, which cleans up your voice but does not cancel noise around you.", answeredBy: "Nyala Care", answerDate: "2025-09-16", helpful: 52 },
		{ id: "nyala-pulse-buds-lite-q2", author: "Mega T.", city: "Jakarta Timur", date: "2026-03-02", question: "Do they work with iOS phones too?", answer: "Yes, they pair over standard Bluetooth 5.3 with iOS and Android phones. The low-latency mode can be toggled in the Nyala app on both.", answeredBy: "Nyala Care", answerDate: "2026-03-02", helpful: 27 },
		{ id: "nyala-pulse-buds-lite-q3", author: "Arif W.", city: "Malang", date: "2026-10-20", question: "Can I wear them at the gym?", answer: "Yes, they are IPX4 rated against sweat and splashes. Wipe them dry before putting them back in the case.", answeredBy: "Nyala Care", answerDate: "2026-10-22", helpful: 15 },
	],
	"nyala-aura-anc": [
		{ id: "nyala-aura-anc-q1", author: "Dian P.", city: "Surabaya", date: "2026-10-05", question: "How long does the battery last with noise cancelling on?", answer: "Up to 45 hours with ANC on. They also work while charging over USB-C.", answeredBy: "Nyala Care", answerDate: "2026-10-05", helpful: 39 },
		{ id: "nyala-aura-anc-q2", author: "Yusuf R.", city: "Denpasar", date: "2026-10-28", question: "Are they comfortable with glasses?", answer: "At 268 g they are light for over-ears, and the padded cups seal around most frames. If you wear thick frames, try them in a store or use the 14-day return window.", answeredBy: "Nyala Care", answerDate: "2026-10-29", helpful: 21 },
		{ id: "nyala-aura-anc-q3", author: "Tika M.", city: "Bandung", date: "2026-11-17", question: "What warranty do they come with?", answer: "24 months from Nyala. Claims can be handled at our Bandung service centre or by courier.", answeredBy: "Nyala Care", answerDate: "2026-11-18", helpful: 12 },
	],
	"ombak-studio-h1": [
		{ id: "ombak-studio-h1-q1", author: "Galih S.", city: "Yogyakarta", date: "2025-07-20", question: "Do I need an amplifier?", answer: "No. At 38 ohm they are easy to drive from a laptop, phone or audio interface.", answeredBy: "Ombak Acoustics", answerDate: "2025-07-21", helpful: 34 },
		{ id: "ombak-studio-h1-q2", author: "Rani K.", city: "Jakarta Selatan", date: "2026-02-11", question: "Can I use them wired for recording?", answer: "Yes, a cable is included for wired use with zero Bluetooth latency. On Bluetooth they last up to 60 hours.", answeredBy: "Ombak Acoustics", answerDate: "2026-02-12", helpful: 22 },
		{ id: "ombak-studio-h1-q3", author: "Hari D.", city: "Medan", date: "2026-10-14", question: "How long is the warranty?", answer: "12 months from Ombak Acoustics, and Nyala service centres including Medan accept claims.", answeredBy: "Ombak Acoustics", answerDate: "2026-10-16", helpful: 9 },
	],
	"nyala-arena-headset": [
		{ id: "nyala-arena-headset-q1", author: "Aldo F.", city: "Tangerang", date: "2025-12-03", question: "Does it work with consoles?", answer: "Yes, the 2.4 GHz USB dongle works with consoles and PCs that accept USB audio. Bluetooth 5.3 covers phones and tablets.", answeredBy: "Nyala Care", answerDate: "2025-12-04", helpful: 41 },
		{ id: "nyala-arena-headset-q2", author: "Putra N.", city: "Pontianak", date: "2026-05-19", question: "How long does the battery last?", answer: "Up to 35 hours with the lights off. RGB lighting shortens that.", answeredBy: "Nyala Care", answerDate: "2026-05-19", helpful: 18 },
		{ id: "nyala-arena-headset-q3", author: "Wawan S.", city: "Bekasi", date: "2026-11-02", question: "Is the latency good enough for competitive shooters?", answer: "On the 2.4 GHz dongle latency is under 20 ms, which is suited to competitive play. Bluetooth is higher, so use the dongle for gaming.", answeredBy: "Nyala Care", answerDate: "2026-11-03", helpful: 13 },
	],
	"ombak-tide-speaker": [
		{ id: "ombak-tide-speaker-q1", author: "Komang A.", city: "Denpasar", date: "2026-04-02", question: "Can I take it in the sea?", answer: "Yes. It is IP67 rated and floats. Rinse it with fresh water after salt water or sand.", answeredBy: "Ombak Acoustics", answerDate: "2026-04-03", helpful: 47 },
		{ id: "ombak-tide-speaker-q2", author: "Siska L.", city: "Jakarta Barat", date: "2026-07-14", question: "How long does the battery last?", answer: "About 18 hours at 50% volume. Higher volume reduces that.", answeredBy: "Ombak Acoustics", answerDate: "2026-07-14", helpful: 20 },
		{ id: "ombak-tide-speaker-q3", author: "Rudi S.", city: "Jakarta Utara", date: "2026-11-30", question: "My speaker arrived damaged, what do I do?", answer: "Returns are accepted within 14 days of delivery. Contact Nyala with photos of the box and the unit and we will arrange a pickup and replacement.", answeredBy: "Ombak Acoustics", answerDate: "2026-12-01", helpful: 8 },
	],
	"ombak-reef-mini": [
		{ id: "ombak-reef-mini-q1", author: "Lita P.", city: "Malang", date: "2025-05-10", question: "Can it go in the shower?", answer: "Yes, IP65 protects it from water jets and steam. It is not designed to be submerged.", answeredBy: "Ombak Acoustics", answerDate: "2025-05-11", helpful: 29 },
		{ id: "ombak-reef-mini-q2", author: "Joko M.", city: "Balikpapan", date: "2026-01-27", question: "Is a charger included?", answer: "A USB-C cable is included but no wall adapter. Any USB charger works.", answeredBy: "Ombak Acoustics", answerDate: "2026-01-28", helpful: 17 },
		{ id: "ombak-reef-mini-q3", author: "Sari F.", city: "Palembang", date: "2026-10-25", question: "How loud is it?", answer: "It has a 5 W driver, good for a bedroom or bathroom. For outdoor gatherings the 20 W Ombak Tide is a better fit.", answeredBy: "Ombak Acoustics", answerDate: "2026-10-27", helpful: 11 },
	],
	"nyala-orbit-watch-2": [
		{ id: "nyala-orbit-watch-2-q1", author: "Reza A.", city: "Jakarta Selatan", date: "2026-11-27", question: "Does it work with iOS phones?", answer: "Yes, the Nyala app supports both iOS and Android. Some reply features for messages are limited on iOS.", answeredBy: "Nyala Care", answerDate: "2026-11-27", helpful: 36 },
		{ id: "nyala-orbit-watch-2-q2", author: "Wulan D.", city: "Denpasar", date: "2026-11-29", question: "Can I swim with it?", answer: "Yes, it is rated 5 ATM, fine for swimming and surface water sports. It is not for diving.", answeredBy: "Nyala Care", answerDate: "2026-11-30", helpful: 22 },
		{ id: "nyala-orbit-watch-2-q3", author: "Fajar M.", city: "Surabaya", date: "2026-12-02", question: "What is the difference between 16 GB and 32 GB?", answer: "Only storage for offline music and maps. Display, dual-band GPS and the 7-day battery are the same.", answeredBy: "Nyala Care", answerDate: "2026-12-02", helpful: 14 },
	],
	"nyala-orbit-lite": [
		{ id: "nyala-orbit-lite-q1", author: "Ana R.", city: "Bekasi", date: "2025-10-04", question: "Can I track runs without my phone?", answer: "Yes, it has built-in single-band GPS. Runs sync to the app when you reconnect.", answeredBy: "Nyala Care", answerDate: "2025-10-05", helpful: 33 },
		{ id: "nyala-orbit-lite-q2", author: "Dodi P.", city: "Medan", date: "2026-04-18", question: "How long does the battery last?", answer: "About 10 days of typical use. Frequent GPS workouts shorten that.", answeredBy: "Nyala Care", answerDate: "2026-04-18", helpful: 19 },
		{ id: "nyala-orbit-lite-q3", author: "Sinta H.", city: "Jakarta Timur", date: "2026-10-30", question: "Can I return it if it does not fit?", answer: "Yes, returns are accepted within 14 days of delivery. It also has a 24-month warranty.", answeredBy: "Nyala Care", answerDate: "2026-11-01", helpful: 8 },
	],
	"kilat-band-5": [
		{ id: "kilat-band-5-q1", author: "Feri S.", city: "Yogyakarta", date: "2026-06-01", question: "Is it waterproof for swimming?", answer: "Yes, it is 5 ATM rated and tracks pool swims.", answeredBy: "Kilat Labs", answerDate: "2026-06-02", helpful: 38 },
		{ id: "kilat-band-5-q2", author: "Mira T.", city: "Bandung", date: "2026-08-10", question: "Does it show chat app messages?", answer: "Yes, it mirrors phone notifications on Android and iOS. The 1.1 inch screen shows the start of longer messages.", answeredBy: "Kilat Labs", answerDate: "2026-08-10", helpful: 24 },
		{ id: "kilat-band-5-q3", author: "Rahmat L.", city: "Makassar", date: "2026-11-06", question: "How do I claim warranty in Makassar?", answer: "Kilat Band 5 has a 12-month Kilat Labs warranty, and the Nyala service centre in Makassar accepts claims.", answeredBy: "Kilat Labs", answerDate: "2026-11-08", helpful: 7 },
	],
	"kilat-trail-gps": [
		{ id: "kilat-trail-gps-q1", author: "Bram S.", city: "Malang", date: "2026-08-12", question: "Does the 32 GB model have maps?", answer: "The 32 GB model shows routes you load and breadcrumb navigation. Full topographic maps come preloaded on the 64 GB model.", answeredBy: "Kilat Labs", answerDate: "2026-08-13", helpful: 30 },
		{ id: "kilat-trail-gps-q2", author: "Nita A.", city: "Medan", date: "2026-09-28", question: "Can I snorkel or dive with it?", answer: "It is rated 10 ATM, suitable for swimming and snorkelling. It is not certified for scuba diving.", answeredBy: "Kilat Labs", answerDate: "2026-09-29", helpful: 19 },
		{ id: "kilat-trail-gps-q3", author: "Eko J.", city: "Bandung", date: "2026-11-21", question: "How long does GPS tracking last?", answer: "Up to 40 hours of dual-band GPS tracking, or 21 days in smartwatch mode.", answeredBy: "Kilat Labs", answerDate: "2026-11-21", helpful: 11 },
	],
	"nyala-home-hub": [
		{ id: "nyala-home-hub-q1", author: "Andi W.", city: "Tangerang", date: "2026-09-20", question: "Does it work with other brands?", answer: "Yes, it supports Zigbee 3.0, Matter and Thread and pairs up to 128 devices, including other Matter-certified brands.", answeredBy: "Nyala Care", answerDate: "2026-09-21", helpful: 34 },
		{ id: "nyala-home-hub-q2", author: "Lusi P.", city: "Jakarta Barat", date: "2026-10-18", question: "What happens during a power cut?", answer: "The built-in backup battery keeps it running for about 4 hours, so local automations and sensors keep working.", answeredBy: "Nyala Care", answerDate: "2026-10-18", helpful: 28 },
		{ id: "nyala-home-hub-q3", author: "Hadi R.", city: "Surabaya", date: "2026-11-15", question: "Does the plug fit Indonesian sockets?", answer: "Yes, it ships with a standard plug for Indonesian sockets.", answeredBy: "Nyala Care", answerDate: "2026-11-16", helpful: 9 },
	],
	"kilat-cam-360": [
		{ id: "kilat-cam-360-q1", author: "Sari D.", city: "Semarang", date: "2026-03-01", question: "Do I need a subscription to save video?", answer: "No. It records to a microSD card up to 256 GB, and you can buy it bundled with a 64 GB card.", answeredBy: "Kilat Labs", answerDate: "2026-03-02", helpful: 42 },
		{ id: "kilat-cam-360-q2", author: "Ilham T.", city: "Bekasi", date: "2026-06-23", question: "Can it see the whole room?", answer: "Yes, it pans a full 360 degrees and tilts 110 degrees at 2K resolution.", answeredBy: "Kilat Labs", answerDate: "2026-06-23", helpful: 20 },
		{ id: "kilat-cam-360-q3", author: "Yeni R.", city: "Palembang", date: "2026-10-09", question: "Can I use it outdoors?", answer: "It is designed for indoor use. For a covered porch, keep it away from rain.", answeredBy: "Kilat Labs", answerDate: "2026-10-11", helpful: 10 },
	],
	"nyala-sentinel-cam": [
		{ id: "nyala-sentinel-cam-q1", author: "Ratna W.", city: "Jakarta Timur", date: "2026-06-12", question: "Does it need a memory card?", answer: "No, storage is built in, 32 GB or 128 GB depending on the version.", answeredBy: "Nyala Care", answerDate: "2026-06-12", helpful: 33 },
		{ id: "nyala-sentinel-cam-q2", author: "Dimas F.", city: "Bandung", date: "2026-08-20", question: "How does the privacy shutter work?", answer: "A motorised shutter physically covers the lens when you switch privacy mode on, manually or on a schedule.", answeredBy: "Nyala Care", answerDate: "2026-08-21", helpful: 25 },
		{ id: "nyala-sentinel-cam-q3", author: "Agus L.", city: "Medan", date: "2026-11-05", question: "Does it work with the Home Hub?", answer: "Yes, it works with the Nyala Home Hub, and it also works on its own over Wi-Fi with the Nyala app.", answeredBy: "Nyala Care", answerDate: "2026-11-06", helpful: 12 },
	],
	"nyala-glow-bulb": [
		{ id: "nyala-glow-bulb-q1", author: "Tono S.", city: "Bogor", date: "2025-10-25", question: "Does it need the Home Hub?", answer: "No. It joins Wi-Fi directly, or the Home Hub over Thread if you have one.", answeredBy: "Nyala Care", answerDate: "2025-10-25", helpful: 45 },
		{ id: "nyala-glow-bulb-q2", author: "Mia K.", city: "Jakarta Selatan", date: "2026-03-14", question: "Will it fit my lamps?", answer: "It uses a standard E27 screw base, the most common fitting in Indonesian homes.", answeredBy: "Nyala Care", answerDate: "2026-03-15", helpful: 23 },
		{ id: "nyala-glow-bulb-q3", author: "Bayu A.", city: "Pontianak", date: "2026-10-13", question: "What happens after a power cut?", answer: "It remembers its last state and colour and comes back the same way when power returns.", answeredBy: "Nyala Care", answerDate: "2026-10-14", helpful: 17 },
	],
	"kilat-plug-mini": [
		{ id: "kilat-plug-mini-q1", author: "Hendra K.", city: "Surabaya", date: "2025-08-05", question: "Does it fit Indonesian wall sockets?", answer: "Yes, it is Type F, which fits standard Indonesian sockets.", answeredBy: "Kilat Labs", answerDate: "2025-08-05", helpful: 40 },
		{ id: "kilat-plug-mini-q2", author: "Wina P.", city: "Bandung", date: "2026-01-19", question: "Can it handle an air conditioner or water heater?", answer: "It is rated 16 A, up to 3680 W, which covers most home AC units and water heaters.", answeredBy: "Kilat Labs", answerDate: "2026-01-20", helpful: 26 },
		{ id: "kilat-plug-mini-q3", author: "Adi N.", city: "Depok", date: "2026-09-30", question: "Does it show electricity usage?", answer: "Yes, it has energy monitoring with live and historical usage in the app.", answeredBy: "Kilat Labs", answerDate: "2026-10-02", helpful: 14 },
	],
	"kilat-sense-kit": [
		{ id: "kilat-sense-kit-q1", author: "Rosa M.", city: "Bekasi", date: "2026-04-30", question: "Does it work without a hub?", answer: "No, the sensors need a Zigbee 3.0 hub such as the Nyala Home Hub.", answeredBy: "Kilat Labs", answerDate: "2026-04-30", helpful: 37 },
		{ id: "kilat-sense-kit-q2", author: "Bagas T.", city: "Yogyakarta", date: "2026-07-22", question: "What is in the box?", answer: "Two door sensors, one motion sensor and one climate sensor.", answeredBy: "Kilat Labs", answerDate: "2026-07-23", helpful: 19 },
		{ id: "kilat-sense-kit-q3", author: "Hana S.", city: "Denpasar", date: "2026-11-01", question: "How often do I change batteries?", answer: "They run up to 2 years on a CR2032 coin cell, depending on how often they trigger.", answeredBy: "Kilat Labs", answerDate: "2026-11-03", helpful: 8 },
	],
	"nyala-volt-power-bank": [
		{ id: "nyala-volt-power-bank-q1", author: "Wati S.", city: "Denpasar", date: "2026-03-25", question: "Can I take the 20,000 mAh version on a plane?", answer: "Yes, both versions are under 100 Wh, which airlines allow in cabin baggage. Power banks are not allowed in checked luggage.", answeredBy: "Nyala Care", answerDate: "2026-03-25", helpful: 58 },
		{ id: "nyala-volt-power-bank-q2", author: "Rio K.", city: "Jakarta Pusat", date: "2026-06-17", question: "Will it charge my laptop?", answer: "Yes, if your laptop charges over USB-C PD. It outputs up to 65 W.", answeredBy: "Nyala Care", answerDate: "2026-06-18", helpful: 31 },
		{ id: "nyala-volt-power-bank-q3", author: "Dina H.", city: "Medan", date: "2026-11-09", question: "How many devices can I charge at once?", answer: "Three, using the 2 USB-C ports and 1 USB-A port. Output is shared when several are connected.", answeredBy: "Nyala Care", answerDate: "2026-11-10", helpful: 13 },
	],
	"nyala-gan-65": [
		{ id: "nyala-gan-65-q1", author: "Teguh A.", city: "Jakarta Barat", date: "2025-06-01", question: "Does the plug fit Indonesian sockets?", answer: "Yes, it has a two-pin plug that fits Indonesian wall sockets.", answeredBy: "Nyala Care", answerDate: "2025-06-01", helpful: 39 },
		{ id: "nyala-gan-65-q2", author: "Lina W.", city: "Bandung", date: "2025-12-08", question: "Can it charge a laptop and phone together?", answer: "Yes. It has 2 USB-C and 1 USB-A ports with 65 W max shared between them.", answeredBy: "Nyala Care", answerDate: "2025-12-09", helpful: 27 },
		{ id: "nyala-gan-65-q3", author: "Iwan P.", city: "Surabaya", date: "2026-10-22", question: "Is a cable included?", answer: "The charger is sold on its own. Pair it with the Braid USB-C Cable 100 W for full laptop speed.", answeredBy: "Nyala Care", answerDate: "2026-10-23", helpful: 12 },
	],
	"nyala-braid-cable": [
		{ id: "nyala-braid-cable-q1", author: "Aris T.", city: "Depok", date: "2025-03-10", question: "Can it charge a laptop at 100 W?", answer: "Yes, it is rated for the full 100 W with a compatible charger and laptop.", answeredBy: "Nyala Care", answerDate: "2025-03-10", helpful: 41 },
		{ id: "nyala-braid-cable-q2", author: "Yuni M.", city: "Medan", date: "2025-11-04", question: "Is it fast for file transfers?", answer: "Data speed is 480 Mbps, so it is built for charging first. Use a dedicated high-speed cable for large transfers.", answeredBy: "Nyala Care", answerDate: "2025-11-05", helpful: 24 },
		{ id: "nyala-braid-cable-q3", author: "Fikri L.", city: "Makassar", date: "2026-10-08", question: "What lengths are available?", answer: "1 m and 2 m, in Grey or Black.", answeredBy: "Nyala Care", answerDate: "2026-10-08", helpful: 6 },
	],
	"nyala-magdock-3in1": [
		{ id: "nyala-magdock-3in1-q1", author: "Kevin T.", city: "Jakarta Selatan", date: "2026-08-24", question: "Is a charger included?", answer: "Yes, a 30 W GaN adapter is included in the box.", answeredBy: "Nyala Care", answerDate: "2026-08-24", helpful: 35 },
		{ id: "nyala-magdock-3in1-q2", author: "Rina S.", city: "Bandung", date: "2026-09-30", question: "Does it work with Android phones?", answer: "The magnetic pad charges at 15 W. Phones without built-in magnets need a magnetic case or ring to stay in place.", answeredBy: "Nyala Care", answerDate: "2026-10-01", helpful: 23 },
		{ id: "nyala-magdock-3in1-q3", author: "Toni A.", city: "Surabaya", date: "2026-11-14", question: "How fast does it charge earbuds and watch?", answer: "The earbuds pad delivers 5 W and the watch puck 2.5 W.", answeredBy: "Nyala Care", answerDate: "2026-11-15", helpful: 10 },
	],
	"kilat-keys75": [
		{ id: "kilat-keys75-q1", author: "Bobby L.", city: "Medan", date: "2026-04-20", question: "Does it work with an iOS tablet or a non-Windows laptop?", answer: "Yes, it works over 2.4 GHz, Bluetooth 5.1 or USB-C with Windows, Android, iOS and other common desktop systems.", answeredBy: "Kilat Labs", answerDate: "2026-04-21", helpful: 29 },
		{ id: "kilat-keys75-q2", author: "Dewi N.", city: "Jakarta Selatan", date: "2026-07-08", question: "Can I change switches later?", answer: "Yes, it is hot-swappable, so you can swap switches without soldering.", answeredBy: "Kilat Labs", answerDate: "2026-07-08", helpful: 22 },
		{ id: "kilat-keys75-q3", author: "Raka P.", city: "Tangerang", date: "2026-11-16", question: "How long does the battery last?", answer: "Up to 200 hours with the backlight off. Backlight use shortens that.", answeredBy: "Kilat Labs", answerDate: "2026-11-18", helpful: 9 },
	],
	"kilat-glide-mouse": [
		{ id: "kilat-glide-mouse-q1", author: "Wisnu A.", city: "Bekasi", date: "2025-11-12", question: "Does it work on glass desks?", answer: "Yes, the 4000 DPI sensor tracks on glass.", answeredBy: "Kilat Labs", answerDate: "2025-11-12", helpful: 31 },
		{ id: "kilat-glide-mouse-q2", author: "Rahma T.", city: "Palembang", date: "2026-04-02", question: "Can it connect to two computers?", answer: "Yes, use the 2.4 GHz receiver on one and Bluetooth on the other, and switch with the button underneath.", answeredBy: "Kilat Labs", answerDate: "2026-04-03", helpful: 18 },
		{ id: "kilat-glide-mouse-q3", author: "Jefri M.", city: "Pontianak", date: "2026-10-26", question: "How do I claim warranty?", answer: "It has a 12-month Kilat Labs warranty. Start a claim online with Nyala and send it by courier, or visit one of the service centres.", answeredBy: "Kilat Labs", answerDate: "2026-10-28", helpful: 7 },
	],
	"nyala-hub-7in1": [
		{ id: "nyala-hub-7in1-q1", author: "Benny S.", city: "Jakarta Selatan", date: "2025-12-20", question: "Can it run a 4K monitor at 60 Hz?", answer: "Yes, the HDMI port supports 4K at 60 Hz if your laptop's USB-C port supports video output.", answeredBy: "Nyala Care", answerDate: "2025-12-20", helpful: 37 },
		{ id: "nyala-hub-7in1-q2", author: "Indah P.", city: "Bandung", date: "2026-05-11", question: "Can I charge my laptop through it?", answer: "Yes, it supports up to 100 W USB-C PD pass-through. The hub itself uses a small part of that.", answeredBy: "Nyala Care", answerDate: "2026-05-12", helpful: 21 },
		{ id: "nyala-hub-7in1-q3", author: "Gina K.", city: "Medan", date: "2026-10-01", question: "Does it work with Windows laptops?", answer: "Yes, it works with Windows and other laptops with a USB-C port, no drivers needed.", answeredBy: "Nyala Care", answerDate: "2026-10-03", helpful: 10 },
	],
};
