/** Site-wide behaviour: toasts, dialogs, accordions, the header and the compare tray. */
import { href } from "@showcase/seo";
import { icon } from "../lib/icons";
import { COMPARE_LIMIT, getCompare, KEYS, onStore, toggleCompare, writeJSON, type CompareItem } from "../lib/store";

export function escapeHtml(text: string): string {
	return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function toast(message: string, link?: { href: string; label: string }, tone: "ok" | "info" = "ok"): void {
	const region = document.querySelector<HTMLElement>("[data-toasts]");
	if (!region) return;
	const item = document.createElement("div");
	item.className = "toast";
	item.innerHTML = `${icon(tone === "ok" ? "circle-check" : "info", 20)}<span>${escapeHtml(message)}</span>${link ? `<a href="${link.href}">${escapeHtml(link.label)}</a>` : ""}`;
	region.append(item);
	window.setTimeout(() => {
		item.classList.add("is-leaving");
		item.addEventListener("animationend", () => item.remove(), { once: true });
		window.setTimeout(() => item.remove(), 600);
	}, 3600);
}

/** Opens a <dialog> as a modal and puts focus back where it came from when it closes. */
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
	for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog.sheet")) {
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
		const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-accordion] [aria-expanded]");
		if (!button) return;
		const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
		const open = button.getAttribute("aria-expanded") !== "true";
		button.setAttribute("aria-expanded", String(open));
		if (panel) panel.hidden = !open;
	});
}

function renderCompareTray(): void {
	const tray = document.querySelector<HTMLElement>("[data-compare-tray]");
	const list = getCompare();
	for (const badge of document.querySelectorAll<HTMLElement>("[data-compare-count]")) {
		badge.textContent = String(list.length);
		badge.hidden = list.length === 0;
	}
	if (!tray) return;
	tray.hidden = list.length === 0;
	document.body.classList.toggle("has-tray", list.length > 0);
	const slots = tray.querySelector<HTMLElement>("[data-compare-slots]");
	if (slots) {
		const filled = list
			.map(
				(item) => `<li class="tray-item"><img src="${item.photo}" alt="" width="44" height="44" loading="lazy"><span>${escapeHtml(item.name)}</span>
				<button type="button" class="tray-remove" data-tray-remove="${escapeHtml(JSON.stringify({ hotel: item.hotel, room: item.room }))}" aria-label="Remove ${escapeHtml(item.name)} from compare">${icon("x", 16)}</button></li>`,
			)
			.join("");
		const empty = Array.from({ length: COMPARE_LIMIT - list.length }, () => `<li class="tray-empty" aria-hidden="true">${icon("plus", 16)}</li>`).join("");
		slots.innerHTML = filled + empty;
	}
	const label = tray.querySelector<HTMLElement>("[data-compare-label]");
	if (label) label.textContent = `${list.length} of ${COMPARE_LIMIT} selected`;
	const go = tray.querySelector<HTMLAnchorElement>("[data-compare-go]");
	if (go) go.setAttribute("aria-disabled", String(list.length < 2));
	syncCompareToggles();
}

/** Keeps every compare checkbox on the page in step with the stored list. */
export function syncCompareToggles(): void {
	const list = getCompare();
	for (const input of document.querySelectorAll<HTMLInputElement>("input[data-compare-toggle]")) {
		const item = JSON.parse(input.dataset.compareToggle ?? "{}") as CompareItem;
		input.checked = list.some((entry) => entry.hotel === item.hotel && (entry.room ?? "") === (item.room ?? ""));
	}
}

function setupCompare(): void {
	document.addEventListener("change", (event) => {
		const input = event.target as HTMLInputElement;
		if (!input.matches("input[data-compare-toggle]")) return;
		const item = JSON.parse(input.dataset.compareToggle ?? "{}") as CompareItem;
		const result = toggleCompare(item);
		if (result === "full") {
			input.checked = false;
			toast(`You can compare up to ${COMPARE_LIMIT} at a time. Remove one first.`, undefined, "info");
		} else if (result === "added") {
			toast(`${item.name} added to compare`, { href: href("/compare/"), label: "Compare" });
		}
	});
	document.addEventListener("click", (event) => {
		const remove = (event.target as HTMLElement).closest<HTMLElement>("[data-tray-remove]");
		if (remove) {
			const target = JSON.parse(remove.dataset.trayRemove ?? "{}") as Pick<CompareItem, "hotel" | "room">;
			writeJSON(
				KEYS.compare,
				getCompare().filter((entry) => !(entry.hotel === target.hotel && (entry.room ?? "") === (target.room ?? ""))),
			);
		}
		if ((event.target as HTMLElement).closest("[data-compare-clear]")) writeJSON(KEYS.compare, []);
		const go = (event.target as HTMLElement).closest<HTMLAnchorElement>("[data-compare-go]");
		if (go?.getAttribute("aria-disabled") === "true") {
			event.preventDefault();
			toast("Pick at least two to compare side by side", undefined, "info");
		}
	});
	onStore([KEYS.compare], renderCompareTray);
	renderCompareTray();
}

function setupMenu(): void {
	const header = document.querySelector<HTMLElement>("[data-header]");
	if (!header) return;
	const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
	window.addEventListener("scroll", onScroll, { passive: true });
	onScroll();
}

setupDialogs();
setupAccordions();
setupCompare();
setupMenu();
