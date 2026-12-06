import type { Faq } from "./types";

export const HOME_FAQS: Faq[] = [
	{
		question: "Which routes does Armada cover?",
		answer:
			"Six hubs: Jakarta (Tanjung Priok), Surabaya (Tanjung Perak), Makassar, Medan (Belawan), Balikpapan and Jayapura, joined by 15 hub-to-hub sea lanes. Trucking runs along Java and over to Bali, and air cargo flies between the six hub airports.",
	},
	{
		question: "How fast is Jakarta to Makassar?",
		answer: "By sea, 4 to 5 days port to port with 4 sailings a week. By air, 1 to 2 days airport to airport. Add a day each way if we collect and deliver door to door.",
	},
	{
		question: "How do you calculate chargeable weight?",
		answer:
			"For air cargo we divide length x width x height in centimetres by 6000 and charge the greater of that volumetric weight and the actual weight, minimum 10 kg. Trucking LTL uses a divisor of 4000 (1 CBM = 250 kg), minimum 50 kg. Sea LCL is charged per W/M: the greater of cubic metres and gross tonnes, minimum 1 W/M.",
	},
	{
		question: "Are the prices in the quote tool final?",
		answer:
			"They are the published rates for December 2026 to March 2027, with surcharges, add-ons and PPN 11% shown line by line. A booking confirms the price after we check the cargo against the dimensions and weight you entered.",
	},
	{
		question: "Can you handle dangerous goods?",
		answer:
			"Yes, except class 1 (explosives) and class 7 (radioactive), which go through our project desk after a survey. Other classes need the MSDS and a DG declaration, and carry a DG surcharge. Lithium batteries by air also need the UN38.3 test summary.",
	},
	{
		question: "How do I pay?",
		answer:
			"Approved business accounts pay by bank transfer to a virtual account (BCA, Mandiri, BNI or BRI) on 30 day terms. New accounts pay by transfer or QRIS before loading. Every invoice is a tax invoice with PPN shown separately.",
	},
];

export const TRACK_FAQS: Faq[] = [
	{
		question: "Where do I find my tracking number?",
		answer: "It is on the booking confirmation email and printed on the surat jalan or air waybill, in the format ARM-2611-4082. You can type it with or without the dashes.",
	},
	{
		question: "How often is tracking updated?",
		answer: "Every scan at a hub, port or airport adds an event straight away. Trucks report GPS position every 15 minutes, and vessels update at departure, at sea once a day and on arrival.",
	},
	{
		question: "What does Needs attention mean?",
		answer: "The shipment is held, usually for a missing document or a delivery address problem. The status explains what is needed, and the hub team also calls the shipper.",
	},
	{
		question: "Where is the proof of delivery?",
		answer: "Once a shipment is delivered, the tracking page shows who signed, when, how many pieces and in what condition. The signed surat jalan photo is emailed to the shipper.",
	},
];

/** The steps of the quote tool, also published as a HowTo. */
export const QUOTE_STEPS = [
	{ name: "Choose the route and mode", text: "Pick the origin and destination city from the hub and city list, then a mode: sea LCL or FCL, trucking LTL or FTL, or air cargo." },
	{ name: "Describe the cargo", text: "Add each package with its quantity, dimensions in centimetres and weight in kilograms, or choose a container or truck type, and answer the dangerous goods question." },
	{ name: "Pick add-ons", text: "Add cargo insurance at 0.2% of declared value, packing, customs and permit handling, door pickup or door delivery." },
	{ name: "Check the estimate", text: "Read the breakdown: base rate, surcharges, add-ons, PPN 11% and the transit time for the lane." },
	{ name: "Send your contact details", text: "Leave your name, company, email and phone to receive a quote reference you can print and book against." },
];
