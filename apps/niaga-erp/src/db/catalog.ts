import type { Category, Salesperson, Territory, User, Warehouse } from "./types";

export const COMPANY = {
	name: "PT Sinar Niaga Distribusi",
	short: "Sinar Niaga",
	npwp: "00.000.000.0-000.000 (sample)",
	address: "Kawasan Industri Jababeka II, Jl. Industri Selatan 5 Blok GG-8, Cikarang, Bekasi 17530",
	phone: "+62 21 0890 4410",
	email: "finance@sinarniaga.example",
	bank: "BCA a/c 000-111-2222 (sample) a.n. PT Sinar Niaga Distribusi",
};

export const WAREHOUSES: Warehouse[] = [
	{
		id: "CKR",
		name: "Cikarang DC",
		city: "Cikarang, Bekasi",
		address: "Jl. Industri Selatan 5 Blok GG-8, Jababeka II, Cikarang",
		manager: "Yusuf Hidayat",
	},
	{
		id: "SDA",
		name: "Sidoarjo DC",
		city: "Sidoarjo, East Java",
		address: "Jl. Raya Berbek Industri II No. 14, Waru, Sidoarjo",
		manager: "Wahyu Prasetyo",
	},
];

export const TERRITORIES: Territory[] = [
	{ id: "JBD", name: "Jabodetabek", warehouseId: "CKR", color: "#1E3A8A" },
	{ id: "JBR", name: "West Java", warehouseId: "CKR", color: "#3A5FD0" },
	{ id: "JTG", name: "Central Java & DIY", warehouseId: "SDA", color: "#0F766E" },
	{ id: "JTM", name: "East Java & Bali", warehouseId: "SDA", color: "#B45309" },
];

export const TERRITORY_CITIES: Record<string, string[]> = {
	JBD: ["Jakarta Timur", "Jakarta Utara", "Jakarta Barat", "Bekasi", "Depok", "Bogor", "Tangerang"],
	JBR: ["Bandung", "Karawang", "Cirebon", "Purwakarta", "Sukabumi", "Tasikmalaya"],
	JTG: ["Semarang", "Surakarta", "Yogyakarta", "Magelang", "Tegal", "Kudus"],
	JTM: ["Surabaya", "Sidoarjo", "Malang", "Gresik", "Kediri", "Denpasar"],
};

export const STREETS = [
	"Jl. Raya Pasar Minggu",
	"Jl. Pemuda",
	"Jl. Diponegoro",
	"Jl. Ahmad Yani",
	"Jl. Gatot Subroto",
	"Jl. Merdeka",
	"Jl. Pahlawan",
	"Jl. Veteran",
	"Jl. Sudirman",
	"Jl. Kartini",
	"Jl. Imam Bonjol",
	"Jl. Raya Industri",
	"Jl. Kenanga",
	"Jl. Melati",
	"Jl. Cempaka Putih",
	"Jl. Raya Darmo",
	"Jl. Pandanaran",
	"Jl. Malioboro",
];

export const SALESPEOPLE: Salesperson[] = [
	{ id: "S01", name: "Dimas Pratama", territoryId: "JBD", email: "dimas.pratama@sinarniaga.example", phone: "+62 21 0890 4501", joined: "2021-03-01" },
	{ id: "S02", name: "Putri Anggraini", territoryId: "JBD", email: "putri.anggraini@sinarniaga.example", phone: "+62 21 0890 4502", joined: "2019-07-15" },
	{ id: "S03", name: "Reza Mahendra", territoryId: "JBD", email: "reza.mahendra@sinarniaga.example", phone: "+62 21 0890 4503", joined: "2023-01-09" },
	{ id: "S04", name: "Sinta Maharani", territoryId: "JBR", email: "sinta.maharani@sinarniaga.example", phone: "+62 21 0890 4504", joined: "2020-02-03" },
	{ id: "S05", name: "Bayu Saputra", territoryId: "JBR", email: "bayu.saputra@sinarniaga.example", phone: "+62 21 0890 4505", joined: "2022-05-23" },
	{ id: "S06", name: "Nur Aini Lestari", territoryId: "JBR", email: "nur.aini@sinarniaga.example", phone: "+62 21 0890 4506", joined: "2018-10-01" },
	{ id: "S07", name: "Fajar Nugroho", territoryId: "JTG", email: "fajar.nugroho@sinarniaga.example", phone: "+62 21 0890 4507", joined: "2020-08-17" },
	{ id: "S08", name: "Ayu Wulandari", territoryId: "JTG", email: "ayu.wulandari@sinarniaga.example", phone: "+62 21 0890 4508", joined: "2021-11-01" },
	{ id: "S09", name: "Galih Permana", territoryId: "JTG", email: "galih.permana@sinarniaga.example", phone: "+62 21 0890 4509", joined: "2024-02-12" },
	{ id: "S10", name: "Rina Kartika", territoryId: "JTM", email: "rina.kartika@sinarniaga.example", phone: "+62 21 0890 4510", joined: "2017-06-05" },
	{ id: "S11", name: "Andika Wibowo", territoryId: "JTM", email: "andika.wibowo@sinarniaga.example", phone: "+62 21 0890 4511", joined: "2022-09-19" },
	{ id: "S12", name: "Dewi Puspitasari", territoryId: "JTM", email: "dewi.puspita@sinarniaga.example", phone: "+62 21 0890 4512", joined: "2019-04-08" },
];

export const USERS: User[] = [
	{ role: "director", name: "Hendra Gunawan", title: "Sales Director", email: "hendra.gunawan@sinarniaga.example" },
	{ role: "admin", name: "Maya Lestari", title: "Sales & Logistics Admin", email: "maya.lestari@sinarniaga.example" },
	{ role: "finance", name: "Ratna Kusuma", title: "Finance & AR Lead", email: "ratna.kusuma@sinarniaga.example" },
	{ role: "sales", name: "Dimas Pratama", title: "Salesperson, Jabodetabek", email: "dimas.pratama@sinarniaga.example", salespersonId: "S01" },
];

export const ROLE_LABEL: Record<User["role"], string> = {
	director: "Sales Director",
	admin: "Admin",
	finance: "Finance",
	sales: "Salesperson",
};

export const DRIVERS: Record<"CKR" | "SDA", { name: string; vehicle: string }[]> = {
	CKR: [
		{ name: "Agus Setiawan", vehicle: "B 9142 FXK, CDD box truck" },
		{ name: "Joko Susilo", vehicle: "B 9518 FCU, Engkel box" },
		{ name: "Bambang Hartono", vehicle: "B 9033 KYA, CDD box truck" },
		{ name: "Rudi Hermawan", vehicle: "B 9771 FBN, L300 pickup" },
	],
	SDA: [
		{ name: "Slamet Riyadi Putra", vehicle: "W 8812 UB, CDD box truck" },
		{ name: "Eko Wahyudi", vehicle: "W 9045 NE, Engkel box" },
		{ name: "Heri Kurniawan", vehicle: "W 8327 UF, L300 pickup" },
	],
};

export const BANKS = ["BCA", "Mandiri", "BRI", "BNI", "BSI"];

export const RETURN_REASONS = [
	"Damaged in transit",
	"Near expiry on arrival",
	"Wrong item delivered",
	"Customer over-ordered",
	"Leaking or broken seal",
];

export const LOST_REASONS = ["Price too high", "Bought from another distributor", "Budget postponed", "No reply before validity"];

export const NAME_WORDS = [
	"Berkah",
	"Sumber Rejeki",
	"Maju Jaya",
	"Sentosa",
	"Makmur",
	"Harapan",
	"Cahaya",
	"Mulia",
	"Sejahtera",
	"Barokah",
	"Mandiri",
	"Lancar",
	"Bintang",
	"Mitra",
	"Karya",
	"Surya",
	"Mekar",
	"Tunas",
	"Nusa",
	"Indah",
	"Damai",
	"Sido Mulyo",
	"Langgeng",
	"Sri Rejeki",
	"Manunggal",
	"Prima",
	"Abadi",
	"Murni",
	"Anugerah",
	"Gemilang",
	"Purnama",
	"Melati",
	"Kencana",
	"Lestari",
	"Restu",
	"Sumber Makmur",
	"Rahayu",
	"Bahagia",
	"Pelangi",
	"Setia",
	"Jaya Baru",
	"Arta",
	"Dharma",
	"Wijaya",
	"Segar",
	"Sinar Pagi",
	"Tiga Saudara",
	"Dua Putri",
	"Kasih Ibu",
	"Rejeki Lancar",
];

export const FIRST_NAMES = [
	"Budi",
	"Siti",
	"Agus",
	"Dewi",
	"Hadi",
	"Lina",
	"Teguh",
	"Wati",
	"Yanto",
	"Ratna",
	"Iwan",
	"Fitri",
	"Hendro",
	"Sari",
	"Dedi",
	"Yuli",
	"Rahmat",
	"Indah",
	"Taufik",
	"Wulan",
	"Ari",
	"Novi",
	"Imam",
	"Kartini",
	"Bagus",
	"Mega",
	"Hasan",
	"Ika",
	"Ferry",
	"Lusi",
];

export const LAST_NAMES = [
	"Santoso",
	"Wijaya",
	"Kusumo",
	"Hartono",
	"Halim",
	"Setiadi",
	"Gunadi",
	"Susanto",
	"Purnomo",
	"Saputra",
	"Rahman",
	"Tanoto",
	"Suryadi",
	"Hidayat",
	"Siregar",
	"Nasution",
	"Pangaribuan",
	"Lubis",
	"Utomo",
	"Kurniawan",
];

/**
 * Product families. Each family expands into SKUs: one per variant and size.
 * `cost` is the distributor's cost of one piece for each size.
 */
export interface Family {
	brand: string;
	line: string;
	category: Category;
	variants: string[];
	sizes: { label: string; caseQty: number; cost: number; kg: number }[];
	shelf: number;
	popularity: number;
}

export const FAMILIES: Family[] = [
	// Beverages
	{ brand: "Tirta Sejuk", line: "Mineral Water", category: "Beverages", variants: ["Still"], sizes: [{ label: "330 ml", caseQty: 24, cost: 1650, kg: 8.4 }, { label: "600 ml", caseQty: 24, cost: 2300, kg: 15 }, { label: "1500 ml", caseQty: 12, cost: 4300, kg: 18.6 }], shelf: 540, popularity: 10 },
	{ brand: "Tirta Sejuk", line: "Sparkling Water", category: "Beverages", variants: ["Natural", "Lime"], sizes: [{ label: "330 ml", caseQty: 24, cost: 5200, kg: 8.6 }], shelf: 540, popularity: 3 },
	{ brand: "Teh Kebun", line: "Bottled Tea", category: "Beverages", variants: ["Jasmine", "Less Sugar", "Lemon", "Lychee"], sizes: [{ label: "350 ml PET", caseQty: 24, cost: 3400, kg: 9 }, { label: "500 ml PET", caseQty: 24, cost: 4500, kg: 12.6 }, { label: "200 ml carton", caseQty: 24, cost: 2600, kg: 5.2 }], shelf: 365, popularity: 9 },
	{ brand: "Kopi Tugu", line: "Coffee Drink", category: "Beverages", variants: ["Kopi Susu", "Gula Aren", "Black", "Mocha"], sizes: [{ label: "220 ml can", caseQty: 24, cost: 5600, kg: 6 }, { label: "1 L", caseQty: 12, cost: 21500, kg: 13 }], shelf: 300, popularity: 7 },
	{ brand: "Kopi Tugu", line: "3-in-1 Coffee", category: "Beverages", variants: ["Original", "Mocha", "Creamy", "Gula Aren"], sizes: [{ label: "10 x 20 g box", caseQty: 12, cost: 13200, kg: 2.8 }], shelf: 540, popularity: 6 },
	{ brand: "Segar Buah", line: "Juice Drink", category: "Beverages", variants: ["Orange", "Guava", "Mango", "Apple", "Mixed Fruit"], sizes: [{ label: "250 ml", caseQty: 24, cost: 3900, kg: 6.4 }, { label: "1 L", caseQty: 12, cost: 13800, kg: 13 }], shelf: 300, popularity: 5 },
	{ brand: "Isoton Max", line: "Isotonic Drink", category: "Beverages", variants: ["Original", "Lemon", "Grape"], sizes: [{ label: "350 ml", caseQty: 24, cost: 4300, kg: 9 }, { label: "500 ml", caseQty: 24, cost: 5400, kg: 12.6 }], shelf: 365, popularity: 6 },
	{ brand: "Susu Lembah", line: "UHT Milk", category: "Beverages", variants: ["Full Cream", "Chocolate", "Strawberry", "Low Fat"], sizes: [{ label: "125 ml", caseQty: 40, cost: 2700, kg: 5.4 }, { label: "200 ml", caseQty: 24, cost: 4600, kg: 5.2 }, { label: "1 L", caseQty: 12, cost: 17200, kg: 12.8 }], shelf: 240, popularity: 8 },
	{ brand: "Soda Ceria", line: "Soft Drink", category: "Beverages", variants: ["Cola", "Orange", "Strawberry", "Lemon Lime"], sizes: [{ label: "250 ml can", caseQty: 24, cost: 4100, kg: 6.6 }, { label: "390 ml PET", caseQty: 24, cost: 4700, kg: 10 }, { label: "1.5 L", caseQty: 12, cost: 11600, kg: 18.6 }], shelf: 270, popularity: 7 },
	{ brand: "Jahe Hangat", line: "Ginger Drink", category: "Beverages", variants: ["Original", "Susu", "Madu"], sizes: [{ label: "5 x 25 g box", caseQty: 24, cost: 8900, kg: 3.4 }], shelf: 540, popularity: 3 },
	{ brand: "Energi Plus", line: "Energy Drink", category: "Beverages", variants: ["Original", "Berry"], sizes: [{ label: "150 ml", caseQty: 30, cost: 4800, kg: 5.4 }], shelf: 365, popularity: 4 },
	{ brand: "Sari Kelapa", line: "Coconut Water", category: "Beverages", variants: ["Original", "Pandan"], sizes: [{ label: "330 ml", caseQty: 24, cost: 6200, kg: 8.6 }, { label: "1 L", caseQty: 12, cost: 16900, kg: 13 }], shelf: 270, popularity: 3 },
	{ brand: "Teh Kebun", line: "Green Tea", category: "Beverages", variants: ["Original", "Honey", "Jasmine"], sizes: [{ label: "350 ml PET", caseQty: 24, cost: 3700, kg: 9 }], shelf: 365, popularity: 5 },
	// Snacks
	{ brand: "Krispi", line: "Potato Chips", category: "Snacks", variants: ["Original", "BBQ", "Sour Cream", "Seaweed", "Balado"], sizes: [{ label: "15 g", caseQty: 60, cost: 1700, kg: 1.6 }, { label: "68 g", caseQty: 30, cost: 8200, kg: 2.6 }, { label: "120 g", caseQty: 20, cost: 13600, kg: 3 }], shelf: 270, popularity: 8 },
	{ brand: "Renyah", line: "Cassava Chips", category: "Snacks", variants: ["Original", "Balado Pedas", "Keju"], sizes: [{ label: "60 g", caseQty: 30, cost: 5400, kg: 2.2 }, { label: "140 g", caseQty: 20, cost: 10800, kg: 3.2 }], shelf: 240, popularity: 5 },
	{ brand: "Gurih Nusa", line: "Peanuts", category: "Snacks", variants: ["Kacang Bawang", "Kacang Telur", "Kacang Kulit"], sizes: [{ label: "70 g", caseQty: 40, cost: 4600, kg: 3.2 }, { label: "250 g", caseQty: 20, cost: 14900, kg: 5.4 }], shelf: 300, popularity: 5 },
	{ brand: "Wafer Rara", line: "Wafer", category: "Snacks", variants: ["Chocolate", "Vanilla", "Strawberry", "Cheese"], sizes: [{ label: "21 g", caseQty: 120, cost: 950, kg: 3 }, { label: "140 g", caseQty: 24, cost: 9200, kg: 3.8 }], shelf: 365, popularity: 7 },
	{ brand: "Biskuit Pagi", line: "Biscuits", category: "Snacks", variants: ["Marie", "Kelapa", "Susu", "Cream Crackers", "Choco Sandwich"], sizes: [{ label: "150 g", caseQty: 24, cost: 6900, kg: 4.2 }, { label: "300 g", caseQty: 12, cost: 12800, kg: 4.4 }], shelf: 365, popularity: 7 },
	{ brand: "Kakao Kita", line: "Chocolate Bar", category: "Snacks", variants: ["Milk", "Dark", "Almond", "Crispy"], sizes: [{ label: "35 g", caseQty: 48, cost: 6200, kg: 2 }, { label: "100 g", caseQty: 24, cost: 15400, kg: 2.8 }], shelf: 300, popularity: 5 },
	{ brand: "Permen Segar", line: "Hard Candy", category: "Snacks", variants: ["Mint", "Kopi", "Jahe", "Buah"], sizes: [{ label: "135 g bag", caseQty: 24, cost: 7600, kg: 3.6 }], shelf: 540, popularity: 4 },
	{ brand: "Jeli Ceria", line: "Jelly Cup", category: "Snacks", variants: ["Mixed Fruit", "Lychee", "Mango"], sizes: [{ label: "15 x 15 g bag", caseQty: 24, cost: 8400, kg: 6.2 }], shelf: 270, popularity: 4 },
	{ brand: "Laut Biru", line: "Seaweed Snack", category: "Snacks", variants: ["Original", "Spicy", "Teriyaki"], sizes: [{ label: "4.5 g", caseQty: 72, cost: 3300, kg: 1.4 }, { label: "36 g", caseQty: 24, cost: 18800, kg: 1.8 }], shelf: 365, popularity: 3 },
	{ brand: "Jagung Pop", line: "Popcorn", category: "Snacks", variants: ["Caramel", "Butter", "Cheese"], sizes: [{ label: "65 g", caseQty: 30, cost: 6600, kg: 2.4 }], shelf: 240, popularity: 3 },
	{ brand: "Udang Laut", line: "Prawn Crackers", category: "Snacks", variants: ["Original", "Pedas", "Bawang"], sizes: [{ label: "50 g", caseQty: 40, cost: 3900, kg: 2.4 }, { label: "200 g", caseQty: 20, cost: 13400, kg: 4.4 }], shelf: 270, popularity: 4 },
	// Household
	{ brand: "Bersih Kilat", line: "Detergent Powder", category: "Household", variants: ["Lemon Fresh", "Floral"], sizes: [{ label: "50 g sachet", caseQty: 144, cost: 920, kg: 7.6 }, { label: "800 g", caseQty: 12, cost: 15600, kg: 10 }, { label: "1.8 kg", caseQty: 6, cost: 31800, kg: 11.2 }], shelf: 1080, popularity: 9 },
	{ brand: "Bersih Kilat", line: "Liquid Detergent", category: "Household", variants: ["Lemon Fresh", "Floral", "Sensitive"], sizes: [{ label: "750 ml refill", caseQty: 12, cost: 17400, kg: 9.6 }, { label: "1.6 L refill", caseQty: 6, cost: 33900, kg: 10.2 }], shelf: 1080, popularity: 6 },
	{ brand: "Lembut Wangi", line: "Fabric Softener", category: "Household", variants: ["Pink Blossom", "Blue Fresh", "Morning Dew"], sizes: [{ label: "20 ml sachet", caseQty: 144, cost: 640, kg: 3.4 }, { label: "800 ml refill", caseQty: 12, cost: 14800, kg: 10.4 }], shelf: 1080, popularity: 6 },
	{ brand: "Kilau Piring", line: "Dishwashing Liquid", category: "Household", variants: ["Jeruk Nipis", "Green Tea"], sizes: [{ label: "400 ml pouch", caseQty: 24, cost: 7900, kg: 10.4 }, { label: "780 ml pouch", caseQty: 12, cost: 13900, kg: 10 }, { label: "800 ml bottle", caseQty: 12, cost: 16500, kg: 10.6 }], shelf: 1080, popularity: 8 },
	{ brand: "Lantai Bersih", line: "Floor Cleaner", category: "Household", variants: ["Lavender", "Sereh", "Apple"], sizes: [{ label: "800 ml", caseQty: 12, cost: 12400, kg: 10.4 }, { label: "1.6 L", caseQty: 6, cost: 22800, kg: 10.2 }], shelf: 1080, popularity: 5 },
	{ brand: "Basmi", line: "Insect Spray", category: "Household", variants: ["Original", "Lavender", "Jeruk"], sizes: [{ label: "600 ml", caseQty: 12, cost: 31500, kg: 8.6 }], shelf: 1080, popularity: 4 },
	{ brand: "Basmi", line: "Mosquito Coil", category: "Household", variants: ["Original", "Lavender"], sizes: [{ label: "10 coil box", caseQty: 60, cost: 4300, kg: 9 }], shelf: 1440, popularity: 4 },
	{ brand: "Kinclong", line: "Bathroom Cleaner", category: "Household", variants: ["Ocean", "Pine"], sizes: [{ label: "500 ml", caseQty: 12, cost: 11200, kg: 6.6 }, { label: "1 L", caseQty: 12, cost: 19800, kg: 12.8 }], shelf: 1080, popularity: 3 },
	{ brand: "Tisu Halus", line: "Tissue", category: "Household", variants: ["Facial 250 sheets", "Toilet Roll 4s", "Napkin 50 sheets", "Travel 10 packs"], sizes: [{ label: "pack", caseQty: 24, cost: 10200, kg: 6 }], shelf: 1440, popularity: 6 },
	{ brand: "Kaca Jernih", line: "Glass Cleaner", category: "Household", variants: ["Spray", "Refill"], sizes: [{ label: "500 ml", caseQty: 12, cost: 11900, kg: 6.4 }], shelf: 1080, popularity: 2 },
	{ brand: "Sinar Putih", line: "Bleach", category: "Household", variants: ["Regular", "Floral"], sizes: [{ label: "500 ml", caseQty: 24, cost: 5900, kg: 12.8 }, { label: "1 L", caseQty: 12, cost: 10400, kg: 12.6 }], shelf: 720, popularity: 3 },
	{ brand: "Plastik Kuat", line: "Trash Bags", category: "Household", variants: ["Small", "Medium", "Large"], sizes: [{ label: "roll of 20", caseQty: 48, cost: 7300, kg: 7.2 }], shelf: 1800, popularity: 3 },
	{ brand: "Harum Ruang", line: "Air Freshener", category: "Household", variants: ["Jasmine", "Ocean", "Lemongrass"], sizes: [{ label: "300 ml spray", caseQty: 24, cost: 16800, kg: 8.8 }, { label: "70 g gel", caseQty: 48, cost: 7900, kg: 4.2 }], shelf: 1080, popularity: 3 },
	// Personal care
	{ brand: "Senyum Segar", line: "Toothpaste", category: "Personal care", variants: ["Herbal", "Whitening", "Fresh Mint", "Kids Strawberry"], sizes: [{ label: "75 g", caseQty: 48, cost: 6200, kg: 4.8 }, { label: "150 g", caseQty: 36, cost: 11300, kg: 6.4 }, { label: "190 g", caseQty: 24, cost: 13900, kg: 5.6 }], shelf: 1080, popularity: 8 },
	{ brand: "Senyum Segar", line: "Toothbrush", category: "Personal care", variants: ["Soft", "Medium", "Kids"], sizes: [{ label: "single", caseQty: 144, cost: 4200, kg: 3.6 }], shelf: 1800, popularity: 4 },
	{ brand: "Lembut Kulit", line: "Bar Soap", category: "Personal care", variants: ["Fresh", "Rose", "Antibacterial", "Lemon"], sizes: [{ label: "85 g", caseQty: 144, cost: 2900, kg: 13.2 }, { label: "110 g", caseQty: 72, cost: 3900, kg: 8.6 }], shelf: 1080, popularity: 7 },
	{ brand: "Lembut Kulit", line: "Body Wash", category: "Personal care", variants: ["Fresh", "Rose", "Antibacterial"], sizes: [{ label: "250 ml bottle", caseQty: 24, cost: 15900, kg: 6.8 }, { label: "450 ml pouch", caseQty: 12, cost: 19800, kg: 6 }], shelf: 1080, popularity: 6 },
	{ brand: "Rambut Indah", line: "Shampoo", category: "Personal care", variants: ["Anti Dandruff", "Hijab Fresh", "Smooth & Shine", "Black Shine"], sizes: [{ label: "10 ml sachet", caseQty: 288, cost: 430, kg: 3.6 }, { label: "170 ml", caseQty: 24, cost: 16800, kg: 4.8 }, { label: "340 ml", caseQty: 12, cost: 29800, kg: 4.8 }], shelf: 1080, popularity: 7 },
	{ brand: "Bayi Ceria", line: "Baby Care", category: "Personal care", variants: ["Powder 100 g", "Oil 50 ml", "Wipes 50s", "Baby Soap 75 g", "Hair Lotion 100 ml"], sizes: [{ label: "each", caseQty: 36, cost: 9600, kg: 4.4 }], shelf: 1080, popularity: 4 },
	{ brand: "Wangi Segar", line: "Deodorant", category: "Personal care", variants: ["Fresh", "Active", "Floral"], sizes: [{ label: "50 ml roll-on", caseQty: 24, cost: 16200, kg: 2.4 }], shelf: 1080, popularity: 4 },
	{ brand: "Wangi Segar", line: "Cologne", category: "Personal care", variants: ["Aqua", "Citrus", "Floral"], sizes: [{ label: "100 ml", caseQty: 24, cost: 14100, kg: 3.6 }], shelf: 1080, popularity: 3 },
	{ brand: "Pelembap Sejuk", line: "Body Lotion", category: "Personal care", variants: ["Aloe", "Milk", "UV Bright"], sizes: [{ label: "100 ml", caseQty: 24, cost: 11600, kg: 3.4 }, { label: "200 ml", caseQty: 24, cost: 19800, kg: 5.8 }], shelf: 1080, popularity: 5 },
	{ brand: "Bersih Muka", line: "Facial Wash", category: "Personal care", variants: ["Acne Care", "Brightening", "Oil Control"], sizes: [{ label: "50 g", caseQty: 48, cost: 11400, kg: 3.2 }, { label: "100 g", caseQty: 24, cost: 19200, kg: 3 }], shelf: 1080, popularity: 5 },
	{ brand: "Nyaman", line: "Sanitary Pads", category: "Personal care", variants: ["Day Wing", "Night Wing", "Slim"], sizes: [{ label: "8 pads", caseQty: 48, cost: 5900, kg: 4.2 }, { label: "16 pads", caseQty: 24, cost: 10800, kg: 4 }], shelf: 1440, popularity: 5 },
	{ brand: "Cukur Rapi", line: "Razor", category: "Personal care", variants: ["Twin Blade", "Triple Blade"], sizes: [{ label: "2 pcs pack", caseQty: 72, cost: 6100, kg: 2 }], shelf: 1800, popularity: 2 },
	{ brand: "Hangat Nusa", line: "Eucalyptus Oil", category: "Personal care", variants: ["Classic"], sizes: [{ label: "30 ml", caseQty: 48, cost: 9800, kg: 3 }, { label: "60 ml", caseQty: 48, cost: 17600, kg: 5 }, { label: "120 ml", caseQty: 24, cost: 31200, kg: 4.6 }], shelf: 1080, popularity: 4 },
	{ brand: "Tangan Bersih", line: "Hand Sanitizer", category: "Personal care", variants: ["Aloe", "Lemon"], sizes: [{ label: "60 ml", caseQty: 48, cost: 6400, kg: 3.6 }, { label: "500 ml pump", caseQty: 12, cost: 26400, kg: 6.8 }], shelf: 720, popularity: 3 },
	{ brand: "Lembut Kulit", line: "Hand Soap", category: "Personal care", variants: ["Fresh", "Rose", "Antibacterial"], sizes: [{ label: "250 ml pump", caseQty: 24, cost: 12900, kg: 7 }, { label: "400 ml refill", caseQty: 12, cost: 14600, kg: 5.4 }], shelf: 1080, popularity: 4 },
	{ brand: "Bedak Segar", line: "Talc", category: "Personal care", variants: ["Fresh", "Cool", "Floral"], sizes: [{ label: "100 g", caseQty: 36, cost: 8700, kg: 4.4 }], shelf: 1440, popularity: 3 },
];

export const CATEGORY_PREFIX: Record<Category, string> = {
	Beverages: "BV",
	Snacks: "SN",
	Household: "HH",
	"Personal care": "PC",
};
