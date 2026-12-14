/**
 * Product card behaviour shared by server-rendered and client-rendered cards:
 * wishlist hearts, the flash sale countdown and the card markup for search and
 * wishlist results.
 */
import { iconSvg } from "./icons";
import { type CatalogItem, escapeHtml, onWishChange, readWish, rupiah, toggleWish } from "./store";
import { toast } from "./ui";

/** Seconds until the daily flash sale resets at midnight WIB. */
function saleSecondsLeft(now = new Date()): number {
	const jakarta = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
	const midnight = new Date(jakarta);
	midnight.setHours(24, 0, 0, 0);
	return Math.max(0, Math.floor((midnight.getTime() - jakarta.getTime()) / 1000));
}

function formatClock(seconds: number): string {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = seconds % 60;
	return [h, m, s].map((part) => String(part).padStart(2, "0")).join(":");
}

function paintTimers(): void {
	const text = formatClock(saleSecondsLeft());
	for (const node of document.querySelectorAll<HTMLElement>("[data-sale-timer]")) node.textContent = text;
}

function paintHearts(list = readWish()): void {
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-wish]")) {
		const on = list.includes(button.dataset.wish ?? "");
		button.setAttribute("aria-pressed", String(on));
		const label = button.dataset.wishName ?? "this piece";
		button.setAttribute("aria-label", on ? `Remove ${label} from wishlist` : `Save ${label} to wishlist`);
	}
}

let wired = false;

/** Wires every card on the page, including cards rendered later; safe to call more than once. */
export function wireCards(): void {
	paintTimers();
	paintHearts();
	if (wired) return;
	wired = true;
	window.setInterval(paintTimers, 1000);
	onWishChange(paintHearts);
	document.addEventListener("click", (event) => {
		const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-wish]");
		if (!button) return;
		event.preventDefault();
		const on = toggleWish(button.dataset.wish ?? "");
		toast(on ? `${button.dataset.wishName} saved to your wishlist` : `${button.dataset.wishName} removed from your wishlist`);
	});
}

/** Card markup for client-rendered grids; mirrors ProductCard.astro. */
export function cardHtml(item: CatalogItem): string {
	const discount = item.compareAt ? Math.round((1 - item.price / item.compareAt) * 100) : 0;
	const status = item.soldOut
		? '<span class="badge badge--sold">Sold out</span>'
		: item.lowStock
			? '<span class="badge badge--low">Low stock</span>'
			: item.isNew
				? '<span class="badge badge--new">New</span>'
				: "";
	const sale = discount ? `<span class="badge badge--sale">-${discount}%</span><span class="badge badge--timer" data-sale-timer>00:00:00</span>` : "";
	const dots =
		item.variants.length > 1
			? `<ul class="card__dots" aria-label="${item.variants.length} colours">${item.variants.map((v) => `<li style="--dot:${v.hex}" title="${escapeHtml(v.color)}"></li>`).join("")}</ul>`
			: "";
	return `<article class="card${item.soldOut ? " is-sold" : ""}">
		<div class="card__media">
			<img src="${item.thumb}" alt="${escapeHtml(`${item.name}, ${item.variants[0].color}`)}" width="320" height="400" loading="lazy" decoding="async" />
			<div class="card__badges">${status}</div>
			<div class="card__sale">${sale}</div>
			<button class="card__wish" type="button" data-wish="${item.sku}" data-wish-name="${escapeHtml(item.name)}" aria-pressed="false" aria-label="Save ${escapeHtml(item.name)} to wishlist">${iconSvg("heart", 20)}</button>
		</div>
		<div class="card__body">
			${dots}
			<h3 class="card__name"><a href="${item.url}">${escapeHtml(item.name)}</a></h3>
			<p class="price">${item.compareAt ? `<span class="price__was"><span class="visually-hidden">Was </span>${rupiah(item.compareAt)}</span>` : ""}<span class="price__now">${item.compareAt ? '<span class="visually-hidden">Now </span>' : ""}${rupiah(item.price)}</span></p>
		</div>
	</article>`;
}
