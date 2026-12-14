/** One delegated handler for every accordion, including ones rendered by client scripts. */
export function wireAccordions(): void {
	if (document.documentElement.dataset.accordionWired) return;
	document.documentElement.dataset.accordionWired = "true";
	const setOpen = (trigger: HTMLButtonElement, open: boolean) => {
		trigger.setAttribute("aria-expanded", String(open));
		document.getElementById(trigger.getAttribute("aria-controls") ?? "")?.toggleAttribute("hidden", !open);
	};
	document.addEventListener("click", (event) => {
		const trigger = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-accordion-trigger]");
		if (trigger) setOpen(trigger, trigger.getAttribute("aria-expanded") !== "true");
	});
	/* A deep link such as /help/#returns opens the matching item. */
	const openFromHash = () => {
		if (!location.hash) return;
		const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
		const trigger = target?.querySelector<HTMLButtonElement>(":scope > .accordion__heading [data-accordion-trigger]");
		if (trigger) setOpen(trigger, true);
	};
	openFromHash();
	window.addEventListener("hashchange", openFromHash);
}
