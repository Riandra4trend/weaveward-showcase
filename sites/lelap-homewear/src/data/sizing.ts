/** Garment measurements in centimetres, measured flat and doubled. Tolerance is 1 to 2 cm. */
import type { Product } from "./products";

export interface SizeRow {
	size: string;
	/** The body measurement range this size fits, used by the calculator. */
	fits: [number, number];
	cells: string[];
}

export interface SizeChart {
	id: Product["sizeChart"];
	title: string;
	/** What the calculator asks for. */
	measure: string;
	columns: string[];
	rows: SizeRow[];
	note: string;
}

export const SIZE_CHARTS: SizeChart[] = [
	{
		id: "piyama",
		title: "Pajama sets and nursing pajamas",
		measure: "bust",
		columns: ["Size", "Fits bust", "Garment bust", "Top length", "Trouser length", "Hip"],
		rows: [
			{ size: "S", fits: [78, 86], cells: ["78 to 86", "96", "64", "94", "98"] },
			{ size: "M", fits: [87, 92], cells: ["87 to 92", "102", "66", "95", "104"] },
			{ size: "L", fits: [93, 98], cells: ["93 to 98", "108", "68", "96", "110"] },
			{ size: "XL", fits: [99, 104], cells: ["99 to 104", "114", "70", "97", "116"] },
			{ size: "XXL", fits: [105, 112], cells: ["105 to 112", "120", "72", "98", "122"] },
		],
		note: "Measure around the fullest part of your bust over a light bra. Between two sizes, take the larger for a relaxed fit.",
	},
	{
		id: "bawahan",
		title: "Kulot, trousers and hot pants",
		measure: "waist",
		columns: ["Size", "Fits waist", "Waist relaxed to stretched", "Hip", "Kulot length", "Hot pants inseam"],
		rows: [
			{ size: "S", fits: [58, 68], cells: ["58 to 68", "60 to 76", "96", "96", "8"] },
			{ size: "M", fits: [69, 76], cells: ["69 to 76", "66 to 82", "102", "97", "9"] },
			{ size: "L", fits: [77, 84], cells: ["77 to 84", "72 to 88", "108", "98", "9"] },
			{ size: "XL", fits: [85, 92], cells: ["85 to 92", "78 to 94", "114", "98", "10"] },
		],
		note: "Measure your natural waist, the narrowest part above the navel. All waists are elastic.",
	},
	{
		id: "allsize",
		title: "Daster and nursing daster",
		measure: "bust",
		columns: ["Size", "Fits bust", "Garment bust", "Length", "Sleeve opening"],
		rows: [
			{ size: "All size", fits: [78, 120], cells: ["78 to 120", "124 to 140", "105 to 138", "34 to 40"] },
			{ size: "S to M", fits: [80, 92], cells: ["80 to 92", "96", "112", "Strap"] },
			{ size: "L to XL", fits: [93, 108], cells: ["93 to 108", "112", "114", "Strap"] },
		],
		note: "Most daster come in one generous all size. Each product page lists its exact length. The satin slip comes in two sizes.",
	},
	{
		id: "bayi",
		title: "Baby rompers",
		measure: "height",
		columns: ["Size", "Fits height", "Weight", "Chest", "Length"],
		rows: [
			{ size: "0 to 3 months", fits: [50, 61], cells: ["50 to 61", "3 to 6 kg", "44", "52"] },
			{ size: "3 to 6 months", fits: [62, 67], cells: ["62 to 67", "6 to 8 kg", "48", "58"] },
			{ size: "6 to 12 months", fits: [68, 74], cells: ["68 to 74", "8 to 10 kg", "52", "64"] },
			{ size: "12 to 18 months", fits: [75, 82], cells: ["75 to 82", "10 to 12 kg", "54", "70"] },
		],
		note: "Measure your baby lying down from the top of the head to the heel.",
	},
	{
		id: "couple",
		title: "Mother and child pairs",
		measure: "bust",
		columns: ["Pair", "Mother fits bust", "Child age", "Child chest", "Child trouser length"],
		rows: [
			{ size: "Mother M, child 2", fits: [87, 92], cells: ["87 to 92", "1.5 to 2.5 years", "54", "48"] },
			{ size: "Mother L, child 4", fits: [93, 98], cells: ["93 to 98", "3 to 4 years", "58", "56"] },
			{ size: "Mother XL, child 6", fits: [99, 104], cells: ["99 to 104", "5 to 6 years", "62", "64"] },
		],
		note: "Pick by the mother's bust. Message us on WhatsApp to pair a different child size.",
	},
];

export const chartFor = (id: Product["sizeChart"]): SizeChart => SIZE_CHARTS.find((chart) => chart.id === id) ?? SIZE_CHARTS[0];
