/** The compare list: up to three course slugs in localStorage, shared by the catalogue, course pages and /compare/. */
const KEY = "lentera-compare";
export const COMPARE_MAX = 3;
export const COMPARE_EVENT = "lentera:compare";

export function readCompare(): string[] {
	try {
		const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === "string").slice(0, COMPARE_MAX) : [];
	} catch {
		return [];
	}
}

export function writeCompare(slugs: string[]): void {
	const unique = [...new Set(slugs)].slice(0, COMPARE_MAX);
	localStorage.setItem(KEY, JSON.stringify(unique));
	window.dispatchEvent(new CustomEvent(COMPARE_EVENT, { detail: unique }));
}

/** Adds or removes a course; returns "added", "removed" or "full" when three are already chosen. */
export function toggleCompare(slug: string): "added" | "removed" | "full" {
	const list = readCompare();
	if (list.includes(slug)) {
		writeCompare(list.filter((item) => item !== slug));
		return "removed";
	}
	if (list.length >= COMPARE_MAX) return "full";
	writeCompare([...list, slug]);
	return "added";
}

/** Syncs every [data-compare-toggle] button on the page with the stored list. */
export function syncCompareButtons(root: ParentNode = document): void {
	const list = readCompare();
	root.querySelectorAll<HTMLButtonElement>("[data-compare-toggle]").forEach((button) => {
		const on = list.includes(button.dataset.compareToggle ?? "");
		button.setAttribute("aria-pressed", String(on));
		const label = button.querySelector("[data-compare-label]");
		if (label) label.textContent = on ? "Comparing" : "Compare";
	});
}
