/** Saved quotes live in localStorage on this device only; nothing is sent anywhere. */
import type { HubCode } from "../data/types";
import type { Line, Measures, QuoteInput } from "./pricing";

export interface SavedQuote {
	ref: string;
	createdAt: string;
	input: QuoteInput;
	origin: string;
	destination: string;
	originHub: HubCode;
	destinationHub: HubCode;
	mode: string;
	lines: Line[];
	measures: Measures;
	subtotal: number;
	ppnBase: number;
	ppn: number;
	total: number;
	transit: [number, number] | null;
	transitBasis: string;
	notes: string[];
	roadKm?: number;
	contact: { name: string; company: string; email: string; phone: string; ready: string; notes: string };
}

export const QUOTES_KEY = "armada:quotes";

export function loadQuotes(): SavedQuote[] {
	try {
		const list = JSON.parse(localStorage.getItem(QUOTES_KEY) ?? "[]") as SavedQuote[];
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
}

/** Keeps the ten most recent quotes. */
export function saveQuote(quote: SavedQuote): void {
	const list = [quote, ...loadQuotes().filter((item) => item.ref !== quote.ref)].slice(0, 10);
	localStorage.setItem(QUOTES_KEY, JSON.stringify(list));
}
