import { addLine, bumpBag, type CartLine, showToast } from "./cart";
import { href } from "@showcase/seo";

/** Any button with data-quick-add='{...CartLine}' adds that line to the bag with feedback. */
document.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-quick-add]");
	if (!button || button.dataset.busy) return;
	const line = JSON.parse(button.dataset.quickAdd ?? "{}") as CartLine;
	addLine(line);
	bumpBag();
	showToast({ title: `${line.name} added`, text: line.variant, actionHref: href("/cart/"), actionLabel: "View bag" });
	button.dataset.busy = "1";
	button.classList.add("is-added");
	const label = button.querySelector<HTMLElement>("[data-label]");
	const original = label?.textContent ?? "";
	if (label) label.textContent = "Added";
	setTimeout(() => {
		button.classList.remove("is-added");
		if (label) label.textContent = original;
		delete button.dataset.busy;
	}, 1600);
});
