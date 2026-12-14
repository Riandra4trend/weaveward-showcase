/** Shared browser helpers: animated dialogs, toasts, accordions and reduced-motion checks. */

export const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const openDialogs = new Set<HTMLDialogElement>();

function syncLock(): void {
	document.body.classList.toggle("is-locked", openDialogs.size > 0);
}

/** Opens a <dialog> as a modal with its enter transition; the browser traps focus. */
export function openDialog(dialog: HTMLDialogElement, focusTarget?: HTMLElement | null): void {
	if (dialog.open) return;
	wireDialog(dialog);
	dialog.showModal();
	openDialogs.add(dialog);
	syncLock();
	requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add("is-open")));
	focusTarget?.focus({ preventScroll: true });
}

/** Plays the exit transition, then closes; the browser returns focus to the opener. */
export function closeDialog(dialog: HTMLDialogElement): void {
	if (!dialog.open) return;
	dialog.classList.remove("is-open");
	const finish = () => {
		dialog.close();
		openDialogs.delete(dialog);
		syncLock();
	};
	if (prefersReducedMotion()) finish();
	else window.setTimeout(finish, 320);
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
		if (target === dialog) closeDialog(dialog);
		const closer = target.closest("[data-close]");
		if (closer && dialog.contains(closer)) closeDialog(dialog);
	});
}

/** Opens the dialog named in a trigger's data-open attribute. */
export function wireDialogTriggers(root: ParentNode = document): void {
	for (const trigger of root.querySelectorAll<HTMLElement>("[data-open]")) {
		if (trigger.dataset.openWired) continue;
		trigger.dataset.openWired = "true";
		trigger.addEventListener("click", () => {
			const dialog = document.getElementById(trigger.dataset.open ?? "");
			if (dialog instanceof HTMLDialogElement) openDialog(dialog);
		});
	}
}

export function toast(message: string, action?: { label: string; href?: string; run?: () => void }, timeout = 4200): void {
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
	node.style.pointerEvents = "auto";
	const text = document.createElement("span");
	text.textContent = message;
	text.style.flex = "1";
	node.append(text);
	const dismiss = () => {
		node.classList.add("is-leaving");
		window.setTimeout(() => node.remove(), 280);
	};
	if (action) {
		const control = action.href ? document.createElement("a") : document.createElement("button");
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
	window.setTimeout(dismiss, timeout);
}

/** Toggles accordions built as button[aria-expanded][aria-controls] with a hidden panel. */
export function wireAccordions(root: ParentNode = document): void {
	for (const button of root.querySelectorAll<HTMLButtonElement>(".acc__btn")) {
		if (button.dataset.wired) continue;
		button.dataset.wired = "true";
		button.addEventListener("click", () => {
			const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
			const open = button.getAttribute("aria-expanded") !== "true";
			button.setAttribute("aria-expanded", String(open));
			if (panel) panel.hidden = !open;
		});
	}
}

/** Prev and next buttons for every horizontal rail on the page. */
export function wireRails(root: ParentNode = document): void {
	for (const rail of root.querySelectorAll<HTMLElement>("[data-rail]")) {
		if (rail.dataset.wired) continue;
		rail.dataset.wired = "true";
		const track = rail.querySelector<HTMLElement>(".rail__track");
		const prev = rail.querySelector<HTMLButtonElement>(".rail__btn--prev");
		const next = rail.querySelector<HTMLButtonElement>(".rail__btn--next");
		if (!track) continue;
		const sync = () => {
			const max = track.scrollWidth - track.clientWidth - 2;
			if (prev) prev.disabled = track.scrollLeft <= 2;
			if (next) next.disabled = track.scrollLeft >= max;
		};
		const step = (direction: number) => track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: prefersReducedMotion() ? "auto" : "smooth" });
		prev?.addEventListener("click", () => step(-1));
		next?.addEventListener("click", () => step(1));
		track.addEventListener("scroll", sync, { passive: true });
		window.addEventListener("resize", sync, { passive: true });
		sync();
	}
}
