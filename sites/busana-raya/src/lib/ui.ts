/** Browser helpers: animated dialogs and toasts. */

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const openDialogs = new Set<HTMLDialogElement>();

function syncLock(): void {
	document.body.classList.toggle("is-locked", openDialogs.size > 0);
}

/** Opens a <dialog> as a modal; the browser traps focus and returns it on close. */
export function openDialog(dialog: HTMLDialogElement, focusTarget?: HTMLElement | null): void {
	if (dialog.open) return;
	dialog.showModal();
	openDialogs.add(dialog);
	syncLock();
	requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add("is-open")));
	focusTarget?.focus({ preventScroll: true });
}

/** Plays the exit transition, then closes. */
export function closeDialog(dialog: HTMLDialogElement): void {
	if (!dialog.open) return;
	dialog.classList.remove("is-open");
	const finish = () => {
		if (!dialog.open) return;
		dialog.close();
		openDialogs.delete(dialog);
		syncLock();
	};
	if (reducedMotion()) finish();
	else window.setTimeout(finish, 280);
}

/** Wires Escape, backdrop clicks and [data-close] buttons to the animated close. */
export function wireDialog(dialog: HTMLDialogElement): void {
	if (dialog.dataset.wired) return;
	dialog.dataset.wired = "true";
	dialog.addEventListener("cancel", (event) => {
		event.preventDefault();
		closeDialog(dialog);
	});
	dialog.addEventListener("click", (event) => {
		const target = event.target as HTMLElement;
		if (target === dialog || target.closest("[data-close]")) closeDialog(dialog);
	});
}

let zone: HTMLElement | null = null;

/** A short status message with an optional action, announced politely. */
export function toast(message: string, action?: { label: string; run: () => void }): void {
	if (!zone) {
		zone = document.createElement("div");
		zone.className = "toast-zone";
		zone.setAttribute("role", "status");
		zone.setAttribute("aria-live", "polite");
		document.body.append(zone);
	}
	const node = document.createElement("div");
	node.className = "toast";
	const text = document.createElement("span");
	text.textContent = message;
	node.append(text);
	if (action) {
		const button = document.createElement("button");
		button.type = "button";
		button.textContent = action.label;
		button.addEventListener("click", () => {
			action.run();
			node.remove();
		});
		node.append(button);
	}
	zone.append(node);
	window.setTimeout(() => node.remove(), action ? 6000 : 3200);
}
