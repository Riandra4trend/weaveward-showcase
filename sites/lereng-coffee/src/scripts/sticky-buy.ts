/**
 * Shows the touch layout's sticky add to bag bar once the main button has
 * scrolled above the viewport. Reads the position on every scroll, so a fast
 * jump back to the top hides it again.
 */
export function watchStickyBar(mainButton: HTMLElement, bar: HTMLElement, barButton: HTMLButtonElement) {
	let visible: boolean | null = null;
	const update = () => {
		const show = mainButton.getBoundingClientRect().bottom < 0;
		if (show === visible) return;
		visible = show;
		bar.classList.toggle("is-visible", show);
		bar.setAttribute("aria-hidden", String(!show));
		barButton.tabIndex = show ? 0 : -1;
		document.documentElement.style.setProperty("--toast-offset", show ? "76px" : "0px");
	};
	addEventListener("scroll", update, { passive: true });
	addEventListener("resize", update);
	update();
}
