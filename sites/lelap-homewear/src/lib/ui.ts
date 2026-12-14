/** Shared browser helpers: animated dialogs, toasts and reduced-motion checks. */

export const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const openDialogs = new Set<HTMLDialogElement>();

function syncLock(): void {
	document.body.classList.toggle("is-locked", openDialogs.size > 0);
}

/** Opens a <dialog> as a modal with its enter transition; focus is trapped by the browser. */
export function openDialog(dialog: HTMLDialogElement, focusTarget?: HTMLElement | null): void {
	if (dialog.open) return;
	dialog.showModal();
	openDialogs.add(dialog);
	syncLock();
	requestAnimationFrame(() => {
		requestAnimationFrame(() => dialog.classList.add("is-open"));
	});
	/* Without a target, focus the dialog itself so the first button does not show a focus ring on open. */
	if (!focusTarget && !dialog.hasAttribute("tabindex")) dialog.setAttribute("tabindex", "-1");
	(focusTarget ?? dialog).focus({ preventScroll: true });
}

/** Plays the exit transition, then closes; the browser returns focus to the opener. */
export function closeDialog(dialog: HTMLDialogElement): Promise<void> {
	const { promise, resolve } = Promise.withResolvers<void>();
	if (!dialog.open) {
		resolve();
		return promise;
	}
	dialog.classList.remove("is-open");
	let done = false;
	const finish = () => {
		if (done) return;
		done = true;
		dialog.close();
		openDialogs.delete(dialog);
		syncLock();
		resolve();
	};
	if (prefersReducedMotion()) {
		finish();
		return promise;
	}
	const onEnd = (event: TransitionEvent) => {
		if (event.target !== dialog) return;
		dialog.removeEventListener("transitionend", onEnd);
		finish();
	};
	dialog.addEventListener("transitionend", onEnd);
	window.setTimeout(() => {
		dialog.removeEventListener("transitionend", onEnd);
		finish();
	}, 450);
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

export function toast(message: string, options: { action?: { label: string; run: () => void }; timeout?: number } = {}): void {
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
	if (options.action) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "toast__action";
		button.textContent = options.action.label;
		button.style.cssText =
			"min-height:2.75rem;padding:0 .9rem;border:1px solid rgb(255 255 255 / .45);border-radius:999px;background:transparent;color:inherit;font-weight:700;font-size:.875rem";
		button.addEventListener("click", () => {
			options.action?.run();
			dismiss();
		});
		node.append(button);
	}
	region.append(node);
	const dismiss = () => {
		node.classList.add("is-leaving");
		window.setTimeout(() => node.remove(), 280);
	};
	window.setTimeout(dismiss, options.timeout ?? 4200);
}
