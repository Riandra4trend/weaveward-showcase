/**
 * Small typo-tolerant search shared by the header suggestions and the search page.
 * Every query word must match a word of the product (its English and Indonesian
 * names, tags, brand and aisle) by exact word, prefix, substring or, for words of
 * three letters or more, by an edit distance of 1 (2 from eight letters) to a word
 * with the same first letter.
 */

import type { LineSeed } from "./photos";

/** One product in /search-index.json. */
export interface IndexProduct {
	line: LineSeed;
	local?: string;
	aisle: string;
	unit: string;
	was?: number;
	text: string;
	rank: number;
}

/** The compact catalogue served at /search-index.json for suggestions, the search page and "Buy again". */
export interface SearchIndex {
	products: IndexProduct[];
	aisles: { name: string; href: string; text: string }[];
	recipes: { name: string; href: string; text: string }[];
}

export interface SearchDoc {
	key: string;
	/** All searchable text: names, tags, brand, aisle. */
	text: string;
	rank: number;
}

export interface SearchHit<T> {
	item: T;
	score: number;
	fuzzy: boolean;
}

export function normalize(value: string): string {
	return value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

/** Optimal string alignment distance with an early exit once it exceeds `max`. */
export function editDistance(a: string, b: string, max: number): number {
	if (Math.abs(a.length - b.length) > max) return max + 1;
	const rows: number[][] = [];
	for (let i = 0; i <= a.length; i += 1) rows.push([i]);
	for (let j = 1; j <= b.length; j += 1) rows[0]![j] = j;
	for (let i = 1; i <= a.length; i += 1) {
		let best = Number.POSITIVE_INFINITY;
		for (let j = 1; j <= b.length; j += 1) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			let value = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, rows[i - 2]![j - 2]! + 1);
			rows[i]![j] = value;
			best = Math.min(best, value);
		}
		if (best > max) return max + 1;
	}
	return rows[a.length]![b.length]!;
}

export interface Prepared<T> {
	item: T;
	words: string[];
	text: string;
	rank: number;
}

export function prepare<T>(items: readonly T[], toDoc: (item: T) => SearchDoc): Prepared<T>[] {
	return items.map((item) => {
		const doc = toDoc(item);
		const text = normalize(doc.text);
		return { item, text, words: Array.from(new Set(text.split(" "))), rank: doc.rank };
	});
}

function tokenScore(token: string, entry: { words: string[]; text: string }): { score: number; fuzzy: boolean } {
	if (entry.words.includes(token)) return { score: 4, fuzzy: false };
	if (entry.words.some((word) => word.startsWith(token))) return { score: 3, fuzzy: false };
	if (token.length >= 3 && entry.text.includes(token)) return { score: 2, fuzzy: false };
	if (token.length < 3) return { score: 0, fuzzy: false };
	const max = token.length >= 8 ? 2 : 1;
	for (const word of entry.words) {
		if (word.length < 3 || word[0] !== token[0]) continue;
		if (editDistance(token, word, max) <= max) return { score: 1.5, fuzzy: true };
		if (word.length > token.length && editDistance(token, word.slice(0, token.length), max) <= max - (token.length <= 4 ? 0 : 1)) {
			return { score: 1, fuzzy: true };
		}
	}
	return { score: 0, fuzzy: false };
}

export function search<T>(index: Prepared<T>[], query: string, limit = Number.POSITIVE_INFINITY): SearchHit<T>[] {
	const tokens = normalize(query).split(" ").filter(Boolean);
	if (!tokens.length) return [];
	const hits: SearchHit<T>[] = [];
	for (const entry of index) {
		let total = 0;
		let fuzzy = false;
		let matched = true;
		for (const token of tokens) {
			const result = tokenScore(token, entry);
			if (!result.score) {
				matched = false;
				break;
			}
			total += result.score;
			fuzzy ||= result.fuzzy;
		}
		if (matched) hits.push({ item: entry.item, score: total + entry.rank / 200, fuzzy });
	}
	return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
