/** Hotspots and legend buttons in the hero open one product card at a time; Escape or the close button dismisses it. */

const hero = document.querySelector<HTMLElement>("[data-hero]");

if (hero) {
	const triggers = Array.from(hero.querySelectorAll<HTMLButtonElement>("[data-hotspot-trigger]"));
	const cards = Array.from(hero.querySelectorAll<HTMLElement>("[data-hero-card]"));
	let openKey: string | null = null;
	let returnFocus: HTMLElement | null = null;

	const setOpen = (key: string | null, opener?: HTMLElement) => {
		openKey = key;
		for (const card of cards) card.hidden = card.dataset.heroCard !== key;
		for (const trigger of triggers) trigger.setAttribute("aria-expanded", String(trigger.dataset.hotspotTrigger === key));
		if (key && opener) returnFocus = opener;
	};

	for (const trigger of triggers) {
		trigger.addEventListener("click", () => {
			const key = trigger.dataset.hotspotTrigger ?? null;
			setOpen(openKey === key ? null : key, trigger);
		});
	}

	for (const button of hero.querySelectorAll<HTMLButtonElement>("[data-hero-card-close]")) {
		button.addEventListener("click", () => {
			setOpen(null);
			returnFocus?.focus();
		});
	}

	hero.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && openKey) {
			setOpen(null);
			returnFocus?.focus();
		}
	});
}
