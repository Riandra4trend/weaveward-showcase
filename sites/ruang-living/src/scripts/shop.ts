/** Shop filters: search, 3D only, room, material, price and sort, mirrored in the URL so results can be shared. */
import { escapeHtml } from "../lib/cart";
import { iconSvg } from "../lib/icons";
import { trapFocus } from "./ui";

const shop = document.querySelector<HTMLElement>("[data-shop]");

interface FilterState {
	q: string;
	ar: boolean;
	rooms: string[];
	materials: string[];
	price: string;
	sort: string;
}

if (shop) {
	const form = shop.querySelector<HTMLFormElement>("[data-filter-form]");
	const grid = shop.querySelector<HTMLElement>("[data-grid]");
	const cards = Array.from(shop.querySelectorAll<HTMLElement>("[data-product-card]"));
	const sort = shop.querySelector<HTMLSelectElement>("[data-sort]");
	const countEl = shop.querySelector<HTMLElement>("[data-result-count]");
	const applyCount = shop.querySelector<HTMLElement>("[data-apply-count]");
	const filterCount = shop.querySelector<HTMLElement>("[data-filter-count]");
	const empty = shop.querySelector<HTMLElement>("[data-empty]");
	const activeBar = shop.querySelector<HTMLElement>("[data-active-filters]");
	const panel = shop.querySelector<HTMLElement>("[data-filters]");
	const scrim = shop.querySelector<HTMLElement>("[data-filters-scrim]");
	const openButton = shop.querySelector<HTMLButtonElement>("[data-filters-open]");
	const original = [...cards];

	if (form && grid && sort) {
		const labelFor = (input: HTMLInputElement) => input.closest("label")?.textContent?.trim().replace(/\s+/g, " ") ?? input.value;

		const readState = (): FilterState => {
			const data = new FormData(form);
			return {
				q: String(data.get("q") ?? "").trim().toLowerCase(),
				ar: data.get("ar") === "1",
				rooms: data.getAll("room").map(String),
				materials: data.getAll("material").map(String),
				price: String(data.get("price") ?? ""),
				sort: sort.value,
			};
		};

		const writeUrl = (state: FilterState) => {
			const params = new URLSearchParams();
			if (state.q) params.set("q", state.q);
			if (state.ar) params.set("ar", "1");
			for (const room of state.rooms) params.append("room", room);
			for (const material of state.materials) params.append("material", material);
			if (state.price) params.set("price", state.price);
			if (state.sort !== "featured") params.set("sort", state.sort);
			const query = params.toString();
			history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}`);
		};

		const apply = () => {
			const state = readState();
			const [min, max] = state.price ? state.price.split("-").map((value) => (value ? Number(value) : undefined)) : [undefined, undefined];
			let shown = 0;
			for (const card of cards) {
				const price = Number(card.dataset.price);
				const rooms = (card.dataset.rooms ?? "").split(" ");
				const materials = (card.dataset.materials ?? "").split(" ");
				const visible =
					(!state.q || (card.dataset.search ?? "").includes(state.q)) &&
					(!state.ar || card.dataset.hasModel === "true") &&
					(!state.rooms.length || state.rooms.some((room) => rooms.includes(room))) &&
					(!state.materials.length || state.materials.some((material) => materials.includes(material))) &&
					(min === undefined || price >= min) &&
					(max === undefined || price <= max);
				card.classList.toggle("is-hidden", !visible);
				if (visible) shown += 1;
			}

			const sorted = [...original];
			if (state.sort === "price-asc") sorted.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
			if (state.sort === "price-desc") sorted.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
			if (state.sort === "rating") sorted.sort((a, b) => Number(b.dataset.rating) - Number(a.dataset.rating));
			for (const card of sorted) grid.append(card);

			const label = `${shown} ${shown === 1 ? "piece" : "pieces"}`;
			if (countEl) countEl.textContent = label;
			if (applyCount) applyCount.textContent = String(shown);
			if (empty) empty.hidden = shown > 0;
			grid.hidden = shown === 0;

			const chips: { label: string; clear: () => void }[] = [];
			const searchInput = form.elements.namedItem("q") as HTMLInputElement | null;
			if (state.q && searchInput) chips.push({ label: `"${state.q}"`, clear: () => (searchInput.value = "") });
			for (const input of form.querySelectorAll<HTMLInputElement>("input[type=checkbox]:checked")) {
				chips.push({ label: input.name === "ar" ? "3D and AR ready" : labelFor(input), clear: () => (input.checked = false) });
			}
			const priceInput = form.querySelector<HTMLInputElement>("input[name=price]:checked");
			if (priceInput && priceInput.value) {
				chips.push({
					label: labelFor(priceInput),
					clear: () => {
						const any = form.querySelector<HTMLInputElement>("input[name=price][value='']");
						if (any) any.checked = true;
					},
				});
			}
			if (activeBar) {
				activeBar.hidden = chips.length === 0;
				activeBar.replaceChildren(
					...chips.map((chip) => {
						const button = document.createElement("button");
						button.type = "button";
						button.innerHTML = `${escapeHtml(chip.label)}${iconSvg("close")}`;
						button.setAttribute("aria-label", `Remove filter ${chip.label}`);
						button.addEventListener("click", () => {
							chip.clear();
							apply();
						});
						return button;
					}),
				);
			}
			if (filterCount) {
				const count = chips.length;
				filterCount.textContent = String(count);
				filterCount.hidden = count === 0;
			}
			writeUrl(state);
		};

		/* Restore from the URL */
		const params = new URLSearchParams(location.search);
		const q = params.get("q");
		const searchInput = form.elements.namedItem("q") as HTMLInputElement | null;
		if (q && searchInput) searchInput.value = q;
		for (const input of form.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) {
			if (input.name === "ar") input.checked = params.get("ar") === "1";
			else input.checked = params.getAll(input.name).includes(input.value);
		}
		const price = params.get("price");
		if (price) {
			const input = form.querySelector<HTMLInputElement>(`input[name=price][value="${CSS.escape(price)}"]`);
			if (input) input.checked = true;
		}
		const sortParam = params.get("sort");
		if (sortParam && [...sort.options].some((option) => option.value === sortParam)) sort.value = sortParam;

		form.addEventListener("input", apply);
		form.addEventListener("submit", (event) => event.preventDefault());
		sort.addEventListener("change", apply);
		for (const button of shop.querySelectorAll<HTMLButtonElement>("[data-filters-clear]")) {
			button.addEventListener("click", () => {
				form.reset();
				apply();
			});
		}
		apply();
	}

	/* Mobile and tablet filter sheet */
	if (panel && openButton && scrim) {
		const close = () => {
			panel.classList.remove("is-open");
			scrim.hidden = true;
			openButton.setAttribute("aria-expanded", "false");
			document.body.style.overflow = "";
			document.removeEventListener("keydown", onKey);
			panel.removeAttribute("role");
			panel.removeAttribute("aria-modal");
			openButton.focus();
		};
		const onKey = trapFocus(panel, close);
		openButton.addEventListener("click", () => {
			panel.classList.add("is-open");
			panel.setAttribute("role", "dialog");
			panel.setAttribute("aria-modal", "true");
			scrim.hidden = false;
			openButton.setAttribute("aria-expanded", "true");
			document.body.style.overflow = "hidden";
			document.addEventListener("keydown", onKey);
			window.setTimeout(() => panel.querySelector<HTMLElement>("input, button")?.focus(), 80);
		});
		scrim.addEventListener("click", close);
		panel.querySelector("[data-filters-close]")?.addEventListener("click", close);
		panel.querySelector("[data-filters-apply]")?.addEventListener("click", close);
	}
}
