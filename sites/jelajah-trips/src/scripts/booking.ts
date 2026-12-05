import { formatRupiah, href } from "@showcase/seo";
import {
	addDays,
	type DayState,
	dayState,
	formatDate,
	isoDate,
	MONTHS_LONG,
	nextOpenDate,
	type Party,
	parseIso,
	priceBooking,
	shortIdr,
	todayIso,
} from "../lib/availability";
import { readTrips } from "../lib/client-trip";
import { type Draft, KEYS, type Plan, readJson, savedSlugs, toast, toggleSaved, writeJson } from "../lib/store";

const trip = readTrips()[0];
const root = document.querySelector<HTMLElement>("[data-booking]");

if (trip && root) {
	const today = todayIso();
	const params = new URLSearchParams(location.search);
	const requested = params.get("date");
	const first = requested && requested > today ? dayState(trip, requested) : null;
	const initial = first && (first.status === "open" || first.status === "few") ? first : nextOpenDate(trip, today);

	const state = {
		month: initial ? initial.date.slice(0, 7) : today.slice(0, 7),
		date: initial?.date ?? null,
		slot: null as string | null,
		party: { adult: Math.max(1, Number(params.get("travellers") ?? 2)), child: 0, infant: 0 } as Party,
		addOns: new Set<string>(),
		pickup: "" as string,
	};
	if (trip.minAge >= 12 && state.party.adult < 1) state.party.adult = 1;

	const grid = root.querySelector<HTMLElement>("[data-cal-grid]")!;
	const title = root.querySelector<HTMLElement>("[data-cal-title]")!;
	const prev = root.querySelector<HTMLButtonElement>("[data-cal-prev]")!;
	const next = root.querySelector<HTMLButtonElement>("[data-cal-next]")!;
	const slotsBox = root.querySelector<HTMLElement>("[data-slots]")!;
	const pickedDate = root.querySelector<HTMLElement>("[data-picked-date]")!;
	const pickupSelect = document.querySelector<HTMLSelectElement>("[data-pickup-select]");
	const partyHint = root.querySelector<HTMLElement>("[data-party-hint]")!;
	const error = document.querySelector<HTMLElement>("[data-book-error]")!;

	const currentDay = (): DayState | null => (state.date ? dayState(trip, state.date, today) : null);
	const seatsNeeded = () => state.party.adult + state.party.child;

	function chooseBestSlot(): void {
		const day = currentDay();
		const fits = day?.slots.find((slot) => slot.seatsLeft >= seatsNeeded()) ?? day?.slots.find((slot) => slot.seatsLeft > 0);
		state.slot = fits?.time ?? null;
	}
	chooseBestSlot();

	/* ---------- calendar ---------- */

	function renderCalendar(focusDate?: string): void {
		const [year, month] = state.month.split("-").map(Number) as [number, number];
		title.textContent = `${MONTHS_LONG[month - 1]} ${year}`;
		const firstDay = new Date(year, month - 1, 1);
		const lead = (firstDay.getDay() + 6) % 7;
		const daysInMonth = new Date(year, month, 0).getDate();
		const minMonth = today.slice(0, 7);
		const maxMonth = addDays(today, 180).slice(0, 7);
		prev.disabled = state.month <= minMonth;
		next.disabled = state.month >= maxMonth;

		const cells: string[] = [];
		for (let index = 0; index < lead; index += 1) cells.push('<span class="pad" aria-hidden="true"></span>');
		let tabbable = state.date && state.date.startsWith(state.month) ? state.date : null;
		for (let day = 1; day <= daysInMonth; day += 1) {
			const date = isoDate(new Date(year, month - 1, day));
			const info = dayState(trip, date, today);
			const bookable = info.status === "open" || info.status === "few";
			if (!tabbable && bookable) tabbable = date;
			const label =
				info.status === "past"
					? `${formatDate(date)}, not bookable`
					: info.status === "closed"
						? `${formatDate(date)}, not running`
						: info.status === "soldout"
							? `${formatDate(date)}, sold out`
							: `${formatDate(date)}, ${formatRupiah(info.adult)} per adult, ${info.seatsLeft} seats left${info.priceNote ? `, ${info.priceNote.toLowerCase()} price` : ""}`;
			const classes = ["d", info.status === "few" ? "few" : "", info.factor > 1 && bookable ? "peak" : "", info.status === "soldout" || info.status === "closed" ? "out" : ""]
				.filter(Boolean)
				.join(" ");
			cells.push(
				`<button type="button" class="${classes}" data-date="${date}" aria-label="${label}" aria-pressed="${state.date === date}" ${bookable ? "" : "disabled"} tabindex="-1">${day}${bookable ? `<small>${shortIdr(info.adult)}</small>` : ""}</button>`,
			);
		}
		grid.innerHTML = cells.join("");
		const target = grid.querySelector<HTMLButtonElement>(`[data-date="${focusDate ?? tabbable ?? ""}"]`);
		if (target) {
			target.tabIndex = 0;
			if (focusDate) target.focus();
		}
	}

	function shiftMonth(delta: number): void {
		const [year, month] = state.month.split("-").map(Number) as [number, number];
		state.month = isoDate(new Date(year, month - 1 + delta, 1)).slice(0, 7);
		renderCalendar();
	}
	prev.addEventListener("click", () => shiftMonth(-1));
	next.addEventListener("click", () => shiftMonth(1));

	grid.addEventListener("click", (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>("button[data-date]");
		if (!button || button.disabled) return;
		state.date = button.dataset.date ?? null;
		chooseBestSlot();
		error.textContent = "";
		renderCalendar(state.date ?? undefined);
		update();
	});

	grid.addEventListener("keydown", (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>("button[data-date]");
		if (!button) return;
		const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
		const step = steps[event.key];
		if (step === undefined) return;
		event.preventDefault();
		let target = addDays(button.dataset.date ?? today, step);
		for (let guard = 0; guard < 60; guard += 1) {
			const info = dayState(trip, target, today);
			if (info.status === "open" || info.status === "few") break;
			if (info.status === "past" && target > today) return;
			if (target <= today) return;
			target = addDays(target, step > 0 ? 1 : -1);
		}
		if (!target.startsWith(state.month)) state.month = target.slice(0, 7);
		renderCalendar(target);
	});

	/* ---------- slots, party, add-ons, pickup ---------- */

	function renderSlots(): void {
		const day = currentDay();
		pickedDate.textContent = day ? `on ${formatDate(day.date, false)}` : "";
		if (!day) {
			slotsBox.innerHTML = '<p class="muted">Pick a date to see start times.</p>';
			return;
		}
		slotsBox.innerHTML = day.slots
			.map((slot) => {
				const seats = slot.seatsLeft === 0 ? "Sold out" : `${slot.seatsLeft} of ${slot.capacity} seats left`;
				return `<button type="button" class="slot" data-slot="${slot.time}" aria-pressed="${state.slot === slot.time}" ${slot.seatsLeft === 0 ? "disabled" : ""}><strong>${slot.time} ${trip.tz}</strong><span class="seats ${slot.status === "few" ? "few" : ""}">${seats}</span></button>`;
			})
			.join("");
	}

	slotsBox.addEventListener("click", (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>("button[data-slot]");
		if (!button || button.disabled) return;
		state.slot = button.dataset.slot ?? null;
		update();
	});

	root.querySelector("[data-party]")?.addEventListener("click", (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>("button[data-step]");
		if (!button || button.disabled) return;
		const type = button.closest<HTMLElement>("[data-type]")?.dataset.type as keyof Party;
		state.party[type] += Number(button.dataset.step);
		if (state.party.infant > state.party.adult) state.party.infant = state.party.adult;
		const day = currentDay();
		const slot = day?.slots.find((item) => item.time === state.slot);
		if (slot && slot.seatsLeft < seatsNeeded()) chooseBestSlot();
		update();
	});

	for (const box of root.querySelectorAll<HTMLInputElement>("[data-addon]")) {
		box.addEventListener("change", () => {
			if (box.checked) state.addOns.add(box.value);
			else state.addOns.delete(box.value);
			update();
		});
	}

	pickupSelect?.addEventListener("change", () => {
		state.pickup = pickupSelect.value;
		error.textContent = "";
		highlightArea(state.pickup);
		update();
	});

	/* ---------- pickup checker ---------- */

	const checkerForm = document.querySelector<HTMLFormElement>("[data-checker-form]");
	const checkerResult = document.querySelector<HTMLElement>("[data-checker-result]");

	function highlightArea(area: string): void {
		for (const row of document.querySelectorAll<HTMLTableRowElement>("tr[data-area]")) row.classList.toggle("is-match", row.dataset.area === area);
	}

	const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
	const ICON_NO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';

	checkerForm?.addEventListener("submit", (event) => {
		event.preventDefault();
		const input = checkerForm.querySelector("input")!;
		const query = input.value.trim().toLowerCase();
		if (!checkerResult) return;
		if (!query) {
			checkerResult.innerHTML = `<div class="res res-no">${ICON_NO}<div>Type the name of your hotel or the area you are staying in.</div></div>`;
			input.focus();
			return;
		}
		const words = query.split(/[\s,]+/).filter((word) => word.length > 2);
		const area =
			trip.pickup.find((item) => item.area.toLowerCase() === query || item.hotels.some((hotel) => hotel.toLowerCase() === query)) ??
			trip.pickup.find((item) => [item.area, ...item.hotels].some((name) => words.some((word) => name.toLowerCase().includes(word))));
		const box = document.createElement("div");
		if (area) {
			const matchedHotel = area.hotels.find((hotel) => hotel.toLowerCase() === query);
			box.className = `res ${area.fee ? "res-fee" : "res-ok"}`;
			box.innerHTML = `${ICON_OK}<div><p></p><button type="button">Use this pickup</button></div>`;
			box.querySelector("p")!.textContent = area.fee
				? `${matchedHotel ? `${matchedHotel} is in ${area.area}. ` : `${area.area}: `}pickup at ${area.time} ${trip.tz} for ${formatRupiah(area.fee)} per booking, added to your total.`
				: `${matchedHotel ? `${matchedHotel} is in ${area.area}. ` : `${area.area}: `}pickup is included, at about ${area.time} ${trip.tz}.`;
			box.querySelector("button")!.addEventListener("click", () => {
				state.pickup = area.area;
				if (pickupSelect) pickupSelect.value = area.area;
				highlightArea(area.area);
				update();
				toast(`Pickup set to ${area.area}`);
			});
			highlightArea(area.area);
		} else {
			box.className = "res res-no";
			box.innerHTML = `${ICON_NO}<div><p></p></div>`;
			box.querySelector("p")!.textContent = `We don't pick up from "${input.value.trim()}" on this trip. Choose the nearest listed area, or meet the group at ${trip.meetingPoint.name}.`;
			highlightArea("");
		}
		checkerResult.replaceChildren(box);
	});

	/* ---------- summary ---------- */

	const sum = (name: string) => document.querySelector<HTMLElement>(`[data-sum-${name}]`);
	const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

	function partyText(): string {
		const parts = [plural(state.party.adult, "adult")];
		if (state.party.child) parts.push(plural(state.party.child, "child").replace("childs", "children"));
		if (state.party.infant) parts.push(plural(state.party.infant, "infant"));
		return parts.join(", ");
	}

	function update(): void {
		const day = currentDay();
		const slot = day?.slots.find((item) => item.time === state.slot) ?? null;
		const seatsLeft = slot?.seatsLeft ?? Math.max(0, ...(day?.slots.map((item) => item.seatsLeft) ?? [trip.capacity]));
		const cap = Math.min(seatsLeft || trip.capacity, trip.capacity);

		for (const type of ["adult", "child", "infant"] as const) {
			const row = root!.querySelector<HTMLElement>(`[data-type="${type}"]`);
			if (!row) continue;
			row.querySelector("output")!.textContent = String(state.party[type]);
			const minus = row.querySelector<HTMLButtonElement>('[data-step="-1"]')!;
			const plus = row.querySelector<HTMLButtonElement>('[data-step="1"]')!;
			minus.disabled = type === "adult" ? state.party.adult <= 1 : state.party[type] <= 0;
			plus.disabled = type === "infant" ? state.party.infant >= state.party.adult : seatsNeeded() >= cap;
			const unit = root!.querySelector<HTMLElement>(`[data-unit="${type}"]`);
			const price = day ? day[type] : trip.price[type];
			if (unit) unit.textContent = price === null ? "" : price === 0 ? "free" : formatRupiah(price);
		}
		partyHint.textContent = slot
			? seatsNeeded() >= slot.seatsLeft
				? `That's every seat left on this departure (${slot.seatsLeft}). Infants travel on a lap and don't need a seat.`
				: "Infants travel on a lap and don't need a seat."
			: "";

		renderSlots();

		const pickupArea = trip.pickup.find((area) => area.area === state.pickup) ?? null;
		const addOns = trip.addOns.filter((addOn) => state.addOns.has(addOn.id));
		const price = day ? priceBooking(day, state.party, addOns, pickupArea?.fee ?? 0) : null;

		sum("date")!.textContent = day ? formatDate(day.date) : "Choose a date";
		sum("slot")!.textContent = slot ? `${slot.time} ${trip.tz}` : "Choose a time";
		sum("party")!.textContent = partyText();
		const pickupSum = sum("pickup");
		if (pickupSum) pickupSum.textContent = state.pickup === "self" ? "Meeting point" : pickupArea ? `${pickupArea.area}, ${pickupArea.time}` : "Choose an area";
		sum("lines")!.innerHTML = price
			? price.lines.map((line) => `<li><span>${line.label}</span><span>${formatRupiah(line.amount)}</span></li>`).join("")
			: "";
		sum("total")!.textContent = price ? formatRupiah(price.total) : "Choose a date";

		/* cancellation dates for the chosen departure */
		if (day && slot) {
			const start = new Date(`${day.date}T${slot.time}:00`);
			const stamp = (hours: number) => {
				const at = new Date(start.getTime() - hours * 3600_000);
				return `${formatDate(isoDate(at), false)}, ${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
			};
			const full = document.querySelector<HTMLElement>("[data-cancel-full]");
			const half = document.querySelector<HTMLElement>("[data-cancel-half]");
			const none = document.querySelector<HTMLElement>("[data-cancel-none]");
			const begin = document.querySelector<HTMLElement>("[data-cancel-start]");
			if (full && trip.freeCancelHours) full.textContent = `Until ${stamp(trip.freeCancelHours)}`;
			if (half && trip.halfRefundHours) half.textContent = `Until ${stamp(trip.halfRefundHours)}`;
			if (none && trip.freeCancelHours) none.textContent = `From ${stamp(trip.halfRefundHours ?? trip.freeCancelHours)}`;
			if (begin) begin.textContent = `${formatDate(day.date, false)}, ${slot.time} ${trip.tz}`;
			const note = sum("cancel");
			if (note && trip.freeCancelHours) note.textContent = `Free cancellation until ${stamp(trip.freeCancelHours)}`;
		}

		const barTotal = document.querySelector<HTMLElement>("[data-bar-total]");
		const barSub = document.querySelector<HTMLElement>("[data-bar-sub]");
		const barBook = document.querySelector<HTMLButtonElement>("[data-bar-book]");
		if (barTotal && barSub && barBook) {
			barTotal.textContent = price ? formatRupiah(price.total) : formatRupiah(trip.price.adult);
			barSub.textContent = day && slot ? `${formatDate(day.date, false)}, ${slot.time} · ${partyText()}` : "per adult, fees included";
			barBook.textContent = day && slot && (state.pickup || !trip.pickup.length) ? "Book now" : "Check dates";
		}
	}

	/* ---------- book ---------- */

	function book(fromBar = false): void {
		const day = currentDay();
		const slot = day?.slots.find((item) => item.time === state.slot);
		const problem = !day
			? "Choose a date in the calendar first."
			: !slot
				? "Choose a start time."
				: slot.seatsLeft < seatsNeeded()
					? `Only ${slot.seatsLeft} seats are left at ${slot.time}. Choose fewer travellers or another time.`
					: trip.pickup.length && !state.pickup
						? "Choose your pickup area, or the meeting point."
						: "";
		if (problem) {
			error.textContent = problem;
			if (fromBar || window.matchMedia("(max-width: 1023px)").matches) {
				const target = !day || !slot ? root : pickupSelect;
				target?.scrollIntoView({ behavior: "smooth", block: "center" });
				if (target === pickupSelect) pickupSelect?.focus({ preventScroll: true });
				toast(problem);
			}
			return;
		}
		const draft: Draft = {
			slug: trip.slug,
			date: day!.date,
			slot: slot!.time,
			party: { ...state.party },
			addOns: [...state.addOns],
			pickupArea: state.pickup && state.pickup !== "self" ? state.pickup : null,
		};
		writeJson(KEYS.draft, draft);
		location.href = href("/checkout/");
	}

	document.querySelector("[data-book]")?.addEventListener("click", () => book());
	document.querySelector("[data-bar-book]")?.addEventListener("click", () => book(true));

	/* ---------- planner ---------- */

	document.querySelector<HTMLAnchorElement>("[data-add-plan]")?.addEventListener("click", () => {
		if (!savedSlugs().includes(trip.slug)) toggleSaved(trip.slug);
		const plan = readJson<Plan | null>(KEYS.plan, null);
		if (plan && state.date && !plan.items.some((item) => item.slug === trip.slug)) {
			const offset = Math.round((parseIso(state.date).getTime() - parseIso(plan.start).getTime()) / 86_400_000);
			if (offset >= 0 && offset < 14) {
				plan.items.push({ slug: trip.slug, day: offset, slot: state.slot ?? trip.slots[0]! });
				writeJson(KEYS.plan, plan);
			}
		}
	});

	renderCalendar();
	update();
}

/* ---------- share ---------- */

document.querySelector("[data-share]")?.addEventListener("click", async () => {
	const url = location.href.split("?")[0]!;
	try {
		if (navigator.share) {
			await navigator.share({ title: document.title, url });
			return;
		}
		await navigator.clipboard.writeText(url);
		toast("Link copied");
	} catch {
		toast("Copy the link from the address bar");
	}
});

/* ---------- section nav highlight ---------- */

const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".section-nav a"));
if (navLinks.length && "IntersectionObserver" in window) {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				for (const link of navLinks) link.classList.toggle("is-current", link.hash === `#${entry.target.id}`);
			}
		},
		{ rootMargin: "-30% 0px -60% 0px" },
	);
	for (const link of navLinks) {
		const section = document.querySelector(link.hash);
		if (section) observer.observe(section);
	}
}
