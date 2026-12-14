/** Shared browser helpers: modal dialogs and sheets, toasts and countdowns. */

const openDialogs = new Set<HTMLDialogElement>();

function syncLock(): void {
	document.body.classList.toggle("is-locked", openDialogs.size > 0);
}

/** Opens a <dialog> as a modal; the browser traps focus and returns it to the opener on close. */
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
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
	else window.setTimeout(finish, 260);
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
		if (target.closest("[data-close]")) closeDialog(dialog);
	});
}

export function toast(message: string, action?: { label: string; href?: string; run?: () => void }): void {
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
	text.textContent = message;
	node.append(text);
	const dismiss = () => {
		node.classList.add("is-leaving");
		window.setTimeout(() => node.remove(), 260);
	};
	if (action) {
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
	window.setTimeout(dismiss, 4800);
}

/** Splits milliseconds into zero-padded hours, minutes and seconds. */
export function clockParts(ms: number): { days: number; hours: string; minutes: string; seconds: string } {
	const total = Math.max(0, Math.floor(ms / 1000));
	const pad = (value: number) => String(value).padStart(2, "0");
	return {
		days: Math.floor(total / 86400),
		hours: pad(Math.floor((total % 86400) / 3600)),
		minutes: pad(Math.floor((total % 3600) / 60)),
		seconds: pad(total % 60),
	};
}

/** Ticks every second until `end`, then calls `onEnd` once. Returns a stop function. */
export function countdown(end: number, onTick: (remaining: number) => void, onEnd?: () => void): () => void {
	let timer = 0;
	const tick = () => {
		const remaining = end - Date.now();
		onTick(Math.max(0, remaining));
		if (remaining <= 0) {
			window.clearInterval(timer);
			onEnd?.();
		}
	};
	tick();
	timer = window.setInterval(tick, 1000);
	return () => window.clearInterval(timer);
}
