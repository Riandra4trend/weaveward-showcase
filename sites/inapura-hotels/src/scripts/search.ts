/**
 * Results page: reads the stay and filters from the URL, prices every hotel
 * for those dates, filters with live counts, sorts, syncs the list with the
 * map and keeps the URL shareable.
 */
import { href } from "@showcase/seo";
import type { ClientHotel } from "../data/catalog";
import { haversineKm } from "../lib/geo";
import { icon } from "../lib/icons";
import { addDays, cancellationSummary, formatDay, nightsBetween, quote, ratePlans, rupiah, rupiahShort, todayISO } from "../lib/pricing";
import { guestsLabel, readStay, stayLabel, stayParams, type StayQuery } from "../lib/search-state";
import { getPriceMode, KEYS, readJSON, writeJSON, type PriceMode, type SavedSearch } from "../lib/store";
import { MapView } from "./map";
import { escapeHtml, syncCompareToggles, toast } from "./ui";

interface Refs {
	[region: string]: { name: string; reference: { name: string; lat: number; lng: number }; areas: Record<string, { name: string; lat: number; lng: number }> };
}

const data = JSON.parse(document.getElementById("search-data")!.textContent!) as { hotels: ClientHotel[]; refs: Refs };
const hotels = data.hotels;
const refs = data.refs;
const list = document.querySelector<HTMLOListElement>("[data-results-list]")!;
const items = new Map([...list.querySelectorAll<HTMLLIElement>("[data-result]")].map((li) => [li.dataset.result!, li]));
const form = document.querySelector<HTMLFormElement>("[data-filters]")!;
const filtersDialog = document.getElementById("filters") as HTMLDialogElement;
const params = new URLSearchParams(location.search);
let stay: StayQuery = readStay(params);
let mode: PriceMode = getPriceMode();

/* ---------- filters ---------- */
interface Filters {
	pmin: number;
	pmax: number;
	stars: string[];
	score: number;
	type: string[];
	areas: string[];
	amen: string[];
	free: boolean;
	pay: boolean;
	bf: boolean;
	sort: string;
}

function readFilters(source: URLSearchParams): Filters {
	const listOf = (key: string) => (source.get(key) ?? "").split(",").filter(Boolean);
	const [pmin, pmax] = (source.get("price") ?? "").split("-").map(Number);
	return {
		pmin: Number.isFinite(pmin) ? pmin! : 0,
		pmax: Number.isFinite(pmax) && pmax ? pmax! : Number.POSITIVE_INFINITY,
		stars: listOf("stars"),
		score: Number(source.get("score") ?? 0) || 0,
		type: listOf("type"),
		areas: listOf("areas"),
		amen: listOf("amen"),
		free: source.get("free") === "1",
		pay: source.get("pay") === "1",
		bf: source.get("bf") === "1",
		sort: source.get("sort") ?? "recommended",
	};
}
let filters = readFilters(params);

/* ---------- pricing for the current stay ---------- */
interface Priced {
	hotel: ClientHotel;
	fits: boolean;
	perNight: number;
	total: number;
	free: boolean;
	cancelText: string;
	distance: number;
	distanceFrom: string;
}

function priceHotel(hotel: ClientHotel, current: StayQuery): Priced {
	const guests = current.adults + current.children;
	const rooms = [...hotel.rooms].sort((a, b) => a.baseRate - b.baseRate);
	const room = rooms.find((candidate) => candidate.maxGuests * current.rooms >= guests);
	const plan = ratePlans(hotel)[0]!;
	const result = quote({
		hotel,
		baseRate: (room ?? rooms[rooms.length - 1]!).baseRate,
		plan,
		checkIn: current.checkIn,
		checkOut: current.checkOut,
		rooms: current.rooms,
		adults: current.adults,
		children: current.children,
	});
	const cancel = cancellationSummary(hotel.cancellation, plan.refundable, current.checkIn);
	const ref = refs[hotel.region]!;
	const areaRef = current.area && current.area === hotel.area ? ref.areas[current.area] : undefined;
	const from = areaRef ? { name: `${areaRef.name} centre`, lat: areaRef.lat, lng: areaRef.lng } : ref.reference;
	return {
		hotel,
		fits: !!room,
		perNight: result.perNight,
		total: result.total,
		free: cancel.free,
		cancelText: cancel.text,
		distance: Math.round(haversineKm(hotel, from) * 10) / 10,
		distanceFrom: from.name,
	};
}

function normalise(text: string): string {
	return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

/** Hotels the destination part of the search covers, before filters. */
function scope(current: StayQuery): ClientHotel[] {
	if (current.region) {
		return hotels.filter((hotel) => hotel.region === current.region && (!current.area || hotel.area === current.area));
	}
	if (current.q) {
		const query = normalise(current.q);
		return hotels.filter((hotel) =>
			[hotel.name, hotel.areaName, hotel.regionName, hotel.type].some((field) => normalise(field).includes(query)),
		);
	}
	return hotels;
}

type Facet = "price" | "stars" | "score" | "type" | "areas" | "amen" | "free" | "pay" | "bf";

function passes(p: Priced, f: Filters, skip?: Facet): boolean {
	const h = p.hotel;
	if (skip !== "price" && (p.perNight < f.pmin || p.perNight > f.pmax)) return false;
	if (skip !== "stars" && f.stars.length && !f.stars.includes(String(h.stars))) return false;
	if (skip !== "score" && h.rating < f.score) return false;
	if (skip !== "type" && f.type.length && !f.type.includes(h.type)) return false;
	if (skip !== "areas" && f.areas.length && !f.areas.includes(`${h.region}:${h.area}`)) return false;
	if (skip !== "amen" && f.amen.some((key) => !h.amenities.includes(key))) return false;
	if (skip !== "free" && f.free && !p.free) return false;
	if (skip !== "pay" && f.pay && !h.payAtHotel) return false;
	if (skip !== "bf" && f.bf && !h.breakfastIncluded) return false;
	return true;
}

function recommendedScore(p: Priced): number {
	return p.hotel.rating * 10 + Math.log10(p.hotel.reviewCount) * 4 + (p.free ? 3 : 0);
}

const sorters: Record<string, (a: Priced, b: Priced) => number> = {
	recommended: (a, b) => recommendedScore(b) - recommendedScore(a),
	price: (a, b) => a.perNight - b.perNight,
	"price-desc": (a, b) => b.perNight - a.perNight,
	rating: (a, b) => b.hotel.rating - a.hotel.rating || b.hotel.reviewCount - a.hotel.reviewCount,
	distance: (a, b) => a.distance - b.distance,
};

/* ---------- map ---------- */
let priced: Priced[] = [];
let visible: Priced[] = [];
const mapRoot = document.querySelector<HTMLElement>("#results-map")!;
const map = new MapView(mapRoot, {
	cluster: true,
	minSpan: 0.03,
	onHover: (id) => {
		for (const [slug, li] of items) li.querySelector(".hcard")?.classList.toggle("is-hot", slug === id);
	},
	onSelect: (id) => {
		if (!id) return;
		const li = items.get(id);
		if (li && !document.body.classList.contains("show-map")) {
			li.scrollIntoView({ behavior: "smooth", block: "center" });
			const card = li.querySelector(".hcard");
			card?.classList.remove("is-flash");
			void (card as HTMLElement | null)?.offsetWidth;
			card?.classList.add("is-flash");
		}
	},
	popup: (id) => {
		const p = priced.find((entry) => entry.hotel.slug === id);
		if (!p) return "";
		const link = `${href(`/hotels/${id}/`)}?${stayParams({ ...stay, q: "", region: "", area: "" })}`;
		const amount = mode === "night" ? `${rupiah(p.perNight)} a night` : `${rupiah(p.total)} total`;
		return `<a class="pp" href="${link}"><img src="${p.hotel.photo}" alt="" width="88" height="96"><span class="pp-body"><strong>${escapeHtml(p.hotel.name)}</strong><span>${escapeHtml(p.hotel.areaName)} &middot; ${p.hotel.rating.toFixed(1)}/10</span><span class="pp-price">${amount}</span><span>all-in, tax and service included</span></span></a><button type="button" class="pp-close" data-pop-close aria-label="Close">${icon("x", 14)}</button>`;
	},
});

/* ---------- rendering ---------- */
const formatCount = (n: number) => `${n} stay${n === 1 ? "" : "s"}`;

function updateCard(p: Priced): void {
	const li = items.get(p.hotel.slug)!;
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	const main = li.querySelector<HTMLElement>("[data-price-main]")!;
	const unit = li.querySelector<HTMLElement>("[data-price-unit]")!;
	const sub = li.querySelector<HTMLElement>("[data-price-sub]")!;
	const roomsText = stay.rooms > 1 ? `${stay.rooms} rooms` : "";
	if (mode === "night") {
		main.textContent = rupiah(p.perNight);
		unit.textContent = `per night${roomsText ? ` for ${roomsText}` : ""}, all-in`;
		sub.textContent = `${rupiah(p.total)} for ${nights} night${nights === 1 ? "" : "s"}, tax and service included`;
	} else {
		main.textContent = rupiah(p.total);
		unit.textContent = `total for ${nights} night${nights === 1 ? "" : "s"}, all-in`;
		sub.textContent = `${rupiah(p.perNight)} per night${roomsText ? ` for ${roomsText}` : ""}, tax and service included`;
	}
	const badge = li.querySelector<HTMLElement>("[data-cancel-badge]")!;
	badge.className = `badge ${p.free ? "badge-green" : "badge-amber"}`;
	badge.innerHTML = `${icon(p.free ? "circle-check" : "info", 14)}<span>${escapeHtml(p.cancelText)}</span>`;
	li.querySelector<HTMLElement>("[data-distance]")!.textContent = `${p.distance} km from ${p.distanceFrom}`;
	const link = `${href(`/hotels/${p.hotel.slug}/`)}?${stayParams({ ...stay, q: "", region: "", area: "" })}`;
	for (const anchor of li.querySelectorAll<HTMLAnchorElement>("[data-hotel-link]")) anchor.href = link;
}

function setCount(key: string, count: number): void {
	for (const el of form.querySelectorAll<HTMLElement>(`[data-count="${CSS.escape(key)}"]`)) {
		el.textContent = String(count);
		const input = el.closest("label")?.querySelector("input");
		if (input && !input.checked && input.type !== "radio") input.disabled = count === 0;
	}
}

function renderFacets(base: Priced[]): void {
	const count = (facet: Facet, test: (p: Priced) => boolean) => base.filter((p) => passes(p, filters, facet) && test(p)).length;
	for (const stars of ["5", "4", "3", "2"]) setCount(`stars:${stars}`, count("stars", (p) => String(p.hotel.stars) === stars));
	for (const score of [0, 9, 8.5, 8]) setCount(`score:${score}`, count("score", (p) => p.hotel.rating >= score));
	for (const type of ["Hotel", "Resort", "Villa", "Boutique hotel", "Guesthouse"]) setCount(`type:${type}`, count("type", (p) => p.hotel.type === type));
	for (const input of form.querySelectorAll<HTMLInputElement>('input[name="areas"]')) {
		setCount(`areas:${input.value}`, count("areas", (p) => `${p.hotel.region}:${p.hotel.area}` === input.value));
	}
	for (const input of form.querySelectorAll<HTMLInputElement>('input[name="amen"]')) {
		setCount(`amen:${input.value}`, count("amen", (p) => p.hotel.amenities.includes(input.value)));
	}
	setCount("free:1", count("free", (p) => p.free));
	setCount("pay:1", count("pay", (p) => p.hotel.payAtHotel));
	setCount("bf:1", count("bf", (p) => p.hotel.breakfastIncluded));
	const regions = new Set<string>(base.map((p) => p.hotel.region));
	for (const group of form.querySelectorAll<HTMLElement>("[data-area-group]")) group.hidden = !regions.has(group.dataset.areaGroup ?? "");
}

/* price slider */
const pminInput = form.querySelector<HTMLInputElement>("[data-pmin]")!;
const pmaxInput = form.querySelector<HTMLInputElement>("[data-pmax]")!;
const histogram = form.querySelector<HTMLElement>("[data-histogram]")!;
let bounds = { min: 0, max: 1 };

function renderPriceRange(base: Priced[]): void {
	const prices = base.map((p) => p.perNight);
	const step = 50000;
	bounds = prices.length
		? { min: Math.floor(Math.min(...prices) / step) * step, max: Math.ceil(Math.max(...prices) / step) * step + step }
		: { min: 0, max: 1000000 };
	for (const input of [pminInput, pmaxInput]) {
		input.min = String(bounds.min);
		input.max = String(bounds.max);
	}
	pminInput.value = String(Math.max(bounds.min, filters.pmin));
	pmaxInput.value = String(Number.isFinite(filters.pmax) ? Math.min(bounds.max, filters.pmax) : bounds.max);
	const bins = 24;
	const raw = Array.from({ length: bins }, () => 0);
	for (const price of prices) raw[Math.min(bins - 1, Math.floor(((price - bounds.min) / Math.max(1, bounds.max - bounds.min)) * bins))]! += 1;
	// A light Gaussian blur turns a handful of hotels into a readable price silhouette.
	const counts = raw.map((_, i) => raw.reduce((sum, n, j) => sum + n * Math.exp(-((i - j) ** 2) / 4.5), 0));
	const peak = Math.max(0.001, ...counts);
	const lo = Number(pminInput.value);
	const hi = Number(pmaxInput.value);
	histogram.innerHTML = counts
		.map((n, index) => {
			const binStart = bounds.min + ((bounds.max - bounds.min) / bins) * index;
			const inRange = binStart + (bounds.max - bounds.min) / bins >= lo && binStart <= hi;
			return `<span class="${inRange ? "is-in" : ""}" style="height:${Math.max(6, (n / peak) * 100)}%"></span>`;
		})
		.join("");
	form.querySelector("[data-pmin-out]")!.textContent = rupiah(lo);
	form.querySelector("[data-pmax-out]")!.textContent = hi >= bounds.max ? `${rupiah(bounds.max)}+` : rupiah(hi);
}

function renderActiveChips(): void {
	const chips: { label: string; clear: () => void }[] = [];
	if (filters.pmin > bounds.min || Number.isFinite(filters.pmax)) {
		chips.push({ label: `${rupiah(Math.max(filters.pmin, bounds.min))} to ${Number.isFinite(filters.pmax) ? rupiah(filters.pmax) : "any"}`, clear: () => ((filters.pmin = 0), (filters.pmax = Number.POSITIVE_INFINITY)) });
	}
	for (const stars of filters.stars) chips.push({ label: `${stars} stars`, clear: () => (filters.stars = filters.stars.filter((s) => s !== stars)) });
	if (filters.score) chips.push({ label: `Score ${filters.score}+`, clear: () => (filters.score = 0) });
	for (const type of filters.type) chips.push({ label: type, clear: () => (filters.type = filters.type.filter((t) => t !== type)) });
	for (const area of filters.areas) {
		const [region, slug] = area.split(":");
		chips.push({ label: refs[region!]?.areas[slug!]?.name ?? area, clear: () => (filters.areas = filters.areas.filter((a) => a !== area)) });
	}
	for (const amen of filters.amen) {
		const label = form.querySelector<HTMLInputElement>(`input[name="amen"][value="${amen}"]`)?.closest("label")?.querySelector("span")?.textContent ?? amen;
		chips.push({ label, clear: () => (filters.amen = filters.amen.filter((a) => a !== amen)) });
	}
	if (filters.free) chips.push({ label: "Free cancellation", clear: () => (filters.free = false) });
	if (filters.pay) chips.push({ label: "Pay at the hotel", clear: () => (filters.pay = false) });
	if (filters.bf) chips.push({ label: "Breakfast included", clear: () => (filters.bf = false) });
	const box = document.querySelector<HTMLElement>("[data-active-filters]")!;
	box.innerHTML = chips
		.map((chip, index) => `<button type="button" class="chip is-active" data-chip="${index}" aria-label="Remove filter: ${escapeHtml(chip.label)}">${escapeHtml(chip.label)} ${icon("x", 14)}</button>`)
		.join("");
	if (chips.length > 1) box.insertAdjacentHTML("beforeend", `<button type="button" class="link-btn" data-clear-filters>Clear all</button>`);
	box.querySelectorAll<HTMLButtonElement>("[data-chip]").forEach((button) =>
		button.addEventListener("click", () => {
			chips[Number(button.dataset.chip)]!.clear();
			syncForm();
			render();
		}),
	);
	const counter = document.querySelector<HTMLElement>("[data-filter-count]")!;
	counter.textContent = String(chips.length);
	counter.hidden = chips.length === 0;
}

function renderFlexDates(base: Priced[]): void {
	const strip = document.querySelector<HTMLElement>("[data-flex-dates]")!;
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	const today = todayISO();
	const options: { checkIn: string; low: number | null }[] = [];
	for (let offset = -3; offset <= 3; offset += 1) {
		const checkIn = addDays(stay.checkIn, offset);
		if (checkIn < today) continue;
		const trial = { ...stay, checkIn, checkOut: addDays(checkIn, nights) };
		const lows = base
			.map((p) => priceHotel(p.hotel, trial))
			.filter((p) => p.fits && passes(p, filters, "price"))
			.map((p) => p.perNight);
		options.push({ checkIn, low: lows.length ? Math.min(...lows) : null });
	}
	const cheapest = Math.min(...options.map((option) => option.low ?? Number.POSITIVE_INFINITY));
	strip.innerHTML = options
		.map((option) => {
			const current = option.checkIn === stay.checkIn;
			const low = option.low !== null && option.low === cheapest;
			const label = `${formatDay(option.checkIn)}, ${nights} night${nights === 1 ? "" : "s"}${option.low !== null ? `, from ${rupiah(option.low)} a night` : ", no stays"}${current ? ", your dates" : ""}`;
			return `<button type="button" class="flex-chip${current ? " is-current" : ""}${low ? " is-low" : ""}" data-flex="${option.checkIn}" aria-label="${label}" aria-pressed="${current}"><span>${formatDay(option.checkIn)}</span><strong>${option.low !== null ? rupiahShort(option.low) : "None"}</strong>${low ? `<span class="flex-tag">Lowest</span>` : current ? `<span class="flex-tag" style="color:var(--teal-700)">Your dates</span>` : ""}</button>`;
		})
		.join("");
}

function writeUrl(): void {
	const next = stayParams(stay);
	if (filters.pmin || Number.isFinite(filters.pmax)) next.set("price", `${filters.pmin}-${Number.isFinite(filters.pmax) ? filters.pmax : ""}`);
	if (filters.stars.length) next.set("stars", filters.stars.join(","));
	if (filters.score) next.set("score", String(filters.score));
	if (filters.type.length) next.set("type", filters.type.join(","));
	if (filters.areas.length) next.set("areas", filters.areas.join(","));
	if (filters.amen.length) next.set("amen", filters.amen.join(","));
	if (filters.free) next.set("free", "1");
	if (filters.pay) next.set("pay", "1");
	if (filters.bf) next.set("bf", "1");
	if (filters.sort !== "recommended") next.set("sort", filters.sort);
	history.replaceState(null, "", `${location.pathname}?${next}`);
	updateSaveButton();
}

function heading(base: ClientHotel[]): string {
	if (stay.region && refs[stay.region]) {
		const region = refs[stay.region]!;
		const area = stay.area ? region.areas[stay.area] : undefined;
		return area ? `Stays in ${area.name}, ${region.name}` : `Stays in ${region.name}`;
	}
	if (stay.q) return base.length ? `Stays matching \u201c${stay.q}\u201d` : `No stays match \u201c${stay.q}\u201d`;
	return "Hotels across Indonesia";
}

function render(options: { fit?: boolean } = {}): void {
	const base = scope(stay);
	priced = base.map((hotel) => priceHotel(hotel, stay));
	const fitting = priced.filter((p) => p.fits);
	renderPriceRange(fitting);
	visible = fitting.filter((p) => passes(p, filters)).sort(sorters[filters.sort] ?? sorters.recommended!);
	const visibleSet = new Set(visible.map((p) => p.hotel.slug));
	for (const p of priced) updateCard(p);
	for (const [slug, li] of items) li.hidden = !visibleSet.has(slug);
	for (const p of visible) list.append(items.get(p.hotel.slug)!);
	renderFacets(fitting);
	renderActiveChips();
	renderFlexDates(fitting);
	syncCompareToggles();

	const title = heading(base);
	document.querySelector("[data-results-title]")!.textContent = title;
	const tooSmall = priced.length - fitting.length;
	document.querySelector("[data-results-summary]")!.textContent = `${formatCount(visible.length)} for ${stayLabel(stay)}, ${guestsLabel(stay)}. Prices include tax and service.${tooSmall ? ` ${tooSmall} more cannot fit ${stay.adults + stay.children} guests in ${stay.rooms} room${stay.rooms === 1 ? "" : "s"}.` : ""}`;
	for (const button of document.querySelectorAll<HTMLElement>("[data-show-count]")) button.textContent = `Show ${formatCount(visible.length)}`;

	const empty = document.querySelector<HTMLElement>("[data-empty]")!;
	empty.hidden = visible.length > 0;
	if (!visible.length) {
		const noScope = base.length === 0;
		empty.querySelector("[data-empty-title]")!.textContent = noScope ? `We do not list stays for \u201c${stay.q}\u201d yet` : fitting.length ? "No stays match every filter" : "No room fits your group on these dates";
		empty.querySelector("[data-empty-text]")!.textContent = noScope
			? "Inapura covers Bali, Jakarta, Yogyakarta, Bandung, Labuan Bajo, Lombok, Surabaya and Malang. Try one of those, an area such as Ubud or Senggigi, or a hotel name."
			: fitting.length
				? "Try removing a filter or widening the price range. Everything shown is real inventory, so we would rather show nothing than pad the list."
				: "Add a room in the guests box so everyone has a bed, or try a destination with villas and family rooms.";
	}

	map.setPins(
		visible.map((p) => ({
			id: p.hotel.slug,
			lng: p.hotel.lng,
			lat: p.hotel.lat,
			label: rupiahShort(mode === "night" ? p.perNight : p.total),
			ariaLabel: `${p.hotel.name}, ${rupiah(mode === "night" ? p.perNight : p.total)} ${mode === "night" ? "per night" : "total"}`,
			group: p.hotel.region,
			groupLabel: p.hotel.regionName,
		})),
	);
	if (options.fit !== false) map.fit(false);
	writeUrl();
}

/* ---------- form wiring ---------- */
function syncForm(): void {
	for (const input of form.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) {
		const key = input.name as keyof Filters;
		const value = filters[key];
		input.checked = Array.isArray(value) ? value.includes(input.value) : value === true;
	}
	for (const input of form.querySelectorAll<HTMLInputElement>('input[name="score"]')) input.checked = Number(input.value) === filters.score;
	document.querySelector<HTMLSelectElement>("[data-sort]")!.value = filters.sort;
}

form.addEventListener("change", (event) => {
	const input = event.target as HTMLInputElement;
	if (input.type === "range") return;
	const key = input.name as keyof Filters;
	if (input.type === "radio") filters.score = Number(input.value);
	else if (["free", "pay", "bf"].includes(key)) (filters as unknown as Record<string, boolean>)[key] = input.checked;
	else {
		const values = new Set(filters[key] as string[]);
		if (input.checked) values.add(input.value);
		else values.delete(input.value);
		(filters as unknown as Record<string, string[]>)[key] = [...values];
	}
	render();
});

function onRange(final: boolean): void {
	let lo = Number(pminInput.value);
	let hi = Number(pmaxInput.value);
	if (lo > hi - 100000) {
		if (document.activeElement === pminInput) lo = hi - 100000;
		else hi = lo + 100000;
		pminInput.value = String(lo);
		pmaxInput.value = String(hi);
	}
	filters.pmin = lo <= bounds.min ? 0 : lo;
	filters.pmax = hi >= bounds.max ? Number.POSITIVE_INFINITY : hi;
	if (final) render({ fit: true });
	else {
		form.querySelector("[data-pmin-out]")!.textContent = rupiah(lo);
		form.querySelector("[data-pmax-out]")!.textContent = hi >= bounds.max ? `${rupiah(bounds.max)}+` : rupiah(hi);
	}
}
for (const input of [pminInput, pmaxInput]) {
	input.addEventListener("input", () => onRange(false));
	input.addEventListener("change", () => onRange(true));
}

document.addEventListener("click", (event) => {
	if ((event.target as HTMLElement).closest("[data-clear-filters]")) {
		filters = { ...readFilters(new URLSearchParams()), sort: filters.sort };
		syncForm();
		render();
	}
	const flex = (event.target as HTMLElement).closest<HTMLElement>("[data-flex]");
	if (flex) {
		const nights = nightsBetween(stay.checkIn, stay.checkOut);
		changeStay({ ...stay, checkIn: flex.dataset.flex!, checkOut: addDays(flex.dataset.flex!, nights) });
	}
	if ((event.target as HTMLElement).closest("[data-search-all]")) {
		event.preventDefault();
		changeStay({ ...stay, q: "", region: "", area: "" });
	}
});

document.querySelector<HTMLSelectElement>("[data-sort]")!.addEventListener("change", (event) => {
	filters.sort = (event.target as HTMLSelectElement).value;
	render({ fit: false });
});

function applyMode(): void {
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-price-mode] [data-mode]")) button.setAttribute("aria-checked", String(button.dataset.mode === mode));
}
document.querySelector("[data-price-mode]")!.addEventListener("click", (event) => {
	const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-mode]");
	if (!button) return;
	mode = button.dataset.mode === "total" ? "total" : "night";
	writeJSON(KEYS.priceMode, mode);
	applyMode();
	render({ fit: false });
});
document.querySelector("[data-price-mode]")!.addEventListener("keydown", (event) => {
	const key = (event as KeyboardEvent).key;
	if (key !== "ArrowLeft" && key !== "ArrowRight") return;
	mode = mode === "night" ? "total" : "night";
	writeJSON(KEYS.priceMode, mode);
	applyMode();
	document.querySelector<HTMLButtonElement>(`[data-price-mode] [data-mode="${mode}"]`)?.focus();
	render({ fit: false });
});

/** Changes dates or destination in place, with a short loading state on the prices. */
function changeStay(next: StayQuery): void {
	stay = next;
	writeJSON(KEYS.lastSearch, stayParams(stay).toString());
	window.dispatchEvent(new CustomEvent("inapura:stay", { detail: stay }));
	const cards = list.querySelectorAll(".hcard");
	cards.forEach((card) => card.classList.add("is-updating"));
	document.querySelector("[data-updating-status]")!.textContent = "Updating prices for your new dates";
	window.setTimeout(() => {
		render();
		cards.forEach((card) => card.classList.remove("is-updating"));
		document.querySelector("[data-updating-status]")!.textContent = "Prices updated";
	}, 260);
}

/* ---------- saved searches ---------- */
const saveButton = document.querySelector<HTMLButtonElement>("[data-save-search]")!;
function currentQuery(): string {
	return location.search.replace(/^\?/, "");
}
function updateSaveButton(): void {
	const saved = readJSON<SavedSearch[]>(KEYS.saved, []).some((entry) => entry.query === currentQuery());
	saveButton.classList.toggle("is-saved", saved);
	saveButton.setAttribute("aria-pressed", String(saved));
	saveButton.querySelector("span")!.textContent = saved ? "Saved" : "Save search";
}
saveButton.addEventListener("click", () => {
	const query = currentQuery();
	const saved = readJSON<SavedSearch[]>(KEYS.saved, []);
	if (saved.some((entry) => entry.query === query)) {
		writeJSON(
			KEYS.saved,
			saved.filter((entry) => entry.query !== query),
		);
		toast("Saved search removed", undefined, "info");
	} else {
		const where = stay.area && refs[stay.region] ? refs[stay.region]!.areas[stay.area]?.name : stay.region ? refs[stay.region]?.name : stay.q || "All destinations";
		const label = `${where}, ${stayLabel(stay)}, ${guestsLabel(stay)}`;
		writeJSON(KEYS.saved, [{ id: String(Date.now()), label, query, savedAt: new Date().toISOString() }, ...saved].slice(0, 6));
		toast("Search saved. Find it on the home page any time", { href: href("/"), label: "Home" });
	}
	updateSaveButton();
});

/* ---------- list and map interplay ---------- */
for (const [slug, li] of items) {
	li.addEventListener("pointerenter", () => map.highlight(slug));
	li.addEventListener("pointerleave", () => map.highlight(null));
	li.addEventListener("focusin", () => map.highlight(slug));
}

function setupCarousel(root: HTMLElement): void {
	const track = root.querySelector<HTMLElement>("[data-track]")!;
	const dots = [...root.querySelectorAll<HTMLElement>(".hc-dot")];
	const go = (direction: number) => {
		const width = track.clientWidth;
		const index = Math.round(track.scrollLeft / width);
		const next = (index + direction + dots.length) % dots.length;
		track.scrollTo({ left: next * width });
	};
	root.querySelector("[data-prev]")?.addEventListener("click", () => go(-1));
	root.querySelector("[data-next]")?.addEventListener("click", () => go(1));
	track.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
			event.preventDefault();
			go(event.key === "ArrowRight" ? 1 : -1);
		}
	});
	track.addEventListener(
		"scroll",
		() => {
			const index = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
			dots.forEach((dot, i) => dot.classList.toggle("is-on", i === index));
		},
		{ passive: true },
	);
}
document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(setupCarousel);

/* mobile map toggle */
const mapLabel = document.querySelector<HTMLElement>("[data-map-label]")!;
function setMapView(on: boolean): void {
	document.body.classList.toggle("show-map", on);
	mapLabel.textContent = on ? "List" : "Map";
	const toggle = document.querySelector<HTMLElement>("[data-toggle-map]")!;
	toggle.innerHTML = `${icon(on ? "list" : "map", 18)} <span data-map-label>${on ? "List" : "Map"}</span>`;
	window.scrollTo({ top: 0 });
	if (on) requestAnimationFrame(() => map.fit(false));
}
document.addEventListener("click", (event) => {
	if ((event.target as HTMLElement).closest("[data-toggle-map]")) setMapView(!document.body.classList.contains("show-map"));
	if ((event.target as HTMLElement).closest("[data-show-list]")) setMapView(false);
});
window.matchMedia("(min-width: 1000px)").addEventListener("change", (event) => {
	if (event.matches) setMapView(false);
});
filtersDialog.addEventListener("close", () => map.fit(false));

/* ---------- start ---------- */
applyMode();
syncForm();
render();
