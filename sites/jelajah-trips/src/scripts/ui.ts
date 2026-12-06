import { href } from "@showcase/seo";
import { CHANGE_EVENT, savedSlugs, toast, toggleSaved } from "../lib/store";

/* ---------- drawer ---------- */

const drawer = document.querySelector<HTMLDialogElement>("[data-drawer]");
const opener = document.querySelector<HTMLButtonElement>("[data-drawer-open]");
opener?.addEventListener("click", () => {
	drawer?.showModal();
	document.body.classList.add("is-locked");
});
drawer?.querySelector("[data-drawer-close]")?.addEventListener("click", () => drawer.close());
drawer?.addEventListener("click", (event) => {
	if (event.target === drawer) drawer.close();
});
drawer?.addEventListener("close", () => {
	document.body.classList.remove("is-locked");
	opener?.focus();
});

/* ---------- accordions ---------- */

document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-accordion] button[aria-controls]");
	if (!button) return;
	const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
	const open = button.getAttribute("aria-expanded") === "true";
	button.setAttribute("aria-expanded", String(!open));
	if (panel) panel.hidden = open;
});

/* ---------- saved trips ---------- */

function paintSaved(bump = false): void {
	const saved = savedSlugs();
	for (const count of document.querySelectorAll<HTMLElement>("[data-saved-count]")) {
		count.textContent = String(saved.length);
		count.hidden = saved.length === 0;
		if (bump) {
			count.classList.remove("is-bumped");
			void count.offsetWidth;
			count.classList.add("is-bumped");
		}
	}
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-save]")) {
		const isSaved = saved.includes(button.dataset.save ?? "");
		button.setAttribute("aria-pressed", String(isSaved));
		const label = button.querySelector("[data-save-label]");
		if (label) label.textContent = isSaved ? "Saved" : "Save";
	}
}

document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-save]");
	if (!button?.dataset.save) return;
	event.preventDefault();
	const nowSaved = toggleSaved(button.dataset.save);
	const title = button.dataset.title ?? "Trip";
	toast(nowSaved ? `${title} saved` : `${title} removed`, nowSaved ? { href: href("/planner/"), label: "Plan it" } : undefined);
});

window.addEventListener(CHANGE_EVENT, () => paintSaved(true));
window.addEventListener("storage", () => paintSaved());
paintSaved();

/* ---------- reveal on scroll ---------- */

/*
 * Checks positions on scroll rather than with IntersectionObserver, so content
 * scrolled past during a fast jump (anchor links, a busy main thread) is
 * revealed too instead of staying invisible above the viewport.
 */
let pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
	pending.forEach((element) => element.classList.add("is-in"));
} else {
	let frame = 0;
	const check = () => {
		frame = 0;
		const line = window.innerHeight * 0.92;
		pending = pending.filter((element) => {
			if (element.getBoundingClientRect().top > line) return true;
			element.classList.add("is-in");
			return false;
		});
		if (!pending.length) window.removeEventListener("scroll", onScroll);
	};
	const onScroll = () => {
		if (!frame) frame = requestAnimationFrame(check);
	};
	window.addEventListener("scroll", onScroll, { passive: true });
	check();
}
