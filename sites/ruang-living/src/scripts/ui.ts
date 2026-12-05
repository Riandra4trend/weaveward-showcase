/** Site-wide behaviour: bag badge, mobile drawer, search, toasts, reveal on scroll and quick add buttons. */
import { addToCart, cartCount, escapeHtml } from "../lib/cart";
import { iconSvg } from "../lib/icons";

document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Bag badge ---------- */

function renderBadge(bump = false): void {
	const count = cartCount();
	for (const badge of document.querySelectorAll<HTMLElement>("[data-cart-count]")) {
		badge.textContent = String(count);
		badge.hidden = count === 0;
		if (bump && !reduceMotion.matches) {
			badge.classList.remove("is-bumping");
			void badge.offsetWidth;
			badge.classList.add("is-bumping");
		}
	}
	for (const label of document.querySelectorAll<HTMLElement>("[data-cart-label]")) {
		label.setAttribute("aria-label", count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag, empty");
	}
}

renderBadge();
window.addEventListener("cart:change", () => renderBadge(true));
window.addEventListener("storage", (event) => {
	if (event.key === "ruang-cart-v1") renderBadge();
});

/* ---------- Toast ---------- */

export function toast(options: { title: string; body?: string; image?: string; action?: { label: string; href: string } }): void {
	const region = document.querySelector<HTMLElement>("[data-toast-region]");
	if (!region) return;
	const node = document.createElement("div");
	node.className = "toast";
	node.innerHTML = `${options.image ? `<img class="toast__thumb" src="${escapeHtml(options.image)}" alt="" width="48" height="48">` : `<span class="toast__thumb" style="display:grid;place-items:center;color:var(--ink)">${iconSvg("check")}</span>`}
		<div class="toast__body"><strong>${escapeHtml(options.title)}</strong>${options.body ? `<span>${escapeHtml(options.body)}</span>` : ""}</div>
		${options.action ? `<a href="${escapeHtml(options.action.href)}">${escapeHtml(options.action.label)}</a>` : ""}`;
	region.append(node);
	while (region.children.length > 2) region.firstElementChild?.remove();
	window.setTimeout(() => {
		node.classList.add("is-leaving");
		node.addEventListener("animationend", () => node.remove(), { once: true });
		window.setTimeout(() => node.remove(), 400);
	}, 4200);
}

/* ---------- Quick add buttons (cards, hotspot cards) ---------- */

document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-quick-add]");
	if (!button) return;
	event.preventDefault();
	const { slug, name, image, variant, cartUrl } = button.dataset;
	if (!slug || !name) return;
	addToCart(slug, 1, variant || undefined);
	const label = button.querySelector<HTMLElement>("[data-label]");
	const original = label?.textContent;
	button.classList.add("is-added");
	if (label) label.textContent = "Added";
	window.setTimeout(() => {
		button.classList.remove("is-added");
		if (label && original) label.textContent = original;
	}, 1800);
	toast({ title: name, body: "Added to your bag", image, action: cartUrl ? { label: "View bag", href: cartUrl } : undefined });
});

/* ---------- Mobile drawer ---------- */

const drawer = document.querySelector<HTMLElement>("[data-drawer]");
const drawerOpen = document.querySelector<HTMLButtonElement>("[data-drawer-open]");

function focusables(root: HTMLElement): HTMLElement[] {
	return Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter(
		(el) => el.offsetParent !== null,
	);
}

/** Traps focus inside an open dialog-like panel and closes it on Escape. */
export function trapFocus(panel: HTMLElement, close: () => void): (event: KeyboardEvent) => void {
	return (event: KeyboardEvent) => {
		if (event.key === "Escape") {
			event.preventDefault();
			close();
			return;
		}
		if (event.key !== "Tab") return;
		const items = focusables(panel);
		const first = items[0];
		const last = items[items.length - 1];
		if (!first || !last) return;
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	};
}

if (drawer && drawerOpen) {
	const closeButtons = drawer.querySelectorAll<HTMLElement>("[data-drawer-close]");
	const close = () => {
		drawer.classList.remove("is-open");
		drawerOpen.setAttribute("aria-expanded", "false");
		document.body.style.overflow = "";
		document.removeEventListener("keydown", onKey);
		window.setTimeout(() => {
			if (!drawer.classList.contains("is-open")) drawer.hidden = true;
		}, 320);
		drawerOpen.focus();
	};
	const onKey = trapFocus(drawer, close);
	drawerOpen.addEventListener("click", () => {
		drawer.hidden = false;
		requestAnimationFrame(() => drawer.classList.add("is-open"));
		drawerOpen.setAttribute("aria-expanded", "true");
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKey);
		window.setTimeout(() => focusables(drawer)[0]?.focus(), 60);
	});
	for (const button of closeButtons) button.addEventListener("click", close);
}

/* ---------- Header search ---------- */

const searchToggle = document.querySelector<HTMLButtonElement>("[data-search-toggle]");
const searchPanel = document.querySelector<HTMLElement>("[data-search-panel]");
if (searchToggle && searchPanel) {
	const input = searchPanel.querySelector<HTMLInputElement>("input");
	const setOpen = (open: boolean) => {
		searchPanel.hidden = !open;
		searchToggle.setAttribute("aria-expanded", String(open));
		if (open) input?.focus();
	};
	searchToggle.addEventListener("click", () => setOpen(searchPanel.hidden));
	searchPanel.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			setOpen(false);
			searchToggle.focus();
		}
	});
}

/* ---------- Header shadow on scroll ---------- */

const header = document.querySelector<HTMLElement>("[data-header]");
if (header) {
	const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
	onScroll();
	window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Reveal on scroll ---------- */

const revealTargets = document.querySelectorAll<HTMLElement>("[data-reveal]");
if (revealTargets.length) {
	if (reduceMotion.matches || !("IntersectionObserver" in window)) {
		for (const el of revealTargets) el.classList.add("is-visible");
	} else {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add("is-visible");
						observer.unobserve(entry.target);
					}
				}
			},
			{ rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
		);
		for (const el of revealTargets) observer.observe(el);
	}
}

/* ---------- Accordions ---------- */

for (const trigger of document.querySelectorAll<HTMLButtonElement>("[data-accordion-trigger]")) {
	trigger.addEventListener("click", () => {
		const panel = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
		if (!panel) return;
		const open = trigger.getAttribute("aria-expanded") !== "true";
		trigger.setAttribute("aria-expanded", String(open));
		panel.hidden = !open;
	});
}
