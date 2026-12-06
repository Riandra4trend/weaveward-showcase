/** Site-wide behaviour: header shadow, the menu drawer, accordions, reveal on scroll and toasts. */
import { icon } from "../lib/icons";

export function escapeHtml(text: string): string {
	return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function toast(message: string, tone: "ok" | "info" = "ok"): void {
	const region = document.querySelector<HTMLElement>("[data-toasts]");
	if (!region) return;
	const item = document.createElement("div");
	item.className = "toast";
	item.innerHTML = `${icon(tone === "ok" ? "circle-check" : "info", 20)}<span>${escapeHtml(message)}</span>`;
	region.append(item);
	window.setTimeout(() => {
		item.classList.add("is-leaving");
		item.addEventListener("animationend", () => item.remove(), { once: true });
		window.setTimeout(() => item.remove(), 600);
	}, 3600);
}

/** Opens a <dialog> as a modal and returns focus to the opener when it closes. */
export function openDialog(dialog: HTMLDialogElement, opener?: HTMLElement | null): void {
	const returnTo = opener ?? (document.activeElement as HTMLElement | null);
	dialog.showModal();
	document.documentElement.style.overflow = "hidden";
	dialog.addEventListener(
		"close",
		() => {
			document.documentElement.style.overflow = "";
			returnTo?.focus();
		},
		{ once: true },
	);
}

function setupDialogs(): void {
	for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog")) {
		dialog.addEventListener("click", (event) => {
			if (event.target === dialog) dialog.close();
		});
		for (const closer of dialog.querySelectorAll<HTMLElement>("[data-close]")) {
			closer.addEventListener("click", () => dialog.close());
		}
	}
	for (const opener of document.querySelectorAll<HTMLElement>("[data-open]")) {
		opener.addEventListener("click", () => {
			const dialog = document.getElementById(opener.dataset.open ?? "");
			if (dialog instanceof HTMLDialogElement) openDialog(dialog, opener);
		});
	}
}

function setupAccordions(): void {
	document.addEventListener("click", (event) => {
		const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-accordion] button[aria-expanded]");
		if (!button) return;
		const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
		const open = button.getAttribute("aria-expanded") !== "true";
		button.setAttribute("aria-expanded", String(open));
		if (panel) panel.hidden = !open;
	});
}

function setupHeader(): void {
	const header = document.querySelector<HTMLElement>("[data-header]");
	if (!header) return;
	const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
	window.addEventListener("scroll", onScroll, { passive: true });
	onScroll();
}

function setupReveal(): void {
	const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
	if (!items.length) return;
	if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		for (const item of items) item.classList.add("is-in");
		return;
	}
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-in");
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -8% 0px" },
	);
	for (const item of items) observer.observe(item);
}

setupDialogs();
setupAccordions();
setupHeader();
setupReveal();
