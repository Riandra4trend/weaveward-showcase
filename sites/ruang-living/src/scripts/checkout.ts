/** Checkout: delivery options by city and bag, assembly, delivery dates, validation and a demo order. */
import { POLICY } from "../data/site";
import { clearCart, escapeHtml, type Order, readCart, readCatalog, resolveLines, rupiah, saveOrder } from "../lib/cart";
import { CITIES, deliveryOptions } from "../lib/shipping";

const root = document.querySelector<HTMLElement>("[data-checkout]");
const form = root?.querySelector<HTMLFormElement>("[data-checkout-form]");

/** Lead time in days before the first delivery date, read from the product's lead-time text. */
function leadDays(leadTime: string): number {
	if (/carved to order/i.test(leadTime)) return 42;
	if (/made to order/i.test(leadTime)) return 28;
	if (/3 to 7 days/i.test(leadTime)) return 3;
	return 2;
}

function init(root: HTMLElement, form: HTMLFormElement): void {
	const catalog = readCatalog();
	const lines = resolveLines(readCart(), catalog);
	const empty = root.querySelector<HTMLElement>("[data-checkout-empty]");

	if (!lines.length) {
		if (empty) empty.hidden = false;
	} else {
		if (empty) empty.hidden = true;
		form.hidden = false;
		const subtotal = lines.reduce((sum, entry) => sum + entry.total, 0);
		const needsCrew = lines.some((entry) => entry.item.delivery === "white-glove");
		const needsAssembly = lines.some((entry) => entry.item.assembly);
		const citySelect = form.querySelector<HTMLSelectElement>("[name=city]");
		const optionsBox = form.querySelector<HTMLElement>("[data-delivery-options]");
		const dateSelect = form.querySelector<HTMLSelectElement>("[data-date-select]");
		const assemblyWrap = form.querySelector<HTMLElement>("[data-assembly-wrap]");
		const assemblyInput = form.querySelector<HTMLInputElement>("[data-assembly]");
		const cityHint = form.querySelector<HTMLElement>("[data-city-hint]");
		const set = (selector: string, text: string) => {
			const el = form.querySelector<HTMLElement>(selector);
			if (el) el.textContent = text;
		};

		if (assemblyWrap) assemblyWrap.hidden = !needsAssembly;
		if (assemblyInput && !needsAssembly) assemblyInput.checked = false;

		const miniLines = form.querySelector<HTMLElement>("[data-mini-lines]");
		if (miniLines) {
			miniLines.innerHTML = lines
				.map(
					({ line, item, variantLabel, total }) => `<li>
						<img src="${escapeHtml(item.image)}" alt="" width="56" height="56" class="${item.photo ? "is-photo" : ""}">
						<span>${escapeHtml(item.name)}<small>${line.qty} x ${rupiah(item.price)}${variantLabel ? `, ${escapeHtml(variantLabel)}` : ""}</small></span>
						<span>${rupiah(total)}</span>
					</li>`,
				)
				.join("");
		}

		/* Delivery dates: Monday to Saturday after the longest lead time, or weekends for the weekend slot. */
		const longest = Math.max(...lines.map((entry) => leadDays(entry.item.leadTime)));
		const formatter = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
		const renderDates = (weekend: boolean) => {
			if (!dateSelect) return;
			const previous = dateSelect.value;
			const start = new Date();
			start.setHours(12, 0, 0, 0);
			start.setDate(start.getDate() + longest);
			const dates: Date[] = [];
			for (let offset = 0; dates.length < 10 && offset < 60; offset += 1) {
				const day = new Date(start);
				day.setDate(start.getDate() + offset);
				const weekday = day.getDay();
				if (weekend ? weekday === 0 || weekday === 6 : weekday !== 0) dates.push(day);
			}
			dateSelect.innerHTML = `<option value="">Choose a date</option>${dates
				.map((day) => {
					const value = day.toISOString().slice(0, 10);
					return `<option value="${value}"${value === previous ? " selected" : ""}>${formatter.format(day)}</option>`;
				})
				.join("")}`;
			set("[data-date-hint]", `Earliest ${formatter.format(dates[0] ?? start)}, based on the longest lead time in your bag. The crew confirms a two-hour window the day before.`);
		};

		const renderOptions = () => {
			if (!optionsBox) return;
			const city = citySelect?.value || "Jakarta";
			const selected = form.querySelector<HTMLInputElement>("[name=delivery]:checked")?.value;
			const options = deliveryOptions(subtotal, needsCrew, city);
			const legend = optionsBox.querySelector("legend")?.outerHTML ?? "";
			optionsBox.innerHTML =
				legend +
				options
					.map(
						(option, index) => `<label class="option">
							<input type="radio" name="delivery" value="${option.id}" data-fee="${option.fee}" data-label="${escapeHtml(option.label)}"${(selected ? selected === option.id : index === 0) ? " checked" : ""}>
							<span class="option__radio" aria-hidden="true"></span>
							<span class="option__text"><strong>${escapeHtml(option.label)}</strong><span>${escapeHtml(option.detail)}</span></span>
							<span class="option__fee">${option.fee ? rupiah(option.fee) : "Free"}</span>
						</label>`,
					)
					.join("");
			const entry = CITIES.find((candidate) => candidate.name === citySelect?.value);
			if (cityHint) {
				cityHint.textContent = !entry
					? `Our own crews deliver to ${POLICY.whiteGloveCities.join(", ")}`
					: entry.crew
						? `${entry.name} is served by our own delivery crew`
						: `${entry.name} is reached by freight and a local crew; allow 7 to 14 extra days`;
			}
		};

		const totals = () => {
			const delivery = form.querySelector<HTMLInputElement>("[name=delivery]:checked");
			const deliveryFee = Number(delivery?.dataset.fee ?? 0);
			const assembly = assemblyInput?.checked && needsAssembly ? POLICY.assemblyFee : 0;
			set("[data-co-subtotal]", rupiah(subtotal));
			set("[data-co-delivery]", deliveryFee ? rupiah(deliveryFee) : "Free");
			set("[data-co-assembly]", rupiah(assembly));
			const assemblyRow = form.querySelector<HTMLElement>("[data-co-assembly-row]");
			if (assemblyRow) assemblyRow.hidden = !assembly;
			set("[data-co-total]", rupiah(subtotal + deliveryFee + assembly));
			return { deliveryFee, assembly, deliveryLabel: delivery?.dataset.label ?? "" };
		};

		renderOptions();
		renderDates(false);
		totals();

		form.addEventListener("change", (event) => {
			const target = event.target as HTMLElement;
			if (target === citySelect) renderOptions();
			if (target.getAttribute("name") === "delivery" || target === citySelect) {
				const weekend = form.querySelector<HTMLInputElement>("[name=delivery]:checked")?.value === "white-glove-weekend";
				renderDates(weekend);
			}
			totals();
			const field = target.closest(".field");
			if (field?.classList.contains("has-error")) validateField(target as HTMLInputElement);
		});

		/* Validation */
		const validateField = (input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
			const field = input.closest<HTMLElement>(".field");
			if (!field) return true;
			if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.value = input.value.trimStart();
			const valid = input.checkValidity();
			field.classList.toggle("has-error", !valid);
			input.setAttribute("aria-invalid", String(!valid));
			return valid;
		};

		for (const input of form.querySelectorAll<HTMLInputElement>(".field input, .field textarea, .field select")) {
			input.addEventListener("blur", () => {
				if (input.value) validateField(input);
			});
			input.addEventListener("input", () => {
				if (input.closest(".field")?.classList.contains("has-error")) validateField(input);
			});
		}

		form.addEventListener("submit", (event) => {
			event.preventDefault();
			const fields = Array.from(form.querySelectorAll<HTMLInputElement>(".field input[required], .field textarea[required], .field select[required]"));
			const invalid = fields.filter((input) => !validateField(input));
			const banner = form.querySelector<HTMLElement>("[data-form-error]");
			if (invalid.length) {
				if (banner) {
					banner.hidden = false;
					set("[data-error-count]", `${invalid.length} ${invalid.length === 1 ? "field needs" : "fields need"} attention.`);
				}
				invalid[0]?.focus();
				return;
			}
			if (banner) banner.hidden = true;

			const button = form.querySelector<HTMLButtonElement>("[data-place]");
			button?.classList.add("is-busy");
			button?.setAttribute("aria-busy", "true");
			set("[data-place-label]", "Placing order");

			const data = new FormData(form);
			const { deliveryFee, assembly, deliveryLabel } = totals();
			const now = new Date();
			const order: Order = {
				number: `RL-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(Math.floor(1000 + Math.random() * 9000))}`,
				placedAt: now.toISOString(),
				name: String(data.get("name")),
				email: String(data.get("email")),
				phone: String(data.get("phone")),
				address: String(data.get("address")),
				city: String(data.get("city")),
				postalCode: String(data.get("postalCode")),
				deliveryLabel,
				deliveryDate: String(data.get("date")),
				payment: String(data.get("payment")),
				lines: lines.map(({ line, item, variantLabel }) => ({
					name: item.name,
					variant: variantLabel,
					qty: line.qty,
					price: item.price,
					image: item.image,
					photo: item.photo,
					url: item.url,
					assembly: item.assembly,
				})),
				subtotal,
				delivery: deliveryFee,
				assembly,
				total: subtotal + deliveryFee + assembly,
			};
			saveOrder(order);
			window.setTimeout(() => {
				clearCart();
				window.location.assign(root.dataset.confirmUrl ?? "confirmation/");
			}, 700);
		});
	}
}

if (root && form) {
	init(root, form);
	// A bag filled in another tab (or by a test harness) shows the form without a reload.
	window.addEventListener("cart:change", () => {
		if (form.hidden) init(root, form);
	});
}
