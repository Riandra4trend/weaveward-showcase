import { daysLabel } from "../lib/pricing";
import { HUB_BY_CODE } from "./hubs";
import { CITY_BY_ID, LANES, TRUCK_LANES, findLane, roadKm, truckDays } from "./network";
import type { HubCode, Service, ServiceSlug } from "./types";


function portLabel(code: HubCode): string {
	const item = HUB_BY_CODE[code];
	return `${item.city} (${item.port})`;
}

function airportCode(code: HubCode): string {
	const match = /\(([A-Z]{3})\)/.exec(HUB_BY_CODE[code].airport);
	return match ? match[1] : code;
}

function laneDays(a: HubCode, b: HubCode, mode: "sea" | "air"): string {
	const lane = findLane(a, b);
	if (!lane) return "";
	return daysLabel(mode === "sea" ? lane.seaDays : lane.airDays);
}

function truckRow(from: string, to: string): string[] {
	const a = CITY_BY_ID[from];
	const b = CITY_BY_ID[to];
	const km = roadKm(a, b);
	return [`${a.name} to ${b.name}`, `${km.toLocaleString("en-US")} km`, daysLabel(truckDays(km, "truck-ftl")), daysLabel(truckDays(km, "truck-ltl"))];
}

function truckDaysBetween(from: string, to: string, mode: "truck-ftl" | "truck-ltl"): string {
	return daysLabel(truckDays(roadKm(CITY_BY_ID[from], CITY_BY_ID[to]), mode));
}

export const SERVICES: Service[] = [
	{
		slug: "sea-freight",
		name: "Sea freight",
		code: "SEA",
		icon: "ship",
		tagline: "FCL and LCL between six island hubs, every week",
		summary: "Inter-island FCL and LCL sea freight from Tanjung Priok and Tanjung Perak. Jakarta to Makassar in 4 to 5 days, LCL charged per W/M, minimum 1 W/M.",
		intro:
			"We move containers and consolidated cargo between Jakarta, Surabaya, Makassar, Medan, Balikpapan and Jayapura on scheduled domestic sailings. Book a full 20' or 40' container, or share one through our CFS and pay only for the space your cargo takes. Pickup, stuffing, port handling and delivery at the other end can sit on one quote.",
		photo: "hero-port",
		photoAlt: "Container cranes working a domestic vessel at Tanjung Priok in the early morning",
		detailPhoto: "ship-bow",
		detailPhotoAlt: "Bow of a loaded container ship heading out of port into open water",
		keyFacts: [
			{ label: "Jakarta to Makassar", value: laneDays("JKT", "MKS", "sea") },
			{ label: "Surabaya to Jayapura", value: laneDays("SUB", "DJJ", "sea") },
			{ label: "Jakarta to Surabaya sailings", value: `${findLane("JKT", "SUB")?.sailingsPerWeek ?? 0} per week` },
			{ label: "LCL minimum", value: "1 W/M" },
		],
		covers: [
			{ title: "Full container load (FCL)", body: "20' GP, 40' GP, 40' HC and 20' reefer containers, port to port or door to door, with empty pickup and laden return handled by our trucks." },
			{ title: "Less than container load (LCL)", body: "Hand over a few pallets at our Jakarta or Surabaya CFS. We consolidate, seal and ship them, then devan at the destination hub for pickup or delivery." },
			{ title: "Pickup and stuffing", body: "Our trucks collect from your factory or warehouse on Java, and our CFS crews stuff and lash the container with a photo record of every load." },
			{ title: "Destination delivery", body: "Hubs in Makassar, Medan, Balikpapan and Jayapura deliver onward to your consignee, with proof of delivery sent the same day." },
			{ title: "Reefer cargo", body: "Chilled and frozen food, pharmaceuticals and seeds in 20' reefers with set points from -25 to +25 °C and temperature logs on request." },
			{ title: "Cargo insurance", body: "Optional cover at 0.2% of declared value, minimum Rp 100.000, arranged when you book." },
		],
		transit: {
			caption: "Port to port transit on every Armada sea lane",
			columns: ["Lane", "Port to port", "Sailings per week", "Routing"],
			rows: LANES.map((lane) => [
				`${portLabel(lane.a)} to ${portLabel(lane.b)}`,
				daysLabel(lane.seaDays),
				String(lane.sailingsPerWeek),
				lane.via ? `via ${HUB_BY_CODE[lane.via].city}` : "Direct",
			]),
			note: "Transit is the same in both directions and counts from vessel departure to arrival. LCL adds the CFS cut-off (2 working days before sailing) and 1 to 2 days for devanning at destination.",
		},
		documents: [
			{ name: "Surat Jalan", note: "Delivery order from the shipper listing every item, signed at pickup" },
			{ name: "Packing List", note: "Pieces, dimensions and weights per package, used to plan stuffing and charge LCL" },
			{ name: "Commercial Invoice", note: "Needed for insurance and for regulated goods; values should match the declared value" },
			{ name: "Bill of Lading", note: "Issued by us after sailing; the consignee shows it or a release letter to collect" },
			{ name: "MSDS and DG declaration", note: "Required for any dangerous goods, with the UN number and class on every package" },
			{ name: "Karantina certificate", note: "For plants, animals and some foods leaving or entering islands with quarantine checks" },
			{ name: "NPWP and NIB", note: "Shipper tax number and business number, needed once when your account is opened" },
		],
		limits: [
			{ label: "LCL charge basis", value: "Greater of CBM (L x W x H / 1,000,000) and gross tonnes, minimum 1 W/M" },
			{ label: "LCL max piece", value: "1,200 x 240 x 240 cm and 5,000 kg" },
			{ label: "20' GP", value: "21,700 kg, 33 CBM" },
			{ label: "40' GP / 40' HC", value: "26,500 kg, 67 CBM / 26,400 kg, 76 CBM" },
			{ label: "20' Reefer", value: "20,000 kg, 28 CBM, -25 to +25 °C" },
			{ label: "Cut-offs", value: "LCL at CFS 2 working days before sailing; FCL gate-in 24 hours before vessel closing" },
			{ label: "Dangerous goods", value: "Classes 1 and 7 through the project desk only; other classes with DG surcharge, MSDS and DG declaration" },
		],
		faqs: [
			{
				question: "How is LCL charged?",
				answer: "Per W/M (revenue tonne): we compare the volume in CBM with the gross weight in tonnes and charge the greater, with a minimum of 1 W/M. Three pallets of 1.2 x 1.0 x 1.5 m weighing 600 kg in total are 5.4 CBM against 0.6 tonnes, so you pay for 5.4 W/M.",
			},
			{
				question: "When does LCL become more expensive than a full container?",
				answer: "On Jakarta to Makassar, LCL is Rp 780.000 per W/M and a 20' container is Rp 8.900.000, so once your cargo passes about 11.4 W/M a 20' is cheaper (11.5 W/M by LCL costs Rp 8.970.000) and stays sealed from door to door.",
			},
			{
				question: "What are the cut-off times?",
				answer: "LCL cargo must be at our CFS 2 working days before sailing. Full containers must gate in at the terminal 24 hours before vessel closing. Missing a cut-off moves you to the next sailing.",
			},
			{
				question: "Can you ship to Jayapura every week?",
				answer: "Yes. There is one sailing a week from Surabaya (9 to 11 days) and one from Jakarta (11 to 13 days). Book early in the week so cargo reaches the CFS before cut-off.",
			},
			{
				question: "Is PPN charged on sea freight?",
				answer: "PPN 11% applies to freight and other charges. Cargo insurance, if you add it, is not subject to PPN.",
			},
		],
		quoteMode: "sea-lcl",
	},
	{
		slug: "trucking",
		name: "Trucking",
		code: "TRK",
		icon: "truck",
		tagline: "Full and shared trucks along Java and over to Bali",
		summary: `FTL and LTL trucking across Java and to Bali, from CDE to 40 ft trailers. Jakarta to Surabaya in ${truckDaysBetween("jakarta", "surabaya", "truck-ftl")} by full truck, LTL from 50 kg.`,
		intro:
			"Our own fleet based in Jakarta and Surabaya runs the Trans Java toll road every day, with partner trucks for peaks. Book a dedicated truck sized to your load, or send a few pallets on a shared LTL run and pay by chargeable weight. Every truck is GPS tracked and every delivery ends with a signed Surat Jalan photo.",
		photo: "truck-jakarta",
		photoAlt: "Armada box truck leaving a distribution yard in North Jakarta",
		detailPhoto: "truck-highway",
		detailPhotoAlt: "Wingbox truck travelling on a toll road through the Java countryside",
		keyFacts: [
			{ label: "Jakarta to Surabaya FTL", value: truckDaysBetween("jakarta", "surabaya", "truck-ftl") },
			{ label: "Surabaya to Denpasar FTL", value: truckDaysBetween("surabaya", "denpasar", "truck-ftl") },
			{ label: "Largest truck", value: "Trailer 40 ft, 25,000 kg" },
			{ label: "LTL minimum", value: "50 kg" },
		],
		covers: [
			{ title: "Full truck load (FTL)", body: "One truck for your cargo only, from a CDE engkel for 2,500 kg up to a 40 ft trailer for 25,000 kg, loaded at your dock and driven straight to the consignee." },
			{ title: "Less than truck load (LTL)", body: "Pallets and cartons from 50 kg, consolidated at our Jakarta or Surabaya hub and delivered on scheduled runs." },
			{ title: "Bali deliveries", body: "Trucks cross on the Ketapang to Gilimanuk ferry and deliver across Denpasar, Badung and Gianyar." },
			{ title: "Port and CFS drayage", body: "Container pickup and return at Tanjung Priok and Tanjung Perak, linked to our sea freight bookings." },
			{ title: "Tracking and proof of delivery", body: "GPS positions every 5 minutes on the customer portal and a photo of the signed Surat Jalan on arrival." },
		],
		transit: {
			caption: "Road distance and transit on our main trucking lanes",
			columns: ["Lane", "Road distance", "FTL", "LTL"],
			rows: TRUCK_LANES.map((lane) => truckRow(lane.from, lane.to)),
			note: "Road distance is an estimate. FTL counts from loading to delivery; LTL adds a consolidation day at the hub. Odd and even plate rules and holiday truck bans can add a day.",
		},
		documents: [
			{ name: "Surat Jalan", note: "Travels with the driver and is signed by the consignee on delivery" },
			{ name: "Packing List", note: "Pieces, dimensions and weights, so we can confirm chargeable weight and truck size" },
			{ name: "Commercial Invoice", note: "Needed when you add insurance or ship high-value goods" },
			{ name: "MSDS and DG declaration", note: "For dangerous goods, together with the correct placards on the truck" },
			{ name: "NPWP and NIB", note: "Shipper tax number and business number, given once when your account is opened" },
		],
		limits: [
			{ label: "LTL chargeable weight", value: "Greater of actual and L x W x H / 4000 (1 CBM = 250 kg), minimum 50 kg" },
			{ label: "LTL max piece", value: "600 x 240 x 240 cm and 3,000 kg" },
			{ label: "LTL above 5,000 kg", value: "We suggest a full truck" },
			{ label: "CDE / CDD", value: "2,500 kg, 12 CBM / 4,500 kg, 18 CBM" },
			{ label: "Fuso / Tronton wingbox", value: "8,000 kg, 32 CBM / 15,000 kg, 45 CBM" },
			{ label: "Trailer 40 ft", value: "25,000 kg, 67 CBM" },
			{ label: "Coverage", value: "Java and Bali (Ketapang to Gilimanuk ferry)" },
		],
		faqs: [
			{
				question: "Which truck do I need?",
				answer: "Pick the smallest truck that fits both weight and volume. 10 pallets at 450 kg each (4,500 kg, about 18 CBM) fill a CDD exactly; 14 pallets need a Fuso, which takes 8,000 kg and 32 CBM.",
			},
			{
				question: "How is LTL charged?",
				answer: "By chargeable weight: the greater of actual weight and L x W x H in cm divided by 4000, with a 50 kg minimum. A 120 x 100 x 100 cm pallet weighing 180 kg is charged as 300 kg.",
			},
			{
				question: "Do you deliver to Bali?",
				answer: "Yes. Trucks cross from Ketapang to Gilimanuk by ferry. Surabaya to Denpasar takes " +
					truckDaysBetween("surabaya", "denpasar", "truck-ftl") +
					" by full truck.",
			},
			{
				question: "Do you run during Lebaran?",
				answer: "The government restricts trucks with three or more axles on toll roads around Lebaran and other long holidays. We publish the ban dates and plan loads before and after them.",
			},
		],
		quoteMode: "truck-ftl",
	},
	{
		slug: "air-cargo",
		name: "Air cargo",
		code: "AIR",
		icon: "plane",
		tagline: "Next day between major airports, two to four days to Papua",
		summary: "Domestic air cargo between CGK, SUB, UPG, KNO, BPN and DJJ. Jakarta to Surabaya next day, chargeable weight on a 6000 divisor, minimum 10 kg.",
		intro:
			"When stock has to arrive tomorrow, we book space on scheduled passenger and freighter flights from our desks at six airports. We collect, weigh and label your cargo, lodge the SMU, and deliver from the destination airport. Rates are per chargeable kilogram, with no extra fee for documents.",
		photo: "air-loading",
		photoAlt: "Ground crew loading cargo containers into the hold of a narrow-body aircraft",
		detailPhoto: "air-night",
		detailPhotoAlt: "Cargo aircraft on a lit apron at night before departure",
		keyFacts: [
			{ label: "Jakarta to Surabaya", value: laneDays("JKT", "SUB", "air") },
			{ label: "Jakarta to Jayapura", value: laneDays("JKT", "DJJ", "air") },
			{ label: "Volumetric divisor", value: "6000" },
			{ label: "Minimum", value: "10 kg" },
		],
		covers: [
			{ title: "Airport to airport", body: "Drop cargo at our desk at CGK, SUB, UPG, KNO, BPN or DJJ and collect at the other end." },
			{ title: "Door to door", body: "Pickup on Java by our trucks and delivery from the destination airport by the local hub team." },
			{ title: "Heavy and tall pieces", body: "Pieces over 150 kg or 160 cm high go on freighter flights, up to 300 x 240 x 160 cm and 1,500 kg per piece." },
			{ title: "Dangerous goods by air", body: "Accepted classes with MSDS and DG declaration; lithium batteries also need the UN38.3 test summary." },
			{ title: "Charter desk", body: "Shipments over 3,000 kg are planned by our charter desk on part or full freighter capacity." },
		],
		transit: {
			caption: "Airport to airport transit on every Armada air lane",
			columns: ["Lane", "Airports", "Transit"],
			rows: LANES.map((lane) => [
				`${HUB_BY_CODE[lane.a].city} to ${HUB_BY_CODE[lane.b].city}`,
				`${airportCode(lane.a)} to ${airportCode(lane.b)}`,
				daysLabel(lane.airDays),
			]),
			note: `Transit counts from acceptance at the origin airport, before 15:00 local time, to availability at destination. Freighter pieces may add a day. Example: Jakarta (${airportCode("JKT")}) to Makassar (${airportCode("MKS")}) in ${laneDays("JKT", "MKS", "air")}.`,
		},
		documents: [
			{ name: "Air Waybill (SMU)", note: "Issued by us at acceptance; the number is your tracking reference" },
			{ name: "Packing List", note: "Dimensions and weight of every piece, used to work out chargeable weight" },
			{ name: "Commercial Invoice", note: "For insurance and for goods with a declared value" },
			{ name: "MSDS and DG declaration", note: "For every dangerous goods shipment, signed by a trained shipper" },
			{ name: "UN38.3 test summary", note: "Required for lithium batteries (class 9), shipped alone or inside equipment" },
			{ name: "Karantina certificate", note: "For live plants, animals and fresh produce between islands" },
		],
		limits: [
			{ label: "Chargeable weight", value: "Greater of actual and L x W x H / 6000 for the shipment, rounded up to 0.5 kg" },
			{ label: "Minimum", value: "10 kg" },
			{ label: "Max piece", value: "300 x 240 x 160 cm and 1,500 kg" },
			{ label: "Freighter only", value: "Pieces over 150 kg or 160 cm high (may add a day)" },
			{ label: "Over 3,000 kg", value: "Planned by the charter desk" },
			{ label: "Dangerous goods", value: "Classes 1 and 7 not quoted online; lithium batteries need UN38.3" },
		],
		faqs: [
			{
				question: "How is chargeable weight worked out?",
				answer: "Each piece's volumetric weight is L x W x H in cm divided by 6000. We add these up and compare with the actual weight of the shipment, charge the greater, round up to the next 0.5 kg and apply a 10 kg minimum. Four cartons of 60 x 50 x 40 cm at 18 kg each are charged as 80 kg, not 72 kg.",
			},
			{
				question: "What is the latest drop-off time?",
				answer: "Cargo accepted at our airport desk before 15:00 local time flies on the next lane departure. Jakarta to Surabaya is next day.",
			},
			{
				question: "Can I send lithium batteries?",
				answer: "Yes, as class 9 dangerous goods with an MSDS, a DG declaration and the UN38.3 test summary from the battery maker. Damaged or recalled batteries are not accepted.",
			},
			{
				question: "What happens with a 2,000 kg machine?",
				answer: "A single piece over 1,500 kg cannot fly with us. Split shipments under that limit go on freighter flights; for heavier pieces we suggest sea freight or the project desk.",
			},
		],
		quoteMode: "air",
	},
	{
		slug: "warehousing-fulfilment",
		name: "Warehousing and fulfilment",
		code: "WHS",
		icon: "warehouse",
		tagline: "Pallet storage and same-day dispatch in Cikarang and Surabaya",
		summary: "Fulfilment centres in Cikarang and Surabaya. Storage from Rp 95.000 per pallet per month, pick and pack Rp 2.500 per line, same-day dispatch by 14:00 WIB.",
		intro:
			"We run two fulfilment centres on Java: Cikarang for Greater Jakarta and West Java, Surabaya Margomulyo for East Java, Bali and the eastern islands. Store pallets, pick orders for marketplace and B2B customers, and hand parcels to couriers or our own trucks the same day. Stock levels and orders sync through CSV or API.",
		photo: "wh-aisle",
		photoAlt: "Long aisle of pallet racking in the Cikarang fulfilment centre",
		detailPhoto: "wh-forklift",
		detailPhotoAlt: "Forklift operator lowering a pallet from high racking",
		keyFacts: [
			{ label: "Cikarang", value: "18,000 m², 22,000 pallets" },
			{ label: "Surabaya Margomulyo", value: "12,000 m², 14,500 pallets" },
			{ label: "Same-day cut-off", value: "14:00 WIB" },
			{ label: "Storage", value: "Rp 95.000 per pallet per month" },
		],
		covers: [
			{ title: "Pallet storage", body: "Ambient racked storage at Rp 95.000 per pallet per month, counted on the highest pallet count in each week." },
			{ title: "Pick and pack", body: "Rp 2.500 per order line, with packing materials charged at cost and photos of high-value orders before sealing." },
			{ title: "Marketplace integration", body: "Orders arrive through CSV upload or our API, and stock updates go back so your listings stay accurate." },
			{ title: "Courier handover", body: "Daily collections by JNE, J&T Express, SiCepat, Anteraja and Paxel, plus our own trucks for B2B orders." },
			{ title: "Inbound and returns", body: "Container devanning, counting and putaway within 48 hours of arrival, and returns checked and restocked or set aside." },
		],
		transit: {
			caption: "Dispatch and delivery times from our fulfilment centres",
			columns: ["From", "To", "Dispatch", "Delivery"],
			rows: [
				["Cikarang", "Jabodetabek", "Same day", "1 day"],
				["Cikarang", "Bandung and Cirebon", "Same day", "1 to 2 days"],
				["Cikarang", "Semarang and Yogyakarta", "Same day", "2 to 3 days"],
				["Cikarang", "Sumatra by courier", "Same day", "3 to 5 days"],
				["Surabaya", "Surabaya, Gresik and Sidoarjo", "Same day", "1 day"],
				["Surabaya", "Malang and Solo", "Same day", "1 to 2 days"],
				["Surabaya", "Denpasar", "Same day", "2 to 3 days"],
				["Surabaya", "Makassar and Balikpapan by courier", "Same day", "3 to 5 days"],
			],
			note: "Same-day dispatch applies to orders received by 14:00 WIB. Delivery times are courier service levels for regular services and can stretch around Harbolnas and Lebaran.",
		},
		documents: [
			{ name: "Inbound Packing List", note: "SKU, quantity and batch or expiry per carton, sent before the truck arrives" },
			{ name: "Surat Jalan", note: "From your supplier for every inbound delivery" },
			{ name: "SKU master file", note: "Item codes, barcodes, dimensions and weights, uploaded by CSV or API" },
			{ name: "MSDS", note: "For any product classed as dangerous goods, including aerosols and perfumes" },
			{ name: "NPWP and NIB", note: "Needed to open your account and for invoices" },
		],
		limits: [
			{ label: "Pallet size", value: "120 x 100 cm, up to 160 cm high and 1,000 kg" },
			{ label: "Order cut-off", value: "14:00 WIB for same-day dispatch" },
			{ label: "Storage type", value: "Ambient only; no chilled or frozen storage" },
			{ label: "Dangerous goods", value: "Class 1 and 7 not stored; other classes by agreement in a separate zone" },
		],
		faqs: [
			{
				question: "How is storage billed?",
				answer: "Rp 95.000 per pallet per month for ambient storage, worked out on the highest pallet count each week. 40 pallets for a full month come to Rp 3.800.000 before PPN 11%.",
			},
			{
				question: "What does an order cost to pick?",
				answer: "Rp 2.500 per order line. An order with three different SKUs is three lines, so Rp 7.500, plus packing material at cost.",
			},
			{
				question: "Which couriers collect from you?",
				answer: "JNE, J&T Express, SiCepat, Anteraja and Paxel collect every day. B2B orders to stores and distributors go on our own trucks.",
			},
			{
				question: "How do marketplace orders reach you?",
				answer: "Through a CSV upload or our API. Most sellers connect through their order management system, which pushes orders to us and reads stock levels back.",
			},
		],
	},
	{
		slug: "project-cargo",
		name: "Project cargo",
		code: "PRJ",
		icon: "hard-hat",
		tagline: "Heavy, oversized and site cargo, surveyed and planned",
		summary: "Project cargo for mining, energy and construction: barges, lowbeds and heavy lifts. Surabaya to Balikpapan laydown yard by barge in about 5 to 7 days.",
		intro:
			"Some cargo does not fit a container or a quote form: excavators, transformers, steel structures and full plant moves. Our project desk surveys the cargo and route, plans barges, lowbeds and cranes, and runs the move with a named project manager from first lift to site handover.",
		photo: "project-loader",
		photoAlt: "Large wheel loader being driven onto a lowbed trailer",
		detailPhoto: "mining-loader",
		detailPhotoAlt: "Mining loader working at an open-pit site in Kalimantan",
		keyFacts: [
			{ label: "Balikpapan laydown yard", value: "9,000 m²" },
			{ label: "Lowbeds on contract", value: "6" },
			{ label: "Survey turnaround", value: "3 working days" },
			{ label: "Classes 1 and 7", value: "Project desk only" },
		],
		covers: [
			{ title: "Route and cargo survey", body: "Site visit, measurements, road and bridge checks, and a written lifting and lashing plan before any price is fixed." },
			{ title: "Barge and landing craft", body: "Flat-top barges and LCTs for heavy units to ports and river jetties without container cranes." },
			{ title: "Lowbed and multi-axle trucking", body: "Lowbeds for excavators, dozers and steel, with escort and permits for oversized loads." },
			{ title: "Laydown and staging", body: "Open yard in Balikpapan for staging, inspection and preservation before delivery to site." },
			{ title: "Restricted cargo", body: "Explosives (class 1) and radioactive material (class 7) planned with licensed partners and the required permits." },
		],
		transit: {
			caption: "Indicative project cargo transit examples",
			columns: ["Move", "Equipment", "Indicative transit"],
			rows: [
				["Surabaya to Balikpapan, 40 t excavator", "Flat-top barge", "5 to 7 days"],
				["Balikpapan port to Samarinda site", "Lowbed with escort", "1 to 2 days"],
				["Jakarta to Makassar, 25 t transformer", "Breakbulk on liner vessel", "6 to 8 days"],
				["Jakarta (Tanjung Priok) to Cikarang plant", "Multi-axle trailer, night move", "1 day"],
				["Makassar to Kendari, steel structures", "LCT landing craft", "3 to 4 days"],
			],
			note: "Examples only: actual transit depends on the survey, weather, permits and barge availability. Every project move gets its own written schedule.",
		},
		documents: [
			{ name: "Cargo drawings and Packing List", note: "Dimensions, weights and centre of gravity for every unit" },
			{ name: "Surat Jalan", note: "For every truck leg, issued per unit" },
			{ name: "Bill of Lading", note: "For sea and barge legs" },
			{ name: "Oversize transport permit", note: "Arranged by us with the road authorities for loads beyond standard limits" },
			{ name: "MSDS and DG declaration", note: "For fuels, chemicals and any regulated material" },
		],
		limits: [
			{ label: "Quoting", value: "Surveyed and quoted by the project desk, not online" },
			{ label: "Explosives and radioactive", value: "Classes 1 and 7 handled only through the project desk" },
			{ label: "Lowbed payload", value: "Up to 60 tonnes per unit, more on multi-axle trailers" },
			{ label: "Notice", value: "At least 3 weeks for barge moves, longer for permits" },
		],
		faqs: [
			{
				question: "Why can I not get an instant quote?",
				answer: "Heavy and oversized moves depend on route surveys, permits, lifting gear and barge schedules. We survey first so the price we give is one we can keep.",
			},
			{
				question: "How long does a survey take?",
				answer: "We send a surveyor within 3 working days for sites on Java and in East Kalimantan, and send the written plan and quote within a week after that.",
			},
			{
				question: "Can you deliver to sites without a port?",
				answer: "Yes. Landing craft can beach at river jetties and ramps, and lowbeds run the last stretch with escort and permits.",
			},
			{
				question: "Do you handle explosives for mining?",
				answer: "Only through the project desk, with licensed partners and the police and ministry permits in place before cargo moves. We do not quote class 1 or class 7 online.",
			},
		],
	},
];

export const SERVICE_BY_SLUG = Object.fromEntries(SERVICES.map((item) => [item.slug, item])) as Record<ServiceSlug, Service>;

export function service(slug: ServiceSlug): Service {
	return SERVICE_BY_SLUG[slug];
}
