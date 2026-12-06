import { ICONS } from "../lib/icons";

interface ToastOptions {
	title: string;
	body?: string;
	tone?: "success" | "error";
	duration?: number;
}

const svg = (name: keyof typeof ICONS, size = 20) =>
	`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true">${ICONS[name]}</svg>`;

/** Shows a short message in the shared live region; it slides in, then leaves on its own. */
export function showToast({ title, body, tone = "success", duration = 5200 }: ToastOptions): void {
	const region = document.getElementById("toast-region");
	if (!region) return;
	const toast = document.createElement("div");
	toast.className = `toast${tone === "error" ? " toast-error" : ""}`;
	toast.setAttribute("role", tone === "error" ? "alert" : "status");
	const icon = document.createElement("span");
	icon.innerHTML = svg(tone === "error" ? "alert" : "check");
	icon.style.color = tone === "error" ? "#e08b7a" : "var(--brass-light)";
	const text = document.createElement("div");
	text.className = "toast-body";
	const strong = document.createElement("strong");
	strong.textContent = title;
	text.append(strong);
	if (body) {
		const span = document.createElement("span");
		span.textContent = body;
		text.append(span);
	}
	const close = document.createElement("button");
	close.type = "button";
	close.className = "toast-close";
	close.setAttribute("aria-label", "Dismiss message");
	close.innerHTML = svg("close", 18);
	toast.append(icon, text, close);
	region.append(toast);
	requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add("is-in")));
	const dismiss = () => {
		toast.classList.remove("is-in");
		setTimeout(() => toast.remove(), 420);
	};
	close.addEventListener("click", dismiss);
	setTimeout(dismiss, duration);
}
