/** Site-wide behaviour: header state, mobile drawer, bag badge, toasts, accordions and reveal on scroll. */
import { href } from "@showcase/seo";
import { type IconName, iconSvg } from "../components/icons";
import { CART_EVENT, cartCount } from "./cart";

/* Header gets a hard shadow once the page scrolls. */
const header = document.querySelector<HTMLElement>("[data-header]");
const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile drawer: a modal dialog, so focus is trapped, Escape closes it and focus returns to the menu button. */
const drawer = document.querySelector<HTMLDialogElement>("[data-drawer]");
const drawerButton = document.querySelector<HTMLButtonElement>("[data-drawer-open]");
drawerButton?.addEventListener("click", () => {
	drawer?.showModal();
	drawerButton.setAttribute("aria-expanded", "true");
});
drawer?.addEventListener("close", () => drawerButton?.setAttribute("aria-expanded", "false"));
drawer?.querySelector("[data-drawer-close]")?.addEventListener("click", () => drawer.close());
drawer?.addEventListener("click", (event) => {
	if (event.target === drawer) drawer.close();
});

/* Bag badge, bumped when something is added. */
const renderCount = (bump = false) => {
	const count = cartCount();
	document.querySelectorAll<HTMLElement>("[data-cart-count]").forEach((node) => {
		node.textContent = String(count);
		node.hidden = count === 0;
	});
	document.querySelectorAll("[data-cart-label]").forEach((node) => {
		node.textContent = count ? `Bag, ${count} item${count === 1 ? "" : "s"}` : "Bag, empty";
	});
	if (bump) {
		document.querySelectorAll<HTMLElement>("[data-bag-link]").forEach((link) => {
			link.classList.remove("is-bumped");
			void link.offsetWidth;
			link.classList.add("is-bumped");
		});
	}
};
renderCount();
window.addEventListener(CART_EVENT, () => renderCount(true));
window.addEventListener("storage", () => renderCount());

/* Toasts */
export type ToastAction = { label: string; path: string } | { label: string; onClick: () => void };

export function toast(message: string, options: { action?: ToastAction; tone?: "success" | "error" | "info" } = {}): void {
	const region = document.querySelector<HTMLElement>("[data-toasts]");
	if (!region) return;
	const tone = options.tone ?? "success";
	const icon: IconName = tone === "error" ? "alert" : tone === "info" ? "info" : "check";
	const node = document.createElement("div");
	node.className = `toast${tone === "error" ? " toast--error" : ""}`;
	node.innerHTML = `${iconSvg(icon, 20)}<p></p>`;
	const text = node.querySelector("p");
	if (text) text.textContent = message;
	const leave = () => {
		node.classList.add("is-leaving");
		node.addEventListener("animationend", () => node.remove(), { once: true });
		setTimeout(() => node.remove(), 600);
	};
	const action = options.action;
	if (action && "path" in action) {
		const anchor = document.createElement("a");
		anchor.href = href(action.path);
		anchor.textContent = action.label;
		node.append(anchor);
	} else if (action) {
		const button = document.createElement("button");
		button.type = "button";
		button.textContent = action.label;
		button.addEventListener("click", () => {
			action.onClick();
			leave();
		});
		node.append(button);
	}
	region.append(node);
	while (region.children.length > 3) region.firstElementChild?.remove();
	setTimeout(leave, action ? 6500 : 3800);
}

/* Accordions: a button with aria-expanded controlling the panel after it. */
document.addEventListener("click", (event) => {
	const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-accordion]");
	if (!button) return;
	const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
	const open = button.getAttribute("aria-expanded") !== "true";
	button.setAttribute("aria-expanded", String(open));
	if (panel) panel.hidden = !open;
});

/* Reveal on scroll; reduced motion shows everything at once through CSS. */
const reveals = document.querySelectorAll<HTMLElement>("[data-reveal]");
if ("IntersectionObserver" in window && reveals.length) {
	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-in");
					io.unobserve(entry.target);
				}
			}
		},
		{ rootMargin: "0px 0px -8% 0px" },
	);
	reveals.forEach((node) => io.observe(node));
} else {
	reveals.forEach((node) => node.classList.add("is-in"));
}
