/** The newborn checklist: what to have ready before birth, with Mungil pieces linked where we make them. */

export interface ChecklistItem {
	id: string;
	name: string;
	quantity: string;
	note: string;
	/** A product slug or a category path when Mungil makes it. */
	product?: string;
	category?: string;
}

export interface ChecklistGroup {
	id: string;
	title: string;
	intro: string;
	items: ChecklistItem[];
}

export const CHECKLIST: ChecklistGroup[] = [
	{
		id: "hospital",
		title: "Hospital bag",
		intro: "Pack by week 36. Hospitals in Jakarta run cold, so bring layers even in the dry season.",
		items: [
			{ id: "h-sleepsuit", name: "Sleepsuits in 0-3M", quantity: "2", note: "One more in 3-6M if your baby is expected to be big", product: "lelap-two-way-zip-sleepsuit" },
			{ id: "h-swaddle", name: "Warm swaddle blanket", quantity: "1", note: "Flannel holds warmth in air-conditioned rooms", product: "kotak-flannel-swaddle-blanket" },
			{ id: "h-cap", name: "Cotton cap", quantity: "2", note: "Newborns lose heat through the head in the first days", product: "kapas-zip-swaddle-pod" },
			{ id: "h-mitts", name: "Mittens and socks", quantity: "2 pairs", note: "Or sleepsuits with fold-over mitts" },
			{ id: "h-outfit", name: "Going-home outfit", quantity: "1", note: "Something soft that opens at the front", product: "mawar-frill-gauze-romper" },
			{ id: "h-muslin", name: "Muslin square", quantity: "2", note: "Burp cloth, nursing cover and shade in one", product: "awan-bamboo-muslin-swaddle" },
		],
	},
	{
		id: "sleep",
		title: "Sleep",
		intro: "Newborns sleep 14 to 17 hours a day, and nights come with changes. Plan for one wash cycle a day.",
		items: [
			{ id: "s-swaddle", name: "Swaddles", quantity: "3 to 4", note: "Stretch for snug wraps, muslin for hot nights", category: "/category/swaddles/" },
			{ id: "s-pod", name: "Zip swaddle pod", quantity: "1 to 2", note: "For 3 am, when folding is too much", product: "kapas-zip-swaddle-pod" },
			{ id: "s-sleepsuit", name: "Sleepsuits", quantity: "5 to 7", note: "Two-way zips make night changes faster", category: "/category/sleepsuits/" },
			{ id: "s-sheet", name: "Fitted cot sheets", quantity: "3", note: "Firm mattress, no pillows or bumpers" },
			{ id: "s-fan", name: "Quiet fan or air conditioner set to 25 to 27°C", quantity: "1", note: "A cool, dark room helps more than extra layers" },
		],
	},
	{
		id: "daily",
		title: "Everyday clothes",
		intro: "Buy most pieces in 0-3M and a few in 3-6M: many babies outgrow the first size within eight weeks.",
		items: [
			{ id: "d-rompers", name: "Rompers", quantity: "4 to 6", note: "Poppers at the crotch for quick changes", category: "/category/rompers/" },
			{ id: "d-bodysuits", name: "Short sleeve bodysuits", quantity: "6 to 8", note: "The base layer for hot days" },
			{ id: "d-knit", name: "Light knit layer", quantity: "1 to 2", note: "For malls, cars and air-conditioned houses", product: "rajut-knit-overall-romper" },
			{ id: "d-special", name: "One outfit for visitors and aqiqah", quantity: "1", note: "A collar or a frill for the photos", product: "rempah-shirt-romper" },
		],
	},
	{
		id: "bath",
		title: "Bath and laundry",
		intro: "Wash everything once before first wear, even pieces that arrive pre-washed from us.",
		items: [
			{ id: "b-towel", name: "Hooded towels", quantity: "2", note: "Cotton terry or bamboo" },
			{ id: "b-cloths", name: "Soft washcloths", quantity: "6", note: "Muslin squares work too" },
			{ id: "b-detergent", name: "Baby-safe detergent without fabric softener", quantity: "1", note: "Softener coats bamboo and reduces breathability" },
			{ id: "b-bag", name: "Mesh laundry bags", quantity: "2", note: "Keeps socks and mittens together in the machine" },
		],
	},
];

export const CHECKLIST_COUNT = CHECKLIST.reduce((sum, group) => sum + group.items.length, 0);
