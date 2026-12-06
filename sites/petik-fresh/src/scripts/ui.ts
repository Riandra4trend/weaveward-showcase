/** Shared browser UI: toasts, the cart button pulse, thumbnails and the quick-add steppers on product cards. */
import { href } from "@showcase/seo";
import { artSvg } from "../lib/art";
import { iconSvg, type IconName } from "../lib/icons";
import { addLine, type CartLine, lineQty, readCart, setQty } from "./store";

export const escapeHtml = (value: string) =>
	value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export function thumbHtml(line: Pick<CartLine, "thumb" | "art" | "name">, size = 64): string {
	if (line.thumb) return `<img src="${escapeHtml(line.thumb)}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async" />`;
	if (line.art) return artSvg(line.art);
	return "";
}

interface ToastOptions {
	title: string;
	text?: string;
	actionHref?: string;
	actionLabel?: string;
	onAction?: () => void;
	tone?: "success" | "info" | "error";
}

export function showToast({ title, text, actionHref, actionLabel, onAction, tone = "success" }: ToastOptions) {
	const region = document.getElementById("toast-region");
	if (!region) return;
	const toast = document.createElement("div");
	toast.className = `toast toast-${tone}`;
	const icon: IconName = tone === "error" ? "alert" : tone === "info" ? "info" : "check";
	const action = actionHref
		? `<a class="toast-action" href="${escapeHtml(actionHref)}">${escapeHtml(actionLabel ?? "View")}</a>`
		: onAction
			? `<button type="button" class="toast-action">${escapeHtml(actionLabel ?? "Undo")}</button>`
			: "";
	toast.innerHTML = `<span class="toast-icon">${iconSvg(icon, 18)}</span><div class="toast-body"><strong>${escapeHtml(title)}</strong>${text ? `<span>${escapeHtml(text)}</span>` : ""}</div>${action}<button type="button" class="toast-close" aria-label="Dismiss notification">${iconSvg("close", 16)}</button>`;
	region.append(toast);
	while (region.children.length > 3) region.firstElementChild?.remove();
	requestAnimationFrame(() => toast.classList.add("is-in"));
	const dismiss = () => {
		toast.classList.remove("is-in");
		setTimeout(() => toast.remove(), 400);
	};
	toast.querySelector(".toast-close")?.addEventListener("click", dismiss);
	if (onAction) {
		toast.querySelector("button.toast-action")?.addEventListener("click", () => {
			onAction();
			dismiss();
		});
	}
	setTimeout(dismiss, 5000);
}

/** Pulses the cart buttons so adding something feels physical. */
export function bumpCart() {
	document.querySelectorAll<HTMLElement>("[data-cart-button]").forEach((button) => {
		button.classList.remove("is-bumped");
		void button.offsetWidth;
		button.classList.add("is-bumped");
	});
}

export function addedToast(name: string, size: string) {
	showToast({ title: "Added to cart", text: `${name}, ${size}`, actionHref: href("/cart/"), actionLabel: "View cart" });
}

/* ---------- Quick-add steppers ---------- */

function syncQuick(root: ParentNode = document) {
	const lines = readCart();
	root.querySelectorAll<HTMLElement>("[data-quick]").forEach((quick) => {
		const data = JSON.parse(quick.dataset.line ?? "{}") as Partial<CartLine>;
		const qty = lines.find((line) => line.id === data.id)?.qty ?? 0;
		const add = quick.querySelector<HTMLElement>("[data-act='add']");
		const step = quick.querySelector<HTMLElement>(".quick-step");
		const output = quick.querySelector<HTMLElement>(".qty");
		if (add) add.hidden = qty > 0;
		if (step) step.hidden = qty === 0;
		if (output) output.textContent = String(qty);
	});
}

export function initQuickAdd() {
	document.addEventListener("click", (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>("[data-quick] [data-act]");
		if (!button) return;
		const quick = button.closest<HTMLElement>("[data-quick]")!;
		const line = JSON.parse(quick.dataset.line ?? "{}") as Omit<CartLine, "qty" | "sub">;
		const act = button.dataset.act;
		if (act === "add") {
			addLine(line);
			addedToast(line.name, line.size);
			bumpCart();
			requestAnimationFrame(() => quick.querySelector<HTMLButtonElement>("[data-act='inc']")?.focus());
		} else if (act === "inc") {
			addLine(line);
			bumpCart();
		} else if (act === "dec") {
			const next = lineQty(line.id) - 1;
			setQty(line.id, next);
			if (next === 0) requestAnimationFrame(() => quick.querySelector<HTMLButtonElement>("[data-act='add']")?.focus());
		}
	});
	document.addEventListener("cart:change", () => syncQuick());
	syncQuick();
}

export { syncQuick };
