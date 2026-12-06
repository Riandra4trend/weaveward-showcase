import type { Article } from "./types";

export const ARTICLES: Article[] = [
	{
		slug: "lcl-or-fcl",
		title: "LCL or FCL: choosing for inter-island sea freight",
		description: "When to share a container and when to book your own on Indonesian domestic lanes, with a worked Jakarta to Makassar example using real W/M maths.",
		category: "Sea freight",
		author: { name: "Rudy Hartanto", role: "Jakarta Hub Manager" },
		datePublished: "2026-10-14",
		dateModified: "2026-11-20",
		readMinutes: 5,
		photo: "container-yard",
		photoAlt: "Stacks of domestic containers in a port container yard",
		keyTakeaway:
			"LCL is charged per W/M, so it suits small loads; once your cargo passes the point where W/M times the LCL rate exceeds the container price, book FCL. On Jakarta to Makassar that point is about 11.4 W/M.",
		sections: [
			{
				heading: "What the two options mean",
				paragraphs: [
					"FCL (full container load) means you book a whole container. It is stuffed at your premises or at our CFS, sealed, and only opened by your consignee. You pay a fixed price per container regardless of how full it is.",
					"LCL (less than container load) means your cargo shares a container with other shippers. You deliver it to our CFS in Jakarta or Surabaya, we consolidate and ship it, then devan it at the destination hub. You pay only for the space or weight you use.",
				],
			},
			{
				heading: "How LCL is charged",
				paragraphs: [
					"LCL is priced per W/M, also called a revenue tonne. We measure the volume in cubic metres (L x W x H in cm divided by 1,000,000) and the gross weight in tonnes, and charge whichever is greater. The minimum charge is 1 W/M.",
					"Most general cargo is light for its size, so volume usually decides. Dense cargo such as tiles, steel parts or bagged cement is charged on weight.",
				],
				example: {
					title: "Three pallets, Jakarta to Makassar",
					lines: [
						{ label: "Pallet size", value: "120 x 100 x 150 cm = 1.8 CBM" },
						{ label: "Volume, 3 pallets", value: "5.4 CBM" },
						{ label: "Gross weight", value: "600 kg = 0.6 t" },
						{ label: "Rate", value: "Rp 780.000 per W/M" },
					],
					result: { label: "Freight", value: "5.4 W/M x Rp 780.000 = Rp 4.212.000" },
				},
			},
			{
				heading: "Finding the break-even point",
				paragraphs: [
					"Divide the 20' container price by the LCL rate on your lane. On Jakarta to Makassar, Rp 8.900.000 divided by Rp 780.000 is about 11.4, so above roughly 11.4 W/M a 20' container costs less than LCL.",
					"The container also has to fit. A 20' GP takes up to 33 CBM and 21,700 kg of cargo; a 40' HC takes up to 76 CBM and 26,400 kg.",
				],
				example: {
					title: "Eight pallets, Jakarta to Makassar",
					lines: [
						{ label: "Volume", value: "8 x 1.8 CBM = 14.4 CBM" },
						{ label: "Weight", value: "8 x 450 kg = 3.6 t" },
						{ label: "LCL", value: "14.4 W/M x Rp 780.000 = Rp 11.232.000" },
						{ label: "FCL 20' GP", value: "Rp 8.900.000 (fits: 14.4 of 33 CBM)" },
					],
					result: { label: "Cheaper option", value: "FCL, saving Rp 2.332.000 before PPN" },
				},
			},
			{
				heading: "Beyond price: handling and time",
				paragraphs: [
					"LCL cargo is handled more: unloaded at the CFS, stuffed with other cargo, then devanned at destination. It also has an earlier cut-off, 2 working days before sailing, against 24 hours before vessel closing for a full container gate-in.",
					"FCL is sealed from your dock to your consignee's dock, which suits fragile goods, high-value stock and anything that should not be touched on the way.",
				],
				list: [
					"Choose LCL for trial orders, small top-ups and mixed small loads",
					"Choose FCL above the break-even point or for fragile and high-value cargo",
					"Choose a reefer for chilled or frozen goods, set between -25 and +25 °C",
				],
			},
			{
				heading: "Sailing frequency matters on long lanes",
				paragraphs: [
					"Jakarta to Surabaya has 6 sailings a week, so missing a cut-off costs a day. Jakarta to Jayapura has one sailing a week and takes 11 to 13 days port to port, so a missed LCL cut-off can add a full week. On thin lanes, plan bookings around the sailing day rather than the order date.",
				],
			},
		],
		faqs: [
			{
				question: "Can I mix LCL and FCL on one lane?",
				answer: "Yes. Many customers ship a regular FCL and send urgent top-ups as LCL on the next sailing.",
			},
			{
				question: "Is there a minimum for LCL?",
				answer: "Yes, 1 W/M. A single pallet of 0.8 CBM and 300 kg is charged as 1 W/M.",
			},
			{
				question: "What is the largest piece accepted as LCL?",
				answer: "1,200 x 240 x 240 cm and 5,000 kg per piece. Anything bigger goes as FCL, flat-rack or project cargo.",
			},
		],
		related: "sea-freight",
	},
	{
		slug: "volumetric-weight-explained",
		title: "Volumetric weight explained: air, truck and sea",
		description: "Why a light carton can cost more than its weight, how air, LTL trucking and LCL each work out chargeable weight, and one shipment priced three ways.",
		category: "Pricing",
		author: { name: "Dewi Kartikasari", role: "Pricing Analyst" },
		datePublished: "2026-10-28",
		dateModified: "2026-11-12",
		readMinutes: 5,
		photo: "air-loading",
		photoAlt: "Cartons on a cargo dolly beside an aircraft hold",
		keyTakeaway:
			"Carriers charge the greater of actual weight and volumetric weight, so bulky light cargo pays for its space. Air uses a 6000 divisor, LTL trucking 4000, and LCL compares CBM with tonnes.",
		sections: [
			{
				heading: "Why space has a price",
				paragraphs: [
					"An aircraft hold, a truck box or a container fills up by volume long before it reaches its weight limit when cargo is light. Volumetric weight converts the space a package takes into a weight, so pillows and engine parts can be priced on the same scale.",
					"The chargeable weight is the greater of the actual weight and the volumetric weight. Measure the outside of the package in centimetres, including pallets and any bulges.",
				],
			},
			{
				heading: "Air cargo: divide by 6000",
				paragraphs: [
					"For air, the volumetric weight of each piece is L x W x H in cm divided by 6000. We add up the volumetric weight of all pieces, compare it with the total actual weight, take the greater, and round up to the next 0.5 kg. The minimum chargeable weight is 10 kg.",
				],
				example: {
					title: "Four cartons by air",
					lines: [
						{ label: "Carton", value: "60 x 50 x 40 cm, 18 kg" },
						{ label: "Volumetric per carton", value: "120,000 / 6000 = 20 kg" },
						{ label: "Volumetric, 4 cartons", value: "80 kg" },
						{ label: "Actual, 4 cartons", value: "72 kg" },
					],
					result: { label: "Chargeable weight", value: "80 kg" },
				},
			},
			{
				heading: "Rounding up to the half kilogram",
				paragraphs: [
					"Odd sizes rarely give round numbers, so the shipment total is rounded up, never down, to the next 0.5 kg.",
				],
				example: {
					title: "Three small cartons by air",
					lines: [
						{ label: "Carton", value: "45 x 35 x 30 cm, 6.2 kg" },
						{ label: "Volumetric per carton", value: "47,250 / 6000 = 7.875 kg" },
						{ label: "Volumetric, 3 cartons", value: "23.625 kg" },
						{ label: "Actual, 3 cartons", value: "18.6 kg" },
					],
					result: { label: "Chargeable weight", value: "24 kg" },
				},
			},
			{
				heading: "LTL trucking: divide by 4000",
				paragraphs: [
					"Shared trucking uses L x W x H in cm divided by 4000, which means 1 CBM counts as 250 kg. The minimum is 50 kg. The same four cartons are 30 kg each by volume, 120 kg in total against 72 kg actual, so the truck charges 120 kg.",
					"A standard 120 x 100 x 100 cm pallet is 1.2 CBM, or 300 kg volumetric. If it weighs less than 300 kg, you pay for 300 kg.",
				],
			},
			{
				heading: "LCL sea freight: CBM against tonnes",
				paragraphs: [
					"LCL skips the divisor and compares cubic metres directly with tonnes, charging the greater as W/M with a minimum of 1 W/M. The four cartons are 0.12 CBM each, 0.48 CBM in total, against 0.072 tonnes, so the shipment pays the 1 W/M minimum.",
				],
				list: [
					"Air: L x W x H / 6000, rounded up to 0.5 kg, minimum 10 kg",
					"LTL trucking: L x W x H / 4000, minimum 50 kg",
					"LCL: greater of CBM and tonnes, minimum 1 W/M",
				],
			},
			{
				heading: "How to pay for less space",
				paragraphs: [
					"Right-size cartons to the product, avoid half-empty outer boxes, and stack pallets flat rather than tall with an air gap. For air, cutting 10 cm off one side of a 60 x 50 x 40 cm carton brings it to 50 x 50 x 40 cm and 16.7 kg volumetric, below its 18 kg actual weight.",
				],
			},
		],
		faqs: [
			{
				question: "Do you measure every package?",
				answer: "Yes. Every piece is weighed and measured at acceptance, and the figures appear on your Air Waybill or receipt.",
			},
			{
				question: "Is volumetric weight worked out per piece or per shipment?",
				answer: "For air we calculate it per piece, add the pieces up, then compare the total with the total actual weight of the shipment.",
			},
			{
				question: "Why is the truck divisor different from air?",
				answer: "A truck can carry more weight per cubic metre than an aircraft hold, so 1 CBM counts as 250 kg by truck and about 166.7 kg by air.",
			},
		],
		related: "air-cargo",
	},
	{
		slug: "documents-for-inter-island-shipping",
		title: "Documents for inter-island shipping in Indonesia",
		description: "The Surat Jalan, Packing List, Bill of Lading, SMU, MSDS and karantina papers domestic cargo needs, who issues each one and what goes wrong without them.",
		category: "Compliance",
		author: { name: "Siti Nurhaliza Putri", role: "Documentation Supervisor, Surabaya" },
		datePublished: "2026-11-04",
		dateModified: "2026-11-25",
		readMinutes: 5,
		photo: "harbour-loading",
		photoAlt: "Cargo being loaded onto a vessel at a busy harbour",
		keyTakeaway:
			"Most domestic shipments need only a Surat Jalan and a Packing List from you; we issue the Bill of Lading or SMU. Dangerous goods, quarantine items and regulated products add papers that must be ready before cut-off.",
		sections: [
			{
				heading: "The two documents every shipment needs",
				paragraphs: [
					"The Surat Jalan is your delivery order: it lists what leaves your premises, travels with the cargo, and is signed by the consignee on arrival. The Packing List gives pieces, dimensions and weights for every package, and is what we use to plan loading and work out chargeable weight.",
					"Prepare both before pickup. Missing weights or sizes are the most common reason a booking is held at our CFS.",
				],
			},
			{
				heading: "Transport documents we issue",
				paragraphs: [
					"For sea freight we issue a Bill of Lading after the vessel sails. The consignee presents it, or a release letter from you, to collect at the destination hub. For air cargo we issue an Air Waybill, known locally as the SMU (Surat Muatan Udara), at acceptance; its number is your tracking reference.",
				],
			},
			{
				heading: "Commercial Invoice and declared value",
				paragraphs: [
					"Domestic cargo does not clear customs, but a Commercial Invoice is still needed when you add insurance and for many regulated goods. Insurance costs 0.2% of declared value with a minimum of Rp 100.000, and is not subject to PPN.",
				],
				example: {
					title: "Insuring a shipment of electronics",
					lines: [
						{ label: "Declared value", value: "Rp 85.000.000" },
						{ label: "Rate", value: "0.2%" },
						{ label: "Premium", value: "Rp 170.000" },
						{ label: "Minimum", value: "Rp 100.000" },
					],
					result: { label: "Insurance charged", value: "Rp 170.000, no PPN" },
				},
			},
			{
				heading: "Dangerous goods",
				paragraphs: [
					"Paint, perfume, aerosols, batteries, fuel and many cleaning chemicals are dangerous goods. They need an MSDS and a DG declaration, with the UN number and class marked on every package. Lithium batteries sent by air also need the UN38.3 test summary from the maker.",
					"Classes 1 (explosives) and 7 (radioactive) are not quoted online and go through our project desk with licensed partners.",
				],
			},
			{
				heading: "Quarantine and origin papers",
				paragraphs: [
					"Plants, seeds, live animals, meat and some fresh food moving between islands need a karantina certificate from the quarantine office at origin. Commodities such as timber, fish and some agricultural products may need a Surat Keterangan Asal Barang showing where the goods came from.",
				],
				list: [
					"Apply for karantina inspection before cargo goes to the port",
					"Keep the original certificate with the cargo and send us a scan",
					"Check origin papers for timber and fish with your local agency",
				],
			},
			{
				heading: "Account documents, once",
				paragraphs: [
					"When you open an account we ask for your NPWP (tax number) and NIB (business identification number). They go on every invoice so PPN 11% on freight can be credited, and you do not need to send them again for each shipment.",
				],
			},
		],
		faqs: [
			{
				question: "Do I need a Bill of Lading to collect cargo?",
				answer: "The consignee needs the Bill of Lading or a release letter from the shipper. We can send a telex-style release by email if the original is not available.",
			},
			{
				question: "Is an MSDS needed for a household cleaning product?",
				answer: "If the product is classed as dangerous goods, yes. Send us the MSDS and we confirm the class before booking.",
			},
			{
				question: "Who arranges the karantina certificate?",
				answer: "The shipper applies at the origin quarantine office. We can book the inspection slot for you, but the certificate is issued in your name.",
			},
		],
		related: "sea-freight",
	},
];

export const ARTICLE_BY_SLUG = Object.fromEntries(ARTICLES.map((item) => [item.slug, item])) as Record<Article["slug"], Article>;

export function article(slug: Article["slug"]): Article {
	return ARTICLE_BY_SLUG[slug];
}
