/** Small browser helpers shared by every page: toasts, dialogs with focus trapping and the bag drawer trigger. */
import { iconSvg } from "./icons";

export function toast(message: string, tone: "success" | "info" = "success"): void {
	const region = document.getElementById("toast-region");
	if (!region) return;
	const item = document.createElement("div");
	item.className = `toast toast--${tone}`;
	item.innerHTML = `${iconSvg(tone === "success" ? "check-circle" : "info", 20)}<span></span>`;
	(item.querySelector("span") as HTMLElement).textContent = message;
	region.append(item);
	requestAnimationFrame(() => item.classList.add("is-in"));
	window.setTimeout(() => {
		item.classList.remove("is-in");
		window.setTimeout(() => item.remove(), 400);
	}, 3200);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface OpenDialog {
	panel: HTMLElement;
	returnTo: HTMLElement | null;
	onClose?: () => void;
}

const stack: OpenDialog[] = [];

function trap(event: KeyboardEvent): void {
	const current = stack[stack.length - 1];
	if (!current) return;
	if (event.key === "Escape") {
		event.preventDefault();
		closeDialog(current.panel);
		return;
	}
	if (event.key !== "Tab") return;
	const items = Array.from(current.panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
	if (!items.length) return;
	const first = items[0];
	const last = items[items.length - 1];
	if (event.shiftKey && document.activeElement === first) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && document.activeElement === last) {
		event.preventDefault();
		first.focus();
	}
}

/** Opens a modal panel (drawer, sheet or dialog): traps focus, Escape closes, focus returns to the opener. */
export function openDialog(panel: HTMLElement, onClose?: () => void): void {
	if (stack.some((entry) => entry.panel === panel)) return;
	stack.push({ panel, returnTo: document.activeElement as HTMLElement | null, onClose });
	panel.hidden = false;
	document.body.classList.add("is-locked");
	if (stack.length === 1) document.addEventListener("keydown", trap);
	requestAnimationFrame(() => {
		panel.classList.add("is-open");
		const target = panel.querySelector<HTMLElement>("[data-autofocus]") ?? panel.querySelector<HTMLElement>(FOCUSABLE);
		target?.focus({ preventScroll: true });
	});
}

export function closeDialog(panel: HTMLElement): void {
	const index = stack.findIndex((entry) => entry.panel === panel);
	if (index < 0) return;
	const [entry] = stack.splice(index, 1);
	panel.classList.remove("is-open");
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	window.setTimeout(() => {
		if (!panel.classList.contains("is-open")) panel.hidden = true;
	}, reduce ? 0 : 320);
	if (!stack.length) {
		document.body.classList.remove("is-locked");
		document.removeEventListener("keydown", trap);
	}
	entry.onClose?.();
	entry.returnTo?.focus({ preventScroll: true });
}

/** Asks the layout's bag drawer to open. */
export const openBag = (): void => {
	document.dispatchEvent(new CustomEvent("bag:open"));
};
