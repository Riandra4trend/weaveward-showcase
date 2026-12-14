/**
 * Behaviour every page shares: wishlist hearts, the added-to-bag toast and the
 * scroll sweep that reveals content and starts loading lazy images early.
 */
import { href } from "@showcase/seo";
import { itemBySku, KEYS, onStore, readWishlist, toggleWish } from "../lib/store";
import { toast } from "../lib/ui";

/* wishlist hearts anywhere on the page, including client-rendered cards */
const syncHearts = () => {
	const list = readWishlist();
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-wish]")) {
		const saved = list.includes(button.dataset.wish ?? "");
		button.setAttribute("aria-pressed", String(saved));
		const name = button.dataset.name ?? "this piece";
		button.setAttribute("aria-label", saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`);
	}
};
document.addEventListener("click", (event) => {
	const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-wish]");
	if (!button?.dataset.wish) return;
	event.preventDefault();
	const saved = toggleWish(button.dataset.wish);
	const name = itemBySku(button.dataset.wish)?.name ?? "Piece";
	toast(saved ? `${name} saved to your wishlist` : `${name} removed from your wishlist`, {
		action: saved ? { label: "View", run: () => location.assign(href("/wishlist/")) } : undefined,
	});
});
onStore([KEYS.wishlist], syncHearts);
syncHearts();

/* added to bag */
window.addEventListener("lelap:added", (event) => {
	const detail = (event as CustomEvent<{ sku: string; size: string; color: string; qty: number }>).detail;
	const item = itemBySku(detail.sku);
	if (!item) return;
	const size = detail.size === "All size" ? "" : `, ${detail.size}`;
	toast(`Added ${detail.qty} × ${item.name}${size}`, { action: { label: "View bag", run: () => location.assign(href("/cart/")) } });
});

/* reveal and lazy-image sweep, based on scroll position so nothing scrolled past quickly is missed */
const motion = document.documentElement.classList.contains("js-motion");
let reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
if (!motion) {
	for (const target of reveals) target.classList.add("is-in");
	reveals = [];
}
let lazy = Array.from(document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]'));
let frame = 0;
const sweep = () => {
	frame = 0;
	const view = window.innerHeight;
	reveals = reveals.filter((target) => {
		if (target.getBoundingClientRect().top >= view * 0.94) return true;
		target.classList.add("is-in");
		return false;
	});
	lazy = lazy.filter((img) => {
		if (img.getBoundingClientRect().top >= view * 2.5) return true;
		img.loading = "eager";
		return false;
	});
	if (!reveals.length && !lazy.length) window.removeEventListener("scroll", onScroll);
};
const onScroll = () => {
	if (!frame) frame = requestAnimationFrame(sweep);
};
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
sweep();
