/** Reads the product thumbnails the page rendered into #kala-catalog. */
export interface CatalogEntry {
	image: string;
	color: string;
	url: string;
}

export function readCatalog(): Record<string, CatalogEntry> {
	const node = document.getElementById("kala-catalog");
	try {
		const data: unknown = JSON.parse(node?.textContent ?? "{}");
		return data && typeof data === "object" ? (data as Record<string, CatalogEntry>) : {};
	} catch {
		return {};
	}
}

/** Escapes text for the small HTML templates the bag pages build. */
export const escapeHtml = (value: string): string =>
	value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
