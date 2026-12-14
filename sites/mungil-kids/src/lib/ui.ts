/** Shared browser helpers: animated dialogs, toasts and wishlist hearts. */
import { isWished, subscribe, toggleWish } from "./store";

export const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const openDialogs = new Set<HTMLDialogElement>();

function syncLock(): void {
	document.body.classList.toggle("is-locked", openDialogs.size > 0);
}

/** Opens a <dialog> as a modal with its enter transition; the browser traps focus and returns it on close. */
export function openDialog(dialog: HTMLDialogElement, focusTarget?: HTMLElement | null): void {
	if (dialog.open) return;
	wireDialog(dialog);
	dialog.showModal();
	openDialogs.add(dialog);
	syncLock();
	requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add("is-open")));
	if (focusTarget) focusTarget.focus({ preventScroll: true });
}

/** Plays the exit transition, then closes. */
export function closeDialog(dialog: HTMLDialogElement): Promise<void> {
	const { promise, resolve } = Promise.withResolvers<void>();
	if (!dialog.open) {
		resolve();
		return promise;
	}
	dialog.classList.remove("is-open");
	const finish = () => {
		dialog.close();
		openDialogs.delete(dialog);
		syncLock();
		resolve();
	};
	if (prefersReducedMotion()) finish();
	else window.setTimeout(finish, 320);
	return promise;
}

/** Wires Escape, backdrop clicks and [data-close] buttons to the animated close. */
export function wireDialog(dialog: HTMLDialogElement): void {
	if (dialog.dataset.wired) return;
	dialog.dataset.wired = "true";
	dialog.addEventListener("cancel", (event) => {
		event.preventDefault();
		void closeDialog(dialog);
	});
	dialog.addEventListener("click", (event) => {
		if (event.target === dialog) void closeDialog(dialog);
		const closer = (event.target as HTMLElement).closest("[data-close]");
		if (closer && dialog.contains(closer)) void closeDialog(dialog);
	});
}

/** Wires every element with [data-open-dialog="id"] to open that dialog. */
export function wireDialogOpeners(root: ParentNode = document): void {
	root.querySelectorAll<HTMLElement>("[data-open-dialog]").forEach((button) => {
		if (button.dataset.openerWired) return;
		button.dataset.openerWired = "true";
		button.addEventListener("click", () => {
			const dialog = document.getElementById(button.dataset.openDialog ?? "") as HTMLDialogElement | null;
			if (dialog) openDialog(dialog, dialog.querySelector<HTMLElement>("[data-autofocus]"));
		});
	});
}

export function toast(message: string, options: { action?: { label: string; href?: string; run?: () => void }; timeout?: number } = {}): void {
	let region = document.querySelector<HTMLElement>(".toast-region");
	if (!region) {
		region = document.createElement("div");
		region.className = "toast-region";
		region.setAttribute("role", "status");
		region.setAttribute("aria-live", "polite");
		document.body.append(region);
	}
	const node = document.createElement("div");
	node.className = "toast";
	const text = document.createElement("span");
	text.className = "toast__text";
	text.textContent = message;
	node.append(text);
	const dismiss = () => {
		node.classList.add("is-leaving");
		window.setTimeout(() => node.remove(), 260);
	};
	if (options.action) {
		const action = options.action;
		const control = document.createElement(action.href ? "a" : "button");
		control.className = "toast__action";
		control.textContent = action.label;
		if (control instanceof HTMLAnchorElement && action.href) control.href = action.href;
		if (control instanceof HTMLButtonElement) control.type = "button";
		control.addEventListener("click", () => {
			action.run?.();
			dismiss();
		});
		node.append(control);
	}
	region.append(node);
	window.setTimeout(dismiss, options.timeout ?? 4500);
}

/** Keeps every [data-wish="sku"] heart in sync with the wishlist and toggles it on click. */
export function wireWishButtons(root: ParentNode = document): void {
	const sync = () => {
		root.querySelectorAll<HTMLButtonElement>("[data-wish]").forEach((button) => {
			const on = isWished(button.dataset.wish ?? "");
			button.setAttribute("aria-pressed", String(on));
		});
	};
	root.querySelectorAll<HTMLButtonElement>("[data-wish]").forEach((button) => {
		if (button.dataset.wishWired) return;
		button.dataset.wishWired = "true";
		button.addEventListener("click", (event) => {
			event.preventDefault();
			event.stopPropagation();
			const on = toggleWish(button.dataset.wish ?? "");
			toast(on ? `Saved ${button.dataset.wishName ?? "this piece"} to your wishlist` : "Removed from your wishlist", {
				action: on ? { label: "View", href: button.dataset.wishUrl } : undefined,
			});
		});
	});
	subscribe(sync);
}
