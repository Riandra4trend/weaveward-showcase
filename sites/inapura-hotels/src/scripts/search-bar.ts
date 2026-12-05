/**
 * The search box: destination autocomplete, a two-month range calendar and a
 * guests and rooms popover. Keeps hidden inputs in sync so the form submits a
 * plain GET to /search/ (or goes straight to a hotel when one is picked).
 */
import { href } from "@showcase/seo";
import { icon, type IconName } from "../lib/icons";
import { addDays, formatDay, formatLong, MAX_NIGHTS, nightsBetween, parseISO, todayISO, toISO } from "../lib/pricing";
import { guestsLabel, readStay, stayParams, type StayQuery } from "../lib/search-state";
import { KEYS, readJSON, writeJSON } from "../lib/store";
import { escapeHtml } from "./ui";

interface Suggestion {
	label: string;
	sub: string;
	kind: "region" | "area" | "hotel";
	region: string;
	area?: string;
	hotel?: string;
	count: number;
}

const KIND_ICON: Record<Suggestion["kind"], IconName> = { region: "map", area: "pin", hotel: "hotel" };
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const phone = window.matchMedia("(max-width: 640px)");

let scrim: HTMLDivElement | undefined;
function setScrim(on: boolean, onClick?: () => void): void {
	if (!scrim) {
		scrim = document.createElement("div");
		scrim.className = "sb-scrim";
		scrim.style.cssText = "position:fixed;inset:0;z-index:85;background:rgb(5 37 53 / .5);animation:fade-in 240ms";
		document.body.append(scrim);
	}
	scrim.hidden = !(on && phone.matches);
	scrim.onclick = onClick ?? null;
}

function normalise(text: string): string {
	return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

/** Restores the visitor's last stay: from the URL on results pages, otherwise from storage. */
export function currentStay(): StayQuery {
	const url = new URLSearchParams(location.search);
	if (url.has("in") || url.has("q") || url.has("region")) return readStay(url);
	return readStay(new URLSearchParams(readJSON<string>(KEYS.lastSearch, "")));
}

function setupSearchBar(form: HTMLFormElement): void {
	const $ = <T extends Element>(selector: string) => form.querySelector<T>(selector)!;
	// A hotel page's stay bar has no destination box; detached stand-ins keep the shared code simple.
	const input = form.querySelector<HTMLInputElement>("[data-sb-q]") ?? document.createElement("input");
	const list = form.querySelector<HTMLElement>("[data-sb-list]") ?? document.createElement("div");
	const clear = form.querySelector<HTMLButtonElement>("[data-sb-clear]") ?? document.createElement("button");
	const stayHotel = form.dataset.hotel ?? "";
	const hidden = {
		region: $<HTMLInputElement>("[data-sb-region]"),
		area: $<HTMLInputElement>("[data-sb-area]"),
		in: $<HTMLInputElement>("[data-sb-in]"),
		out: $<HTMLInputElement>("[data-sb-out]"),
		adults: $<HTMLInputElement>("[data-sb-adults]"),
		children: $<HTMLInputElement>("[data-sb-children]"),
		rooms: $<HTMLInputElement>("[data-sb-rooms]"),
	};
	const datesBtn = $<HTMLButtonElement>("[data-sb-dates]");
	const cal = $<HTMLElement>("[data-sb-cal]");
	const guestsBtn = $<HTMLButtonElement>("[data-sb-guests]");
	const guestPop = $<HTMLElement>("[data-sb-guest-pop]");
	const summary = form.querySelector<HTMLButtonElement>("[data-sb-summary]");
	const suggestions = JSON.parse(form.querySelector("[data-sb-suggestions]")?.textContent ?? "[]") as Suggestion[];
	let chosenHotel = "";

	/* ----- state ----- */
	const initial = form.dataset.initial ? (JSON.parse(form.dataset.initial) as { q: string; region: string; area?: string }) : undefined;
	const stay = currentStay();
	if (initial) Object.assign(stay, { q: initial.q, region: initial.region, area: initial.area ?? "" });
	let checkIn = stay.checkIn;
	let checkOut: string | "" = stay.checkOut;
	const counts = { adults: stay.adults, children: stay.children, rooms: stay.rooms };
	input.value = stay.q;
	hidden.region.value = stay.region;
	hidden.area.value = stay.area;

	function syncHidden(): void {
		hidden.in.value = checkIn;
		hidden.out.value = checkOut || addDays(checkIn, 1);
		hidden.adults.value = String(counts.adults);
		hidden.children.value = String(counts.children);
		hidden.rooms.value = String(counts.rooms);
		const out = checkOut || addDays(checkIn, 1);
		const nights = nightsBetween(checkIn, out);
		form.querySelector("[data-dates-text]")!.textContent = `${formatDay(checkIn)} to ${formatDay(out)}`;
		form.querySelector("[data-nights-text]")!.textContent = `${nights} night${nights === 1 ? "" : "s"}`;
		form.querySelector("[data-guests-text]")!.textContent = guestsLabel(counts);
		clear.hidden = !input.value;
		if (summary) {
			summary.querySelector("[data-summary-where]")!.textContent = input.value || "All destinations";
			summary.querySelector("[data-summary-when]")!.textContent = `${formatDay(checkIn)} to ${formatDay(out)}, ${guestsLabel(counts)}`;
		}
	}

	/* ----- popover management ----- */
	type Pop = { el: HTMLElement; trigger: HTMLElement };
	const pops: Pop[] = [
		{ el: list, trigger: input },
		{ el: cal, trigger: datesBtn },
		{ el: guestPop, trigger: guestsBtn },
	];
	function closeAll(except?: HTMLElement, restoreFocus = false): void {
		for (const pop of pops) {
			if (pop.el === except || pop.el.hidden) continue;
			pop.el.hidden = true;
			pop.trigger.setAttribute("aria-expanded", "false");
			if (pop.el === cal && !checkOut) {
				checkOut = addDays(checkIn, 1);
				syncHidden();
			}
			if (restoreFocus) pop.trigger.focus();
		}
		if (!except) setScrim(false);
	}
	function open(pop: Pop): void {
		closeAll(pop.el);
		pop.el.hidden = false;
		pop.trigger.setAttribute("aria-expanded", "true");
		if (pop.el !== list) setScrim(true, () => closeAll(undefined, true));
	}

	document.addEventListener("click", (event) => {
		// composedPath survives the calendar re-rendering the clicked day out of the DOM.
		if (!event.composedPath().includes(form)) closeAll();
	});
	form.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			const openPop = pops.find((pop) => !pop.el.hidden);
			if (openPop) {
				event.preventDefault();
				closeAll(undefined, true);
			}
		}
	});

	summary?.addEventListener("click", () => {
		const expanded = !form.classList.contains("is-expanded");
		form.classList.toggle("is-expanded", expanded);
		summary.setAttribute("aria-expanded", String(expanded));
		if (expanded) input.focus();
	});

	/* ----- destination autocomplete ----- */
	let active = -1;
	let options: Suggestion[] = [];

	function renderList(): void {
		const query = normalise(input.value);
		const groups: { title: string; items: Suggestion[] }[] = [];
		if (!query) {
			groups.push({ title: "Popular destinations", items: suggestions.filter((s) => s.kind === "region") });
			const recent = readJSON<string[]>(KEYS.recent, [])
				.map((slug) => suggestions.find((s) => s.hotel === slug))
				.filter((s): s is Suggestion => !!s)
				.slice(0, 3);
			if (recent.length) groups.unshift({ title: "Recently viewed", items: recent });
		} else {
			const matches = suggestions
				.map((s) => {
					const label = normalise(s.label);
					const score = label.startsWith(query) ? 0 : label.includes(query) ? 1 : normalise(s.sub).includes(query) ? 2 : 9;
					return { s, score };
				})
				.filter((entry) => entry.score < 9)
				.sort((a, b) => a.score - b.score || ["region", "area", "hotel"].indexOf(a.s.kind) - ["region", "area", "hotel"].indexOf(b.s.kind))
				.slice(0, 8)
				.map((entry) => entry.s);
			const places = matches.filter((s) => s.kind !== "hotel");
			const hotels = matches.filter((s) => s.kind === "hotel");
			if (places.length) groups.push({ title: "Places", items: places });
			if (hotels.length) groups.push({ title: "Hotels", items: hotels });
		}
		options = groups.flatMap((group) => group.items);
		active = -1;
		const id = form.dataset.sbId;
		let index = -1;
		const mark = (label: string) => {
			if (!query) return escapeHtml(label);
			const at = normalise(label).indexOf(query);
			if (at < 0) return escapeHtml(label);
			return `${escapeHtml(label.slice(0, at))}<mark>${escapeHtml(label.slice(at, at + query.length))}</mark>${escapeHtml(label.slice(at + query.length))}`;
		};
		list.innerHTML = options.length
			? groups
					.map(
						(group) =>
							`<p class="sg-group" role="presentation">${group.title}</p>${group.items
								.map((s) => {
									index += 1;
									const count = s.kind === "hotel" ? "Hotel" : `${s.count} stay${s.count === 1 ? "" : "s"}`;
									return `<div class="sg-opt" role="option" id="${id}-opt-${index}" data-index="${index}" aria-selected="false"><span class="sg-ico">${icon(KIND_ICON[s.kind], 20)}</span><span class="sg-text"><strong>${mark(s.label)}</strong><span>${escapeHtml(s.sub)}</span></span><span class="sg-count">${count}</span></div>`;
								})
								.join("")}`,
					)
					.join("")
			: `<p class="sg-empty">No destination matches "${escapeHtml(input.value)}". Try Bali, Ubud, Jakarta or a hotel name, or search anyway to look through every hotel name and area.</p>`;
		input.removeAttribute("aria-activedescendant");
	}

	function highlight(next: number): void {
		const items = list.querySelectorAll<HTMLElement>(".sg-opt");
		if (!items.length) return;
		active = (next + items.length) % items.length;
		items.forEach((item, index) => item.setAttribute("aria-selected", String(index === active)));
		const current = items[active]!;
		input.setAttribute("aria-activedescendant", current.id);
		current.scrollIntoView({ block: "nearest" });
	}

	function choose(s: Suggestion): void {
		input.value = s.label;
		hidden.region.value = s.region;
		hidden.area.value = s.kind === "area" || s.kind === "hotel" ? (s.area ?? "") : "";
		chosenHotel = s.kind === "hotel" ? (s.hotel ?? "") : "";
		closeAll();
		input.setAttribute("aria-expanded", "false");
		syncHidden();
		if (!chosenHotel) {
			open({ el: cal, trigger: datesBtn });
			renderCalendar();
		}
	}

	input.addEventListener("focus", () => {
		renderList();
		open(pops[0]!);
	});
	input.addEventListener("input", () => {
		hidden.region.value = "";
		hidden.area.value = "";
		chosenHotel = "";
		renderList();
		open(pops[0]!);
		syncHidden();
	});
	input.addEventListener("keydown", (event) => {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			if (list.hidden) {
				renderList();
				open(pops[0]!);
			}
			highlight(active + (event.key === "ArrowDown" ? 1 : -1));
		} else if (event.key === "Enter" && !list.hidden && active >= 0) {
			event.preventDefault();
			choose(options[active]!);
		} else if (event.key === "Tab") {
			closeAll(cal);
		}
	});
	list.addEventListener("mousedown", (event) => event.preventDefault());
	list.addEventListener("click", (event) => {
		const opt = (event.target as HTMLElement).closest<HTMLElement>(".sg-opt");
		if (opt) choose(options[Number(opt.dataset.index)]!);
	});
	clear.addEventListener("click", () => {
		input.value = "";
		hidden.region.value = "";
		hidden.area.value = "";
		chosenHotel = "";
		syncHidden();
		input.focus();
	});

	/* ----- calendar ----- */
	const today = todayISO();
	const firstMonth = today.slice(0, 7);
	let viewMonth = checkIn.slice(0, 7);
	const lastMonth = toISO(new Date(Date.UTC(Number(today.slice(0, 4)) + 1, Number(today.slice(5, 7)) - 1, 1, 12))).slice(0, 7);
	const monthsEl = $<HTMLElement>("[data-cal-months]");
	const prevBtn = $<HTMLButtonElement>("[data-cal-prev]");
	const nextBtn = $<HTMLButtonElement>("[data-cal-next]");
	const status = $<HTMLElement>("[data-cal-status]");
	const calSummary = $<HTMLElement>("[data-cal-summary]");

	function shiftMonth(month: string, delta: number): string {
		const date = parseISO(`${month}-01`);
		date.setUTCMonth(date.getUTCMonth() + delta);
		return toISO(date).slice(0, 7);
	}

	function monthHtml(month: string): string {
		const first = parseISO(`${month}-01`);
		const offset = (first.getUTCDay() + 6) % 7;
		const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
		const cells: string[] = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => `<span class="cal-dow" aria-hidden="true">${d}</span>`);
		for (let i = 0; i < offset; i += 1) cells.push("<span></span>");
		const maxOut = addDays(checkIn, MAX_NIGHTS);
		for (let day = 1; day <= days; day += 1) {
			const iso = `${month}-${String(day).padStart(2, "0")}`;
			const choosingOut = !checkOut;
			const disabled = iso < today || (choosingOut && (iso <= checkIn || iso > maxOut)) ? " disabled" : "";
			const classes = ["cal-day"];
			if (iso === checkIn) classes.push("is-start", checkOut ? "has-end" : "");
			if (checkOut && iso === checkOut) classes.push("is-end");
			if (checkOut && iso > checkIn && iso < checkOut) classes.push("in-range");
			if (iso === today) classes.push("is-today");
			const pressed = iso === checkIn || iso === checkOut;
			cells.push(
				`<button type="button" class="${classes.join(" ").trim()}" data-day="${iso}" aria-label="${formatLong(iso)}" aria-pressed="${pressed}" tabindex="${iso === (checkOut || checkIn) ? 0 : -1}"${disabled}>${day}</button>`,
			);
		}
		return `<div class="cal-month"><h3>${MONTH.format(first)}</h3><div class="cal-grid">${cells.join("")}</div></div>`;
	}

	function renderCalendar(focusDay?: string): void {
		monthsEl.innerHTML = monthHtml(viewMonth) + monthHtml(shiftMonth(viewMonth, 1));
		prevBtn.disabled = viewMonth <= firstMonth;
		nextBtn.disabled = viewMonth >= lastMonth;
		status.textContent = checkOut ? "Your stay" : "Now pick your check-out date";
		const nights = checkOut ? nightsBetween(checkIn, checkOut) : 0;
		calSummary.textContent = checkOut ? `${formatDay(checkIn)} to ${formatDay(checkOut)}, ${nights} night${nights === 1 ? "" : "s"}` : `Check-in ${formatDay(checkIn)}. Choose check-out`;
		if (focusDay) monthsEl.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
	}

	datesBtn.addEventListener("click", () => {
		if (!cal.hidden) {
			closeAll();
			return;
		}
		viewMonth = checkIn.slice(0, 7);
		open(pops[1]!);
		renderCalendar();
	});
	prevBtn.addEventListener("click", () => {
		viewMonth = shiftMonth(viewMonth, -1);
		renderCalendar();
	});
	nextBtn.addEventListener("click", () => {
		viewMonth = shiftMonth(viewMonth, 1);
		renderCalendar();
	});
	monthsEl.addEventListener("click", (event) => {
		const day = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-day]");
		if (!day || day.disabled) return;
		const iso = day.dataset.day!;
		if (!checkOut) {
			checkOut = iso;
		} else {
			checkIn = iso;
			checkOut = "";
		}
		renderCalendar(iso);
		syncHidden();
		if (checkOut && !phone.matches) window.setTimeout(() => closeAll(undefined, true), 220);
	});
	monthsEl.addEventListener("keydown", (event) => {
		const day = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-day]");
		if (!day) return;
		const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
		const step = moves[event.key];
		if (step === undefined) return;
		event.preventDefault();
		const target = addDays(day.dataset.day!, step);
		if (target < today) return;
		if (target.slice(0, 7) < viewMonth) viewMonth = shiftMonth(viewMonth, -1);
		if (target.slice(0, 7) > shiftMonth(viewMonth, 1)) viewMonth = shiftMonth(viewMonth, 1);
		renderCalendar(target);
	});
	$<HTMLButtonElement>("[data-cal-reset]").addEventListener("click", () => {
		checkIn = stay.checkIn;
		checkOut = stay.checkOut;
		viewMonth = checkIn.slice(0, 7);
		renderCalendar();
		syncHidden();
	});
	$<HTMLButtonElement>("[data-cal-done]").addEventListener("click", () => closeAll(undefined, true));
	$<HTMLButtonElement>("[data-cal-close]").addEventListener("click", () => closeAll(undefined, true));

	/* ----- guests ----- */
	function renderCounters(): void {
		for (const counter of form.querySelectorAll<HTMLElement>("[data-counter]")) {
			const key = counter.dataset.counter as keyof typeof counts;
			const min = key === "adults" ? Math.max(1, counts.rooms) : Number(counter.dataset.min);
			const max = key === "rooms" ? Math.min(8, counts.adults) : Number(counter.dataset.max);
			counter.querySelector("[data-counter-value]")!.textContent = String(counts[key]);
			counter.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = counts[key] <= min;
			counter.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = counts[key] >= max;
		}
	}
	guestsBtn.addEventListener("click", () => {
		if (!guestPop.hidden) {
			closeAll();
			return;
		}
		open(pops[2]!);
		renderCounters();
	});
	guestPop.addEventListener("click", (event) => {
		const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-step]");
		if (!button || button.disabled) return;
		const key = button.closest<HTMLElement>("[data-counter]")!.dataset.counter as keyof typeof counts;
		counts[key] += Number(button.dataset.step);
		renderCounters();
		syncHidden();
	});
	$<HTMLButtonElement>("[data-guests-done]").addEventListener("click", () => closeAll(undefined, true));

	/* ----- submit ----- */
	form.addEventListener("submit", (event) => {
		if (!checkOut) checkOut = addDays(checkIn, 1);
		syncHidden();
		if (input.value && !hidden.region.value) {
			const exact = suggestions.find((s) => normalise(s.label) === normalise(input.value));
			if (exact) {
				hidden.region.value = exact.region;
				hidden.area.value = exact.kind === "region" ? "" : (exact.area ?? "");
				if (exact.kind === "hotel") chosenHotel = exact.hotel ?? "";
			}
		}
		const next: StayQuery = {
			q: input.value.trim(),
			region: hidden.region.value,
			area: hidden.area.value,
			checkIn,
			checkOut,
			adults: counts.adults,
			children: counts.children,
			rooms: counts.rooms,
		};
		writeJSON(KEYS.lastSearch, stayParams(next).toString());
		event.preventDefault();
		if (stayHotel) chosenHotel = stayHotel;
		if (chosenHotel) {
			const params = stayParams({ ...next, q: "", region: "", area: "" });
			location.href = `${href(`/hotels/${chosenHotel}/`)}?${params}`;
			return;
		}
		location.href = `${href("/search/")}?${stayParams(next)}`;
	});

	/* The results page changes dates in place (nearby dates strip); keep the box in step. */
	window.addEventListener("inapura:stay", (event) => {
		const next = (event as CustomEvent<StayQuery>).detail;
		checkIn = next.checkIn;
		checkOut = next.checkOut;
		input.value = next.q;
		hidden.region.value = next.region;
		hidden.area.value = next.area;
		syncHidden();
	});

	syncHidden();
	form.classList.add("is-ready");
}

for (const form of document.querySelectorAll<HTMLFormElement>("form[data-search-bar]")) setupSearchBar(form);
