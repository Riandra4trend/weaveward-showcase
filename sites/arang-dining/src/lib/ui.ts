import { type IconName, iconSvg } from "./icons";

/** Shows a short status message in the shared live region. */
export function toast(message: string, icon: IconName = "checkCircle"): void {
	const region = document.querySelector<HTMLElement>("[data-toasts]");
	if (!region) return;
	const node = document.createElement("div");
	node.className = "toast";
	node.innerHTML = `${iconSvg(icon)}<span></span>`;
	node.querySelector("span")!.textContent = message;
	region.append(node);
	window.setTimeout(() => {
		node.classList.add("is-leaving");
		node.addEventListener("animationend", () => node.remove(), { once: true });
	}, 3200);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `root`; returns a function that removes the trap. */
export function trapFocus(root: HTMLElement): () => void {
	const onKey = (event: KeyboardEvent) => {
		if (event.key !== "Tab") return;
		const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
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
	};
	root.addEventListener("keydown", onKey);
	return () => root.removeEventListener("keydown", onKey);
}

/** Shows or clears a field's error message and wires aria-invalid. */
export function setFieldError(field: HTMLElement, message: string): void {
	const id = field.getAttribute("aria-describedby")?.split(" ").find((ref) => ref.endsWith("-error"));
	const box = id ? document.getElementById(id) : null;
	if (box) box.innerHTML = message ? `${iconSvg("alert")}<span>${message}</span>` : "";
	if (message) field.setAttribute("aria-invalid", "true");
	else field.removeAttribute("aria-invalid");
}
