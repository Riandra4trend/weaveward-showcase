/**
 * Runs on every page: header counters, the menu and bag drawers, quick add and
 * compare buttons, reveal on scroll and live deal states.
 */
import { formatRupiah } from "@showcase/seo";
import { liveDeal } from "../data/deals";
import { iconSvg } from "../lib/icons";
import {
	addToBag,
	BAG_EVENT,
	type BagItem,
	bagCount,
	bagSavings,
	bagSubtotal,
	COMPARE_EVENT,
	COMPARE_MAX,
	getBag,
	getCompare,
	removeFromBag,
	restoreToBag,
	setQty,
	toast,
	toggleCompare,
} from "../lib/store";
import { closeOverlay, countdown, initReveal, openOverlay, refreshDealStates } from "../lib/ui";

const FREE_FROM = Number(document.body.dataset.freeShipping ?? 750000);

/* ---------- counters ---------- */

function setCount(selector: string, value: number, bump: boolean): void {
	document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
		const changed = el.textContent !== String(value);
		el.textContent = String(value);
		el.hidden = value === 0;
		if (bump && changed && value > 0) {
			el.classList.remove("is-bumped");
			void el.offsetWidth;
			el.classList.add("is-bumped");
		}
	});
}

function syncCompareButtons(): void {
	const list = getCompare();
	setCount("[data-compare-count]", list.length, true);
	document.querySelectorAll<HTMLButtonElement>("[data-compare-toggle]").forEach((button) => {
		const on = list.includes(button.dataset.compareToggle ?? "");
		button.setAttribute("aria-pressed", String(on));
		const label = button.querySelector<HTMLElement>("[data-compare-label]");
		if (label) label.textContent = on ? "In compare" : "Compare";
	});
}

/* ---------- bag drawer ---------- */

const drawer = document.querySelector<HTMLElement>("[data-bag-drawer]");

function itemRow(item: BagItem): string {
	return `<li data-key="${encodeURIComponent(item.key)}">
		<img src="${item.image}" alt="" width="76" height="76" loading="lazy" />
		<div>
			<a class="bi-name" href="${item.path}"></a>
			<p class="bi-meta"></p>
			<div class="bi-row">
				<div class="stepper stepper--sm" role="group" aria-label="Quantity">
					<button type="button" data-step="-1" aria-label="Decrease quantity" ${item.qty <= 1 ? "disabled" : ""}>${iconSvg("minus", 16)}</button>
					<output aria-live="polite">${item.qty}</output>
					<button type="button" data-step="1" aria-label="Increase quantity" ${item.qty >= Math.min(item.maxQty, 10) ? "disabled" : ""}>${iconSvg("plus", 16)}</button>
				</div>
				<span class="price">${formatRupiah(item.unitPrice * item.qty)}</span>
			</div>
			<button type="button" class="text-btn" data-remove>Remove</button>
		</div>
	</li>`;
}

function renderBag(): void {
	const items = getBag();
	setCount("[data-bag-count]", bagCount(items), true);
	if (!drawer) return;
	const list = drawer.querySelector<HTMLElement>("[data-bag-list]")!;
	list.innerHTML = items.map(itemRow).join("");
	items.forEach((item, index) => {
		const li = list.children[index] as HTMLElement;
		li.querySelector(".bi-name")!.textContent = item.name;
		li.querySelector(".bi-meta")!.textContent = `${item.brand} · ${[item.colour, item.option].filter(Boolean).join(", ")}`;
	});
	const empty = items.length === 0;
	drawer.querySelector<HTMLElement>("[data-bag-empty]")!.hidden = !empty;
	drawer.querySelector<HTMLElement>("[data-bag-foot]")!.hidden = empty;
	drawer.querySelector<HTMLElement>("[data-ship-progress]")!.hidden = empty;
	drawer.querySelector<HTMLElement>("[data-bag-drawer-count]")!.textContent = empty ? "" : `(${bagCount(items)})`;
	const subtotal = bagSubtotal(items);
	drawer.querySelector<HTMLElement>("[data-bag-subtotal]")!.textContent = formatRupiah(subtotal);
	const savings = bagSavings(items);
	drawer.querySelector<HTMLElement>("[data-bag-savings-row]")!.hidden = savings === 0;
	drawer.querySelector<HTMLElement>("[data-bag-savings]")!.textContent = `-${formatRupiah(savings)}`;
	const left = FREE_FROM - subtotal;
	const text = drawer.querySelector<HTMLElement>("[data-ship-text]")!;
	text.innerHTML =
		left > 0
			? `Add <strong>${formatRupiah(left)}</strong> more for free JNE REG or AnterAja delivery`
			: `<strong>Free delivery unlocked</strong> with JNE REG or AnterAja`;
	drawer.querySelector<HTMLElement>("[data-ship-bar]")!.style.width = `${Math.min(100, (subtotal / FREE_FROM) * 100)}%`;
}

drawer?.addEventListener("click", (event) => {
	const target = event.target as HTMLElement;
	const row = target.closest<HTMLElement>("li[data-key]");
	if (!row) return;
	const key = decodeURIComponent(row.dataset.key ?? "");
	const step = target.closest<HTMLButtonElement>("[data-step]");
	if (step) {
		const item = getBag().find((entry) => entry.key === key);
		if (item) setQty(key, item.qty + Number(step.dataset.step));
		requestAnimationFrame(() => drawer.querySelector<HTMLElement>(`li[data-key="${row.dataset.key}"] [data-step="${step.dataset.step}"]`)?.focus());
		return;
	}
	if (target.closest("[data-remove]")) {
		const removed = removeFromBag(key);
		if (removed) {
			toast({
				title: "Removed from bag",
				body: removed.name,
				tone: "info",
				icon: "trash",
				action: { label: "Undo", onClick: () => restoreToBag(removed) },
			});
		}
		drawer.querySelector<HTMLElement>("[data-close-overlay]")?.focus();
	}
});

export function openBag(opener?: HTMLElement | null): void {
	if (!drawer) return;
	renderBag();
	openOverlay(drawer, { opener: opener ?? document.querySelector<HTMLElement>("[data-open-bag]") });
}

/* ---------- open / close ---------- */

document.addEventListener("click", (event) => {
	const target = event.target as HTMLElement;
	const navOpener = target.closest<HTMLElement>("[data-open-nav]");
	if (navOpener) {
		const nav = document.querySelector<HTMLElement>("[data-nav-drawer]");
		if (nav) {
			const search = navOpener.hasAttribute("data-focus-search") ? nav.querySelector<HTMLElement>("[data-drawer-search]") : null;
			openOverlay(nav, { opener: navOpener, focus: search });
		}
		return;
	}
	const bagOpener = target.closest<HTMLElement>("[data-open-bag]");
	if (bagOpener) {
		openBag(bagOpener);
		return;
	}
	if (target.closest("[data-close-overlay]") || target.matches("[data-scrim]")) {
		closeOverlay();
		return;
	}

	const quick = target.closest<HTMLButtonElement>("[data-quick-add]");
	if (quick) {
		const item = JSON.parse(quick.dataset.quickAdd ?? "{}") as Omit<BagItem, "key" | "qty">;
		item.unitPrice = item.regularPrice - (liveDeal(item.slug)?.discount ?? 0);
		const { capped } = addToBag(item);
		quick.classList.add("is-added");
		window.setTimeout(() => quick.classList.remove("is-added"), 1200);
		toast({
			title: capped ? "That is all the stock we have" : "Added to bag",
			body: `${item.name}, ${[item.colour, item.option].filter(Boolean).join(", ")}`,
			tone: capped ? "info" : "success",
			action: { label: "View bag", onClick: () => openBag(quick) },
		});
		return;
	}

	const compare = target.closest<HTMLButtonElement>("[data-compare-toggle]");
	if (compare) {
		const slug = compare.dataset.compareToggle ?? "";
		const name = compare.dataset.name ?? "This product";
		const result = toggleCompare(slug);
		const compareHref = document.querySelector<HTMLAnchorElement>("[data-compare-link]")?.href;
		if (result === "full") {
			toast({
				title: `Compare holds ${COMPARE_MAX} products`,
				body: "Remove one on the compare page to add another.",
				tone: "error",
				action: compareHref ? { label: "Open compare", href: compareHref } : undefined,
			});
		} else {
			toast({
				title: result === "added" ? "Added to compare" : "Removed from compare",
				body: name,
				tone: result === "added" ? "success" : "info",
				icon: "compare",
				action: result === "added" && compareHref ? { label: `Compare (${getCompare().length})`, href: compareHref } : undefined,
			});
		}
	}
});

/* "/" jumps to the header search, as on most shops. */
document.addEventListener("keydown", (event) => {
	if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
	const active = document.activeElement;
	if (active && (active.matches("input, textarea, select") || (active as HTMLElement).isContentEditable)) return;
	const input = document.querySelector<HTMLInputElement>("#header-search");
	if (input && input.offsetParent !== null) {
		event.preventDefault();
		input.focus();
	}
});

window.addEventListener(BAG_EVENT, renderBag);
window.addEventListener(COMPARE_EVENT, syncCompareButtons);
window.addEventListener("storage", (event) => {
	if (event.key === "nyala:bag") renderBag();
	if (event.key === "nyala:compare") syncCompareButtons();
});
window.addEventListener("nyala:open-bag", () => openBag());

/* Countdowns read their target time from data-countdown; once it passes the deal state flips. */
function tickCountdowns(): void {
	let passed = false;
	document.querySelectorAll<HTMLElement>("[data-countdown]").forEach((el) => {
		const left = countdown(el.dataset.countdown ?? "");
		if (left === null) passed = true;
		el.textContent = left ?? "0h 00m";
	});
	if (passed) refreshDealStates();
}

/* Page captures load every image up front; the browser's lazy-load throttling skips some otherwise. */
if (navigator.webdriver) document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));

renderBag();
syncCompareButtons();
refreshDealStates();
initReveal();
tickCountdowns();
if (document.querySelector("[data-countdown]")) window.setInterval(tickCountdowns, 30_000);
