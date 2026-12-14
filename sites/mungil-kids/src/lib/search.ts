/** Client-side catalogue search shared by the search overlay and the search results page. */
import type { CatalogItem } from "./store";

/** Indonesian and English words parents use, mapped to the words in our catalogue. */
const SYNONYMS: Record<string, string[]> = {
	bedong: ["swaddle"],
	piyama: ["pajama"],
	pyjama: ["pajama"],
	pajamas: ["pajama"],
	piyamas: ["pajama"],
	baju: ["set", "romper"],
	tidur: ["sleepsuit", "pajama", "sleep"],
	sleepwear: ["sleepsuit", "pajama"],
	jumpsuit: ["jumper", "jumpsuit"],
	overall: ["overall", "jumper"],
	overalls: ["overall"],
	kado: ["gift"],
	hadiah: ["gift"],
	bayi: ["newborn", "baby"],
	newborn: ["newborn", "swaddle", "sleepsuit"],
	rajut: ["knit"],
	knitwear: ["knit"],
	kuning: ["butter"],
	yellow: ["butter"],
	biru: ["blue"],
	putih: ["milk"],
	white: ["milk"],
	cream: ["milk"],
	pink: ["rose"],
	green: ["sage", "moss"],
	hijau: ["sage", "moss"],
	bambu: ["bamboo"],
	katun: ["cotton"],
};

function haystack(item: CatalogItem): string {
	return [item.name, item.kind, item.category, item.fabric, ...item.colors, item.short, item.collab, item.newborn ? "newborn baby" : "", item.giftable ? "gift" : ""]
		.join(" ")
		.toLowerCase();
}

function tokens(query: string): string[][] {
	return query
		.toLowerCase()
		.split(/[^a-z0-9]+/)
		.filter((word) => word.length > 1)
		.map((word) => [word, ...(SYNONYMS[word] ?? [])]);
}

/** Every product matching all words of the query (or a synonym of each), best matches first. */
export function searchCatalog(items: CatalogItem[], query: string): CatalogItem[] {
	const groups = tokens(query);
	if (!groups.length) return [];
	return items
		.map((item) => {
			const text = haystack(item);
			const name = item.name.toLowerCase();
			let score = 0;
			for (const group of groups) {
				const hit = group.find((word) => text.includes(word.replace(/s$/, "")));
				if (!hit) return null;
				score += name.includes(hit.replace(/s$/, "")) ? 3 : 1;
			}
			return { item, score };
		})
		.filter((entry): entry is { item: CatalogItem; score: number } => entry !== null)
		.sort((a, b) => b.score - a.score || a.item.featured - b.item.featured)
		.map((entry) => entry.item);
}

export const POPULAR_SEARCHES = ["Swaddle", "Bamboo pajama", "Romper", "Knit", "Newborn", "Overall", "Butter"];
