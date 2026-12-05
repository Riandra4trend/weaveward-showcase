/** The bag page: renders lines from localStorage, changes quantity and colour, removes with undo. */
import { POLICY } from "../data/site";
import { addToCart, escapeHtml, readCart, readCatalog, removeLine, resolveLines, rupiah, setQty } from "../lib/cart";
import { iconSvg } from "../lib/icons";
import { deliveryOptions } from "../lib/shipping";
import { toast } from "./ui";

const root = document.querySelector<HTMLElement>("[data-cart]");

if (root) {
	const catalog = readCatalog();
	const list = root.querySelector<HTMLElement>("[data-lines]");
	const filled = root.querySelector<HTMLElement>("[data-cart-filled]");
	const empty = root.querySelector<HTMLElement>("[data-cart-empty]");
	const loading = root.querySelector<HTMLElement>("[data-cart-loading]");
	const summaryLine = root.querySelector<HTMLElement>("[data-cart-summary-line]");
	const set = (selector: string, text: string) => {
		const el = root.querySelector<HTMLElement>(selector);
		if (el) el.textContent = text;
	};

	const render = () => {
		const lines = resolveLines(readCart(), catalog);
		loading?.remove();
		const count = lines.reduce((sum, entry) => sum + entry.line.qty, 0);
		if (filled) filled.hidden = lines.length === 0;
		if (empty) empty.hidden = lines.length > 0;
		if (summaryLine) summaryLine.textContent = count ? `${count} ${count === 1 ? "piece" : "pieces"}, saved on this device` : "Nothing here yet";
		if (!list || !lines.length) return;

		list.innerHTML = lines
			.map(({ line, item, total }) => {
				const key = `${line.slug}|${line.variant ?? ""}`;
				const variantSelect = item.variants.length
					? `<label class="visually-hidden" for="v-${escapeHtml(key)}">Colour for ${escapeHtml(item.name)}</label>
						<select class="select line__variant" id="v-${escapeHtml(key)}" data-variant-select="${escapeHtml(key)}">
							${item.variants.map((variant) => `<option value="${escapeHtml(variant.name)}"${variant.name === line.variant ? " selected" : ""}>${escapeHtml(variant.label)}</option>`).join("")}
						</select>`
					: "";
				return `<li class="line" data-key="${escapeHtml(key)}">
					<a class="line__img" href="${escapeHtml(item.url)}" tabindex="-1" aria-hidden="true"><img src="${escapeHtml(item.image)}" alt="" width="140" height="140" class="${item.photo ? "is-photo" : ""}" loading="lazy"></a>
					<div class="line__info">
						<span class="line__cat">${escapeHtml(item.category)}</span>
						<a class="line__name" href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>
						<span class="line__meta">${rupiah(item.price)} each · ${escapeHtml(item.leadTime)}</span>
						<div class="line__controls">
							${variantSelect}
							<div class="qty" role="group" aria-label="Quantity of ${escapeHtml(item.name)}">
								<button type="button" data-step="-1" data-key="${escapeHtml(key)}" aria-label="Decrease quantity">${iconSvg("minus")}</button>
								<output aria-live="polite">${line.qty}</output>
								<button type="button" data-step="1" data-key="${escapeHtml(key)}" aria-label="Increase quantity">${iconSvg("plus")}</button>
							</div>
							<button class="line__remove" type="button" data-remove="${escapeHtml(key)}">${iconSvg("trash")}Remove</button>
						</div>
					</div>
					<p class="line__price">${rupiah(total)}</p>
				</li>`;
			})
			.join("");

		const subtotal = lines.reduce((sum, entry) => sum + entry.total, 0);
		const needsCrew = lines.some((entry) => entry.item.delivery === "white-glove");
		const delivery = deliveryOptions(subtotal, needsCrew, "Jakarta")[0]?.fee ?? 0;
		const freeFrom = needsCrew ? POLICY.freeWhiteGloveFrom : POLICY.freeCourierFrom;
		set("[data-subtotal]", rupiah(subtotal));
		set("[data-delivery]", delivery ? rupiah(delivery) : "Free");
		set("[data-total]", rupiah(subtotal + delivery));
		set(
			"[data-delivery-hint]",
			subtotal >= freeFrom
				? `Your ${needsCrew ? "white-glove" : "courier"} delivery is free. Jakarta rate shown; your city is confirmed at checkout.`
				: `${rupiah(freeFrom - subtotal)} more for free ${needsCrew ? "white-glove" : "courier"} delivery. Jakarta rate shown; your city is confirmed at checkout.`,
		);
		const bar = root.querySelector<HTMLElement>("[data-free-bar]");
		if (bar) bar.style.width = `${Math.min(100, (subtotal / freeFrom) * 100)}%`;
	};

	const parseKey = (key: string) => {
		const [slug = "", variant = ""] = key.split("|");
		return { slug, variant: variant || undefined };
	};

	root.addEventListener("click", (event) => {
		const target = event.target as Element;
		const step = target.closest<HTMLButtonElement>("[data-step]");
		if (step?.dataset.key) {
			const { slug, variant } = parseKey(step.dataset.key);
			const line = readCart().find((entry) => entry.slug === slug && (entry.variant ?? "") === (variant ?? ""));
			if (!line) return;
			const next = line.qty + Number(step.dataset.step);
			if (next < 1) return;
			setQty(slug, variant, next);
			root.querySelector<HTMLButtonElement>(`[data-step="${step.dataset.step}"][data-key="${CSS.escape(step.dataset.key)}"]`)?.focus();
			return;
		}
		const remove = target.closest<HTMLButtonElement>("[data-remove]");
		if (remove?.dataset.remove) {
			const { slug, variant } = parseKey(remove.dataset.remove);
			const line = readCart().find((entry) => entry.slug === slug && (entry.variant ?? "") === (variant ?? ""));
			const item = catalog.find((entry) => entry.slug === slug);
			const row = remove.closest<HTMLElement>(".line");
			const finish = () => {
				removeLine(slug, variant);
				root.querySelector<HTMLElement>("h1")?.focus();
				if (line && item) {
					toast({ title: `${item.name} removed`, body: "Changed your mind?", image: item.image });
					const region = document.querySelector("[data-toast-region]");
					const last = region?.lastElementChild;
					if (last) {
						const undo = document.createElement("button");
						undo.type = "button";
						undo.className = "btn btn--sm btn--light";
						undo.textContent = "Undo";
						undo.addEventListener("click", () => {
							addToCart(line.slug, line.qty, line.variant);
							last.remove();
						});
						last.append(undo);
					}
				}
			};
			if (row && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
				row.classList.add("is-leaving");
				row.addEventListener("animationend", finish, { once: true });
			} else finish();
		}
	});

	root.addEventListener("change", (event) => {
		const select = (event.target as Element).closest<HTMLSelectElement>("[data-variant-select]");
		if (!select?.dataset.variantSelect) return;
		const { slug, variant } = parseKey(select.dataset.variantSelect);
		const line = readCart().find((entry) => entry.slug === slug && (entry.variant ?? "") === (variant ?? ""));
		if (!line) return;
		removeLine(slug, variant);
		addToCart(slug, line.qty, select.value);
	});

	root.querySelector("h1")?.setAttribute("tabindex", "-1");
	render();
	window.addEventListener("storage", render);
	window.addEventListener("cart:change", render);
}
