import type { Industry } from "./types";

export const INDUSTRIES: Industry[] = [
	{
		id: "fmcg",
		name: "FMCG and distribution",
		icon: "cart",
		photo: "wh-team",
		photoAlt: "Warehouse team checking pallets of packaged goods before loading",
		tagline: "Keeping distributors stocked on every island",
		body:
			"Food, drinks and household goods move in high volume on thin margins, and an empty shelf in Makassar costs more than the freight. We run regular sea and truck schedules from Java factories to distributors across Indonesia, with stock held close to demand in Cikarang and Surabaya.",
		solutions: [
			{ challenge: "Distributors outside Java run short between sailings", answer: "Fixed weekly FCL slots on Jakarta and Surabaya lanes, booked a month ahead so every sailing carries your stock" },
			{ challenge: "Mixed loads of many SKUs for one customer", answer: "LCL consolidation at our CFS, with a per-SKU Packing List checked at stuffing and again at devanning" },
			{ challenge: "Expiry dates and batch recalls", answer: "Batch and expiry captured at inbound in our fulfilment centres, picked first-expiry-first-out" },
			{ challenge: "Peaks before Lebaran", answer: "Extra trucks and sailings planned with you from eight weeks out, loaded before the truck bans start" },
		],
		services: ["sea-freight", "trucking", "warehousing-fulfilment"],
		example: {
			title: "Sample scenario: a snack maker supplying Sulawesi",
			body:
				"A fictional snack producer in Cikarang ships to four distributors in Makassar. Instead of weekly LCL, it books two 40' HC containers a week from Tanjung Priok, trucked straight from the factory, with stock checked and delivered by our Makassar hub.",
			figures: [
				{ label: "Containers per week", value: "2 x 40' HC" },
				{ label: "Port to port", value: "4 to 5 days" },
				{ label: "Distributors served", value: "4" },
			],
		},
	},
	{
		id: "e-commerce",
		name: "E-commerce and marketplace sellers",
		icon: "package",
		photo: "parcel-sort",
		photoAlt: "Parcels being sorted by courier on a conveyor line",
		tagline: "Same-day dispatch from Cikarang and Surabaya",
		body:
			"Online sellers live by dispatch times and accurate stock counts. We store your inventory in our fulfilment centres, pick and pack orders as they arrive, and hand them to the couriers your buyers chose before the day ends.",
		solutions: [
			{ challenge: "Orders spread across several marketplaces", answer: "Orders arrive by CSV or API, and stock levels go back so listings never oversell" },
			{ challenge: "Buyers expect same-day dispatch", answer: "Orders received by 14:00 WIB are packed and handed to couriers the same day" },
			{ challenge: "Slow delivery to East Java and Bali from Jakarta", answer: "Split stock between Cikarang and Surabaya Margomulyo so each order ships from the nearer centre" },
			{ challenge: "Harbolnas volume spikes", answer: "Extra pick shifts booked ahead, with courier pickups added through the evening" },
		],
		services: ["warehousing-fulfilment", "trucking", "air-cargo"],
		example: {
			title: "Sample scenario: a skincare brand on three marketplaces",
			body:
				"A fictional skincare seller holds stock in both fulfilment centres and connects through the API. On an average day it ships 1,200 orders of about two lines each, handed to JNE, J&T Express and SiCepat.",
			figures: [
				{ label: "Orders per day", value: "1,200" },
				{ label: "Pick and pack per day", value: "Rp 6.000.000 (2,400 lines)" },
				{ label: "Pallets stored", value: "180" },
			],
		},
	},
	{
		id: "mining-energy",
		name: "Mining and energy",
		icon: "pickaxe",
		photo: "mining-loader",
		photoAlt: "Heavy loader moving ore at an open-pit mine",
		tagline: "Heavy equipment and spares to remote sites",
		body:
			"Mines and energy sites in Kalimantan, Sulawesi and Papua depend on spares arriving on time and heavy units arriving in one piece. We plan barges, lowbeds and air charters, and hold critical stock at our Balikpapan yard.",
		solutions: [
			{ challenge: "A broken part stops a haul fleet", answer: "Air cargo to BPN, UPG or DJJ with next-day delivery on most lanes, and charter desk planning above 3,000 kg" },
			{ challenge: "Oversized units with no port crane at site", answer: "Flat-top barges and landing craft to river jetties, then lowbeds with escort and permits" },
			{ challenge: "Fuels, lubricants and chemicals", answer: "Dangerous goods accepted with MSDS and DG declaration; explosives planned through the project desk only" },
		],
		services: ["project-cargo", "sea-freight", "air-cargo"],
		example: {
			title: "Sample scenario: moving a 40 tonne excavator to a coal site",
			body:
				"A fictional contractor needed an excavator moved from Surabaya to a site north of Samarinda. We loaded it on a flat-top barge to Balikpapan, staged it in our laydown yard, then ran it on a lowbed with escort to site.",
			figures: [
				{ label: "Unit weight", value: "40 tonnes" },
				{ label: "Barge to Balikpapan", value: "6 days" },
				{ label: "Lowbed to site", value: "2 days" },
			],
		},
	},
	{
		id: "construction",
		name: "Construction and building materials",
		icon: "building",
		photo: "construction-rebar",
		photoAlt: "Bundles of steel rebar stacked at a construction site",
		tagline: "Steel, cement and fit-out materials, delivered to schedule",
		body:
			"Building projects need heavy materials in the right order, not all at once. We schedule FCL, breakbulk and truck deliveries against your project plan and deliver to site gates with the paperwork your site team needs.",
		solutions: [
			{ challenge: "Rebar and steel too long for a standard container", answer: "40 ft trailers on Java and breakbulk or flat-rack on sea lanes, lashed to a written plan" },
			{ challenge: "Site gates with tight unloading windows", answer: "Deliveries booked to a time slot, with the driver's details and Surat Jalan sent the day before" },
			{ challenge: "Many suppliers feeding one site", answer: "Consolidation at our Jakarta or Surabaya hub and one weekly shipment to the island site" },
		],
		services: ["trucking", "sea-freight", "project-cargo"],
		example: {
			title: "Sample scenario: fit-out materials for a hotel in Balikpapan",
			body:
				"A fictional contractor bought tiles, sanitaryware and fittings from 11 suppliers on Java. We collected and consolidated them in Surabaya and shipped weekly 40' GP containers to Balikpapan for delivery to site.",
			figures: [
				{ label: "Suppliers consolidated", value: "11" },
				{ label: "Surabaya to Balikpapan", value: "3 to 4 days port to port" },
				{ label: "Containers shipped", value: "14 x 40' GP" },
			],
		},
	},
];
