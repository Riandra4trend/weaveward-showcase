/** Product page buy box: quantity stepper, add to bag with feedback, and the sticky bar on touch layouts. */
import { addToCart, MAX_QTY } from "../lib/cart";
import { toast } from "./ui";

const pdp = document.querySelector<HTMLElement>("[data-pdp]");

if (pdp) {
	const { slug = "", name = "", thumb } = pdp.dataset;
	const qtyInput = pdp.querySelector<HTMLInputElement>("[data-qty]");
	const addButton = pdp.querySelector<HTMLButtonElement>("[data-add-to-bag]");
	const addLabel = addButton?.querySelector<HTMLElement>("[data-add-label]");
	const cartUrl = document.querySelector<HTMLAnchorElement>("a.bag")?.href ?? "../../cart/";

	const clampQty = () => {
		if (!qtyInput) return 1;
		const value = Math.max(1, Math.min(MAX_QTY, Math.round(Number(qtyInput.value) || 1)));
		qtyInput.value = String(value);
		return value;
	};

	for (const button of pdp.querySelectorAll<HTMLButtonElement>("[data-qty-step]")) {
		button.addEventListener("click", () => {
			if (!qtyInput) return;
			qtyInput.value = String(Number(qtyInput.value) + Number(button.dataset.qtyStep));
			clampQty();
		});
	}
	qtyInput?.addEventListener("change", clampQty);

	const add = () => {
		const qty = clampQty();
		const variantInput = pdp.querySelector<HTMLInputElement>("[data-variant-input]:checked");
		addToCart(slug, qty, variantInput?.value);
		const variantLabel = variantInput?.dataset.label;
		toast({
			title: name,
			body: `${qty > 1 ? `${qty} added` : "Added"} to your bag${variantLabel ? `, ${variantLabel}` : ""}`,
			image: thumb,
			action: { label: "View bag", href: cartUrl },
		});
		if (addButton && addLabel) {
			addButton.classList.add("is-added");
			addLabel.textContent = "Added to bag";
			window.setTimeout(() => {
				addButton.classList.remove("is-added");
				addLabel.textContent = "Add to bag";
			}, 2000);
		}
	};

	addButton?.addEventListener("click", add);

	const sticky = document.querySelector<HTMLElement>("[data-sticky-buy]");
	const stickyButton = sticky?.querySelector<HTMLButtonElement>("[data-sticky-add]");
	stickyButton?.addEventListener("click", add);
	if (sticky && addButton && stickyButton) {
		new IntersectionObserver(([entry]) => {
			const show = Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.top < 0);
			sticky.classList.toggle("is-visible", show);
			sticky.setAttribute("aria-hidden", String(!show));
			stickyButton.tabIndex = show ? 0 : -1;
		}).observe(addButton);
	}
}
