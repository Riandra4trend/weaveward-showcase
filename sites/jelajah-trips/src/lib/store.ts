/**
 * Browser state kept in localStorage: saved trips, the trip plan, the booking
 * draft and the last confirmed booking. Every write fires `jelajah:change` so
 * any open component can re-render.
 */
import type { Party } from "./availability";

export const KEYS = {
	saved: "jelajah:saved",
	plan: "jelajah:plan",
	draft: "jelajah:draft",
	booking: "jelajah:booking",
} as const;

export interface PlanItem {
	slug: string;
	/** Day index from 0. */
	day: number;
	slot: string;
}

export interface Plan {
	start: string;
	party: { adult: number; child: number };
	items: PlanItem[];
}

export interface Draft {
	slug: string;
	date: string;
	slot: string;
	party: Party;
	addOns: string[];
	pickupArea: string | null;
}

export interface Booking extends Draft {
	ref: string;
	createdAt: string;
	total: number;
	lines: { label: string; amount: number }[];
	lead: { name: string; email: string; phone: string; country: string };
	travellers: string[];
	hotel: string;
	requests: string;
	payment: { method: string; label: string; detail: string };
}

export const CHANGE_EVENT = "jelajah:change";

export function readJson<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

export function writeJson(key: string, value: unknown): void {
	localStorage.setItem(key, JSON.stringify(value));
	window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
}

export function savedSlugs(): string[] {
	return readJson<string[]>(KEYS.saved, []);
}

/** Adds or removes a trip from the saved list and returns whether it is now saved. */
export function toggleSaved(slug: string): boolean {
	const saved = savedSlugs();
	const isSaved = saved.includes(slug);
	writeJson(KEYS.saved, isSaved ? saved.filter((item) => item !== slug) : [...saved, slug]);
	return !isSaved;
}

/* ---------- toasts ---------- */

export function toast(message: string, link?: { href: string; label: string }): void {
	const region = document.querySelector<HTMLElement>("[data-toasts]");
	if (!region) return;
	const item = document.createElement("div");
	item.className = "toast";
	item.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>`;
	const text = item.querySelector("span");
	if (text) text.textContent = message;
	if (link) {
		const anchor = document.createElement("a");
		anchor.href = link.href;
		anchor.textContent = link.label;
		item.append(anchor);
	}
	region.append(item);
	window.setTimeout(() => {
		item.classList.add("is-leaving");
		item.addEventListener("animationend", () => item.remove(), { once: true });
	}, 3600);
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
