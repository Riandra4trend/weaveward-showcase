/** Small client-side helpers shared by page scripts. */
import { iconSvg } from "./icons";

/** Shows a short status message in the polite live region rendered by the layout. */
export function toast(message: string): void {
	const region = document.getElementById("toast-region");
	if (!region) return;
	const item = document.createElement("div");
	item.className = "toast";
	item.innerHTML = `${iconSvg("check")}<span></span>`;
	item.querySelector("span")!.textContent = message;
	region.append(item);
	window.setTimeout(() => {
		item.classList.add("is-leaving");
		item.addEventListener("animationend", () => item.remove(), { once: true });
		window.setTimeout(() => item.remove(), 400);
	}, 3200);
}

export function escapeHtml(text: string): string {
	return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}
