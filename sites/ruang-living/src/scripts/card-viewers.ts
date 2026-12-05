/**
 * Product cards show a static poster first. On devices with a fine pointer the model-viewer
 * library loads when the browser is idle; hovering or focusing a card then loads its model
 * and turns it. model-viewer shares one WebGL context across every card on the page.
 */

type Viewer = HTMLElement & { loaded?: boolean };

const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-product-card]")).filter((card) =>
	card.querySelector("[data-card-viewer]"),
);
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let library: Promise<unknown> | null = null;
const loadLibrary = () => (library ??= import("@google/model-viewer"));

function activate(card: HTMLElement): void {
	const viewer = card.querySelector<Viewer>("[data-card-viewer]");
	if (!viewer) return;
	loadLibrary().then(() => {
		if (!viewer.getAttribute("src")) {
			card.classList.add("is-loading");
			viewer.addEventListener("load", () => card.classList.remove("is-loading"), { once: true });
			viewer.addEventListener("error", () => card.classList.remove("is-loading"), { once: true });
			viewer.setAttribute("src", viewer.dataset.modelSrc ?? "");
		}
		if (!reduceMotion && card.matches(":hover, :focus-within")) viewer.setAttribute("auto-rotate", "");
	});
}

function deactivate(card: HTMLElement): void {
	card.querySelector("[data-card-viewer]")?.removeAttribute("auto-rotate");
}

if (cards.length) {
	for (const card of cards) {
		card.addEventListener("focusin", () => activate(card));
		card.addEventListener("focusout", (event) => {
			if (!card.contains(event.relatedTarget as Node | null)) deactivate(card);
		});
		if (canHover) {
			card.addEventListener("pointerenter", () => activate(card));
			card.addEventListener("pointerleave", () => deactivate(card));
		}
	}
	if (canHover) {
		const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1500));
		idle(() => loadLibrary());
	}
}
