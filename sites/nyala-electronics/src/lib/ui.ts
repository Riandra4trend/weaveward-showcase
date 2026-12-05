/** Small client helpers shared by every page: drawers with focus trapping, reveal on scroll and deal states. */
import { DEALS, dealState } from "../data/deals";

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface Overlay {
	panel: HTMLElement;
	scrim: HTMLElement | null;
	opener: HTMLElement | null;
	onClose?: () => void;
}

let current: Overlay | null = null;

function trap(event: KeyboardEvent): void {
	if (!current) return;
	if (event.key === "Escape") {
		event.preventDefault();
		closeOverlay();
		return;
	}
	if (event.key !== "Tab") return;
	const items = Array.from(current.panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
	if (!items.length) return;
	const first = items[0]!;
	const last = items[items.length - 1]!;
	if (event.shiftKey && document.activeElement === first) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && document.activeElement === last) {
		event.preventDefault();
		first.focus();
	}
}

/** Opens a drawer or sheet: locks scroll, traps focus, Escape and the scrim close it, focus returns to the opener. */
export function openOverlay(panel: HTMLElement, options: { opener?: HTMLElement | null; focus?: HTMLElement | null; onClose?: () => void } = {}): void {
	if (current) closeOverlay(false);
	const scrim = document.querySelector<HTMLElement>("[data-scrim]");
	current = { panel, scrim, opener: options.opener ?? (document.activeElement as HTMLElement | null), onClose: options.onClose };
	panel.hidden = false;
	panel.setAttribute("aria-modal", "true");
	if (scrim) scrim.hidden = false;
	document.body.classList.add("is-locked");
	requestAnimationFrame(() => {
		panel.classList.add("is-open");
		scrim?.classList.add("is-open");
		const target = options.focus ?? panel.querySelector<HTMLElement>("[data-autofocus]") ?? panel.querySelector<HTMLElement>(FOCUSABLE);
		target?.focus({ preventScroll: true });
	});
	document.addEventListener("keydown", trap);
	options.opener?.setAttribute("aria-expanded", "true");
}

export function closeOverlay(restoreFocus = true): void {
	if (!current) return;
	const { panel, scrim, opener, onClose } = current;
	current = null;
	panel.classList.remove("is-open");
	scrim?.classList.remove("is-open");
	document.body.classList.remove("is-locked");
	document.removeEventListener("keydown", trap);
	opener?.setAttribute("aria-expanded", "false");
	window.setTimeout(() => {
		if (!panel.classList.contains("is-open")) panel.removeAttribute("aria-modal");
		if (scrim && !scrim.classList.contains("is-open")) scrim.hidden = true;
	}, 400);
	if (restoreFocus) opener?.focus({ preventScroll: true });
	onClose?.();
}

export function isOverlayOpen(panel: HTMLElement): boolean {
	return current?.panel === panel;
}

/**
 * Fades content in as it scrolls into view. Reduced motion shows everything at once,
 * and so do automated browsers (page captures), whose throttled rendering can skip observer callbacks.
 */
export function initReveal(): void {
	const items = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
	if (!items.length) return;
	if (!("IntersectionObserver" in window) || navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		items.forEach((item) => item.classList.add("is-in"));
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
		{ rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
	);
	items.forEach((item) => observer.observe(item));
}

/**
 * Elements with data-deal-slug show their deal markup only while the deal is live.
 * The static build renders the state at build time; this keeps it honest afterwards.
 */
export function refreshDealStates(now = new Date()): void {
	document.querySelectorAll<HTMLElement>("[data-deal-slug]").forEach((el) => {
		const deal = DEALS.find((entry) => entry.slug === el.dataset.dealSlug && entry.starts === el.dataset.dealStarts);
		const state = deal ? dealState(deal, now) : "ended";
		el.dataset.dealState = state;
	});
}

/** "2d 04h 11m" until a time, or null once it has passed. */
export function countdown(iso: string, now = Date.now()): string | null {
	const ms = Date.parse(iso) - now;
	if (ms <= 0) return null;
	const minutes = Math.floor(ms / 60000);
	const days = Math.floor(minutes / 1440);
	const hours = Math.floor((minutes % 1440) / 60);
	const mins = minutes % 60;
	const pad = (value: number) => String(value).padStart(2, "0");
	return days > 0 ? `${days}d ${pad(hours)}h ${pad(mins)}m` : `${pad(hours)}h ${pad(mins)}m`;
}
