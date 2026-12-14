/** Independent Lelap resellers by city. Every shop, person and number here is fictional. */
export interface Reseller {
	slug: string;
	shop: string;
	owner: string;
	city: string;
	region: string;
	country: "Indonesia" | "Malaysia" | "Singapore";
	area: string;
	tier: "Reseller" | "Grosir" | "Agen";
	carries: string[];
	/** How buyers can get their order. */
	pickup: string;
	cod: boolean;
	/** Numbers use the +62 21 0 range, which no real line has. */
	whatsapp: string;
	since: string;
}

const wa = (n: number) => `+62 21 0${String(5000 + n).padStart(4, "0")} ${String(1000 + n * 37).slice(0, 4)}`;

export const RESELLERS: Reseller[] = [
	{ slug: "rumah-daster-sanur", shop: "Rumah Daster Sanur", owner: "Bu Wayan", city: "Denpasar", region: "Bali", country: "Indonesia", area: "Sanur Kauh, near Pasar Sindu", tier: "Agen", carries: ["Daster", "Busui", "Kulot"], pickup: "Home pickup and GrabExpress", cod: true, whatsapp: wa(1), since: "2020" },
	{ slug: "lavender-kuta", shop: "Lemari Lavender", owner: "Kadek Ayu", city: "Badung", region: "Bali", country: "Indonesia", area: "Kuta and Jimbaran", tier: "Grosir", carries: ["Pajama sets", "Hot pants"], pickup: "Delivery around Kuta", cod: true, whatsapp: wa(2), since: "2022" },
	{ slug: "daster-ubud", shop: "Daster Ibu Ubud", owner: "Ni Luh Sari", city: "Gianyar", region: "Bali", country: "Indonesia", area: "Ubud, Peliatan", tier: "Reseller", carries: ["Daster", "Baby"], pickup: "Stall at the morning market", cod: false, whatsapp: wa(3), since: "2023" },
	{ slug: "busui-mataram", shop: "Busui Cantik Mataram", owner: "Baiq Nurul", city: "Mataram", region: "Nusa Tenggara Barat", country: "Indonesia", area: "Cakranegara", tier: "Grosir", carries: ["Busui", "Daster"], pickup: "Home pickup", cod: true, whatsapp: wa(4), since: "2021" },
	{ slug: "kamar-tidur-surabaya", shop: "Kamar Tidur Surabaya", owner: "Mbak Lina", city: "Surabaya", region: "Jawa Timur", country: "Indonesia", area: "Rungkut and Gubeng", tier: "Agen", carries: ["Pajama sets", "Daster", "Busui", "Kulot"], pickup: "Showroom by appointment", cod: true, whatsapp: wa(5), since: "2020" },
	{ slug: "dapur-daster-malang", shop: "Dapur Daster", owner: "Bu Endah", city: "Malang", region: "Jawa Timur", country: "Indonesia", area: "Lowokwaru", tier: "Reseller", carries: ["Daster", "Kulot"], pickup: "Home pickup", cod: true, whatsapp: wa(6), since: "2024" },
	{ slug: "ruang-ibu-solo", shop: "Ruang Ibu Solo", owner: "Mbak Ratri", city: "Surakarta (Solo)", region: "Jawa Tengah", country: "Indonesia", area: "Laweyan", tier: "Grosir", carries: ["Busui", "Baby", "Pajama sets"], pickup: "Pickup near Pasar Klewer", cod: true, whatsapp: wa(7), since: "2021" },
	{ slug: "piyama-jogja", shop: "Piyama Jogja", owner: "Dian", city: "Yogyakarta", region: "DI Yogyakarta", country: "Indonesia", area: "Sleman, Jalan Kaliurang", tier: "Reseller", carries: ["Pajama sets", "Hot pants"], pickup: "Campus delivery", cod: false, whatsapp: wa(8), since: "2023" },
	{ slug: "lelap-semarang", shop: "Sarung Bantal Semarang", owner: "Bu Yuli", city: "Semarang", region: "Jawa Tengah", country: "Indonesia", area: "Tembalang", tier: "Reseller", carries: ["Daster", "Pajama sets"], pickup: "Home pickup", cod: true, whatsapp: wa(9), since: "2024" },
	{ slug: "rumah-nyaman-bandung", shop: "Rumah Nyaman Bandung", owner: "Teh Nisa", city: "Bandung", region: "Jawa Barat", country: "Indonesia", area: "Buah Batu", tier: "Grosir", carries: ["Pajama sets", "Busui", "Kulot"], pickup: "Home pickup and GoSend", cod: true, whatsapp: wa(10), since: "2021" },
	{ slug: "daster-jaktim", shop: "Gudang Daster Jaktim", owner: "Mbak Devi", city: "Jakarta", region: "DKI Jakarta", country: "Indonesia", area: "Duren Sawit and Cakung", tier: "Agen", carries: ["Daster", "Busui", "Pajama sets", "Baby"], pickup: "GoSend same day", cod: true, whatsapp: wa(11), since: "2020" },
	{ slug: "lemari-depok", shop: "Lemari Mama Depok", owner: "Bu Ratna", city: "Depok", region: "Jawa Barat", country: "Indonesia", area: "Margonda", tier: "Reseller", carries: ["Busui", "Daster"], pickup: "Home pickup", cod: true, whatsapp: wa(12), since: "2023" },
	{ slug: "homewear-bekasi", shop: "Homewear Bekasi", owner: "Sinta", city: "Bekasi", region: "Jawa Barat", country: "Indonesia", area: "Harapan Indah", tier: "Reseller", carries: ["Pajama sets", "Kulot", "Hot pants"], pickup: "Delivery in Bekasi", cod: true, whatsapp: wa(13), since: "2024" },
	{ slug: "tidur-medan", shop: "Tidur Nyenyak Medan", owner: "Kak Rina", city: "Medan", region: "Sumatera Utara", country: "Indonesia", area: "Medan Johor", tier: "Grosir", carries: ["Daster", "Pajama sets"], pickup: "Home pickup", cod: true, whatsapp: wa(14), since: "2022" },
	{ slug: "daster-pekanbaru", shop: "Daster Kita Pekanbaru", owner: "Uni Mega", city: "Pekanbaru", region: "Riau", country: "Indonesia", area: "Tampan", tier: "Reseller", carries: ["Daster", "Kulot"], pickup: "Home pickup", cod: true, whatsapp: wa(15), since: "2024" },
	{ slug: "busui-makassar", shop: "Busui Makassar", owner: "Kak Ana", city: "Makassar", region: "Sulawesi Selatan", country: "Indonesia", area: "Panakkukang", tier: "Grosir", carries: ["Busui", "Baby", "Daster"], pickup: "Home pickup and courier", cod: true, whatsapp: wa(16), since: "2022" },
	{ slug: "baju-rumah-kl", shop: "Baju Rumah KL", owner: "Puan Aisyah", city: "Kuala Lumpur", region: "Wilayah Persekutuan", country: "Malaysia", area: "Wangsa Maju and Setapak", tier: "Agen", carries: ["Daster", "Busui", "Pajama sets"], pickup: "Pickup and same-day delivery in the Klang Valley", cod: false, whatsapp: wa(17), since: "2021" },
	{ slug: "kain-johor", shop: "Kain Lembut Johor", owner: "Kak Mira", city: "Johor Bahru", region: "Johor", country: "Malaysia", area: "Skudai", tier: "Grosir", carries: ["Pajama sets", "Busui"], pickup: "Pickup in Skudai", cod: false, whatsapp: wa(18), since: "2023" },
	{ slug: "daster-penang", shop: "Daster Pulau", owner: "Nurul", city: "Penang", region: "Pulau Pinang", country: "Malaysia", area: "Bayan Lepas", tier: "Reseller", carries: ["Daster", "Kulot"], pickup: "Tracked post across Malaysia", cod: false, whatsapp: wa(19), since: "2024" },
	{ slug: "lelap-sg", shop: "Rumah Lena SG", owner: "Siti", city: "Singapore", region: "Singapore", country: "Singapore", area: "Tampines and Bedok", tier: "Grosir", carries: ["Busui", "Pajama sets", "Baby"], pickup: "Pickup at Tampines MRT", cod: false, whatsapp: wa(20), since: "2022" },
];
