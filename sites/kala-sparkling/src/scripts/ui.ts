/** Site-wide behaviour: header, flavour menu, drawer, bag badge, add to bag, toasts, accordions and reveals. */
import { href } from "@showcase/seo";
import { iconSvg } from "../components/icons";
import type { renderCanPng } from "../scene/export";
import { productById } from "../data/products";
import { addToCart, cartCount } from "./cart";

/* Header: solid once the page scrolls. */
const header = document.querySelector<HTMLElement>("[data-header]");
const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Flavour menu: a disclosure that closes on Escape, outside click and focus leaving it. */
const menuButton = document.querySelector<HTMLButtonElement>("[data-menu-button]");
const menu = document.querySelector<HTMLElement>("[data-menu]");
const setMenu = (open: boolean, restoreFocus = false) => {
	if (!menuButton || !menu) return;
	menuButton.setAttribute("aria-expanded", String(open));
	menu.hidden = !open;
	if (!open && restoreFocus) menuButton.focus();
};
menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (event) => {
	if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") setMenu(false, true);
});
document.addEventListener("click", (event) => {
	const target = event.target as Node;
	if (menu && !menu.hidden && !menu.contains(target) && !menuButton?.contains(target)) setMenu(false);
});
menu?.parentElement?.addEventListener("focusout", (event) => {
	const next = event.relatedTarget as Node | null;
	if (next && !menu.parentElement?.contains(next)) setMenu(false);
});

/* Mobile drawer: a modal dialog, so focus is trapped and Escape closes it natively. */
const drawer = document.querySelector<HTMLDialogElement>("[data-drawer]");
document.querySelector("[data-drawer-open]")?.addEventListener("click", () => drawer?.showModal());
drawer?.querySelector("[data-drawer-close]")?.addEventListener("click", () => drawer.close());
drawer?.addEventListener("click", (event) => {
	if (event.target === drawer) drawer.close();
});

/* Bag badge */
const bagLink = document.querySelector<HTMLElement>("[data-bag-link]");
const renderCount = (bump = false) => {
	const count = cartCount();
	document.querySelectorAll("[data-cart-count]").forEach((node) => (node.textContent = String(count)));
	document
		.querySelectorAll("[data-cart-count-label]")
		.forEach((node) => (node.textContent = count ? `, ${count} item${count === 1 ? "" : "s"}` : ", empty"));
	bagLink?.classList.toggle("has-items", count > 0);
	if (bump && bagLink) {
		bagLink.classList.remove("is-bumped");
		void bagLink.offsetWidth;
		bagLink.classList.add("is-bumped");
	}
};
renderCount();
window.addEventListener("kala:cart", () => renderCount(true));
window.addEventListener("storage", () => renderCount());

/* Toasts: a message with an optional link or action button. */
export type ToastAction = { label: string; path: string } | { label: string; onClick: () => void };

const region = document.querySelector<HTMLElement>("[data-toasts]");
export function toast(message: string, action?: ToastAction): void {
	if (!region) return;
	const node = document.createElement("div");
	node.className = "toast";
	node.innerHTML = `<span class="toast__icon">${iconSvg("check", 18)}</span><p></p>`;
	const text = node.querySelector("p");
	if (text) text.textContent = message;
	const leave = () => {
		node.classList.add("is-leaving");
		node.addEventListener("animationend", () => node.remove(), { once: true });
	};
	if (action && "path" in action) {
		const anchor = document.createElement("a");
		anchor.href = href(action.path);
		anchor.textContent = action.label;
		node.append(anchor);
	} else if (action) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "toast__action";
		button.textContent = action.label;
		button.addEventListener("click", () => {
			action.onClick();
			leave();
		});
		node.append(button);
	}
	region.append(node);
	while (region.children.length > 3) region.firstElementChild?.remove();
	window.setTimeout(leave, 4800);
}

/* Add to bag: any button with data-add="<product id>" and optional data-qty. */
document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-add]");
	if (!button) return;
	const product = productById(button.dataset.add ?? "");
	if (!product) return;
	const qty = Number(button.dataset.qty ?? "1") || 1;
	addToCart(product.id, qty);
	const label = button.querySelector<HTMLElement>("[data-add-label]");
	const original = label?.textContent ?? "";
	button.classList.add("is-added");
	if (label) label.textContent = "Added to bag";
	window.setTimeout(() => {
		button.classList.remove("is-added");
		if (label) label.textContent = original;
	}, 1600);
	toast(`${qty > 1 ? `${qty} x ` : ""}${product.name}, ${product.detail.toLowerCase()} added to your bag.`, { label: "View bag", path: "/cart/" });
});

/* Accordions: button[aria-expanded] controls the panel named in aria-controls. */
document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-accordion]");
	if (!button) return;
	const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
	const open = button.getAttribute("aria-expanded") !== "true";
	button.setAttribute("aria-expanded", String(open));
	panel?.toggleAttribute("data-open", open);
	if (panel) panel.inert = !open;
});

/*
 * Reveal on scroll. A scroll check rather than an IntersectionObserver: a fast scroll can jump past
 * an element between two observer samples, and anything already above the fold must show too.
 */
let pending = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
let queued = false;
const reveal = () => {
	queued = false;
	const edge = window.innerHeight * 0.92;
	pending = pending.filter((node) => {
		if (node.getBoundingClientRect().top > edge) return true;
		node.classList.add("is-in");
		return false;
	});
	if (!pending.length) window.removeEventListener("scroll", onRevealScroll);
};
const onRevealScroll = () => {
	if (queued) return;
	queued = true;
	requestAnimationFrame(reveal);
};
if (pending.length) {
	window.addEventListener("scroll", onRevealScroll, { passive: true });
	reveal();
}

/* PNG export of the can renders, used once by scripts/render-cans.mjs. */
declare global {
	interface Window {
		kalaExport?: typeof renderCanPng;
	}
}
if (new URLSearchParams(location.search).has("export")) {
	import("../scene/export").then((module) => {
		window.kalaExport = module.renderCanPng;
	});
}
