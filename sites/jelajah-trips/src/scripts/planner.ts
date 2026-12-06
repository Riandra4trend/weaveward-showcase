import { absoluteUrl, formatRupiah } from "@showcase/seo";
import { iconSvg } from "../data/icons";
import { addDays, dayState, formatDate, todayIso } from "../lib/availability";
import { type ClientTrip, readTrips } from "../lib/client-trip";
import {
	autoArrange,
	buildIcs,
	clock,
	downloadIcs,
	hoursOf,
	MAX_DAYS,
	type Placed,
	place,
	suggestedStart,
	totalFor,
	travelBetween,
	warningsFor,
} from "../lib/planner";
import { CHANGE_EVENT, escapeHtml, KEYS, type Plan, readJson, savedSlugs, toast, writeJson } from "../lib/store";

const trips = new Map<string, ClientTrip>(readTrips().map((trip) => [trip.slug, trip]));
const daysBox = document.querySelector<HTMLElement>("[data-days]")!;
const layout = document.querySelector<HTMLElement>("[data-planner]")!;
const empty = document.querySelector<HTMLElement>("[data-empty]")!;
const startInput = document.querySelector<HTMLInputElement>("[data-start]")!;
const adultSelect = document.querySelector<HTMLSelectElement>("[data-adult]")!;
const childSelect = document.querySelector<HTMLSelectElement>("[data-child]")!;
const settings = document.querySelector<HTMLFormElement>("[data-settings]")!;
const SAMPLE = ["borobudur-sunrise-setumbu", "prambanan-ramayana-evening", "bromo-sunrise-jeep", "ijen-blue-fire-hike", "ubud-market-cooking-class"];

startInput.min = addDays(todayIso(), 1);
startInput.max = addDays(todayIso(), 150);

let extraDays = 0;

function loadPlan(): Plan {
	const saved = savedSlugs().filter((slug) => trips.has(slug));
	const stored = readJson<Plan | null>(KEYS.plan, null);
	if (stored && stored.start > todayIso()) {
		stored.items = stored.items.filter((item) => saved.includes(item.slug) && trips.has(item.slug));
		const missing = saved.filter((slug) => !stored.items.some((item) => item.slug === slug));
		if (missing.length && stored.items.length === 0) stored.items = autoArrange(stored.start, saved, trips, stored.party);
		return stored;
	}
	const start = suggestedStart();
	const party = stored?.party ?? { adult: 2, child: 0 };
	return { start, party, items: autoArrange(start, saved, trips, party) };
}

let plan = loadPlan();

function save(next: Plan): void {
	plan = next;
	writeJson(KEYS.plan, plan);
}

function dayCount(placed: Placed[]): number {
	const last = Math.max(0, ...placed.map((entry) => entry.item.day + Math.ceil((hoursOf(entry.item.slot) + entry.trip.durationHours) / 24) - 1));
	return Math.min(MAX_DAYS, Math.max(3, last + 1 + extraDays));
}

const pct = (hours: number) => `${(Math.max(0, Math.min(24, hours)) / 24) * 100}%`;

function render(): void {
	const saved = savedSlugs().filter((slug) => trips.has(slug));
	empty.hidden = saved.length > 0;
	layout.hidden = saved.length === 0;
	startInput.value = plan.start;
	adultSelect.value = String(plan.party.adult);
	childSelect.value = String(plan.party.child);
	if (!saved.length) return;

	const placed = plan.items.map((item) => place(plan, item, trips.get(item.slug)!)).sort((a, b) => a.startAbs - b.startAbs);
	const warnings = warningsFor(plan, placed);
	const days = dayCount(placed);
	const errorSlugs = new Set(warnings.filter((warning) => warning.kind === "overlap").map((warning) => warning.slug));
	const totals = totalFor(plan, placed);
	const dayOptions = (selected: number) =>
		Array.from({ length: Math.min(MAX_DAYS, days + 1) }, (_, index) => `<option value="${index}" ${index === selected ? "selected" : ""}>Day ${index + 1}, ${formatDate(addDays(plan.start, index), false)}</option>`).join("");

	const html: string[] = [];
	for (let day = 0; day < days; day += 1) {
		const date = addDays(plan.start, day);
		const starting = placed.filter((entry) => entry.item.day === day);
		/* blocks for the hour strip, including trips that started on an earlier day */
		const blocks = placed
			.map((entry, index) => {
				const from = entry.localStart - day * 24;
				const to = from + entry.trip.durationHours;
				if (to <= 0 || from >= 24) return "";
				const label = from >= 0 ? `${entry.item.slot} ${entry.trip.title.split(/,| by | from /)[0]}` : `${entry.trip.title.split(/,| by | from /)[0]} continues`;
				return `<span class="blk ${index % 2 ? "alt" : ""} ${errorSlugs.has(entry.trip.slug) ? "bad" : ""}" style="left:${pct(from)};width:calc(${pct(to)} - ${pct(from)})" title="${escapeHtml(label)}">${escapeHtml(label)}</span>`;
			})
			.join("");
		const continuing = placed.some((entry) => entry.item.day < day && entry.localStart + entry.trip.durationHours > day * 24);
		const places = Array.from(new Set(starting.map((entry) => entry.trip.destinationName)));
		const isFree = starting.length === 0 && !continuing;

		const items = starting
			.map((entry) => {
				const trip = entry.trip;
				const state = dayState(trip, entry.date);
				const party = { adult: plan.party.adult, child: trip.price.child === null ? 0 : plan.party.child };
				const price = (state.adult || trip.price.adult) * party.adult + (state.child ?? 0) * party.child;
				const index = placed.indexOf(entry);
				const prev = index > 0 ? placed[index - 1] : null;
				const travel = prev ? travelBetween(prev.trip, trip) : null;
				const gap = prev ? entry.startAbs - prev.endAbs : 0;
				const own = warnings.filter((warning) => warning.slug === trip.slug);
				const endLocal = hoursOf(entry.item.slot) + trip.durationHours;
				const ends = endLocal >= 24 ? `${clock(endLocal)} on day ${day + 1 + Math.floor(endLocal / 24)}` : clock(endLocal);
				return `${
					travel && travel.mode !== "none" && gap >= 0
						? `<li class="travel">${iconSvg(travel.mode === "flight" ? "plane" : travel.mode === "road" ? "car" : "footprints")}${travel.mode === "flight" ? "Fly" : travel.mode === "road" ? "Road or ferry" : "Transfer"} from ${escapeHtml(prev!.trip.destinationName)}: about ${travel.hours} h, ${Math.round(travel.km)} km</li>`
						: ""
				}<li class="item">
					<img src="${trip.image}" alt="" width="96" height="80" loading="lazy" />
					<div>
						<p class="item-time">${entry.item.slot} to ${ends} ${trip.tz}</p>
						<h3><a href="${trip.url}?date=${entry.date}&travellers=${party.adult + party.child}">${escapeHtml(trip.title)}</a></h3>
						<p class="item-meta">${escapeHtml(trip.destinationName)} · ${escapeHtml(trip.durationLabel)} · ${state.status === "open" || state.status === "few" ? `${Math.max(...state.slots.map((slot) => slot.seatsLeft))} seats left` : "not bookable"}</p>
					</div>
					<div class="item-ctrl">
						<div class="row">
							<label class="sr-only" for="day-${trip.slug}">Day for ${escapeHtml(trip.title)}</label>
							<select class="select" id="day-${trip.slug}" data-move="${trip.slug}">${dayOptions(entry.item.day)}</select>
							${
								trip.slots.length > 1
									? `<label class="sr-only" for="slot-${trip.slug}">Start time</label><select class="select" id="slot-${trip.slug}" data-slot="${trip.slug}">${trip.slots.map((slot) => `<option ${slot === entry.item.slot ? "selected" : ""}>${slot}</option>`).join("")}</select>`
									: ""
							}
						</div>
						<div class="row">
							<span class="item-price">${formatRupiah(price)}</span>
							<span class="item-actions">
								<a class="mini" href="${trip.url}?date=${entry.date}&travellers=${party.adult + party.child}#availability">${iconSvg("ticket")}Book</a>
								<button type="button" class="mini danger" data-unplan="${trip.slug}" aria-label="Remove ${escapeHtml(trip.title)} from the plan">${iconSvg("x")}Remove</button>
							</span>
						</div>
					</div>
					${own.map((warning) => `<p class="warn warn--${warning.severity}">${iconSvg(warning.severity === "error" ? "x-circle" : "alert")}${escapeHtml(warning.message)}</p>`).join("")}
				</li>`;
			})
			.join("");

		html.push(`<article class="day ${isFree ? "is-free" : ""}" aria-labelledby="day-h-${day}">
			<header class="day-head">
				<h2 id="day-h-${day}">Day ${day + 1}</h2>
				<span class="day-date">${formatDate(date)}</span>
				${places.map((name) => `<span class="chip day-place">${iconSvg("pin")}${escapeHtml(name)}</span>`).join("")}
			</header>
			${
				isFree
					? `<p class="free-note">Free day: travel, rest or add a trip from your saved list.</p>`
					: `<div class="strip" role="img" aria-label="Day ${day + 1} timeline from 00:00 to 24:00">
						<span class="night" style="left:0;width:${pct(5.5)}"></span><span class="night" style="left:${pct(19)};right:0"></span>
						${blocks}
						<span class="ticks" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></span>
					</div>
					${items ? `<ol class="items">${items}</ol>` : `<p class="free-note">Still on the trip that started the day before.</p>`}`
			}
		</article>`);
	}
	html.push(`<button type="button" class="btn btn--ghost add-day" data-add-day ${days >= MAX_DAYS ? "disabled" : ""}>${iconSvg("plus")}Add a day</button>`);
	daysBox.innerHTML = html.join("");

	/* summary */
	const people = `${plan.party.adult} ${plan.party.adult === 1 ? "adult" : "adults"}${plan.party.child ? `, ${plan.party.child} ${plan.party.child === 1 ? "child" : "children"}` : ""}`;
	document.querySelector("[data-total]")!.textContent = formatRupiah(totals.total);
	document.querySelector("[data-total-sub]")!.textContent = `${people}, ${placed.length} ${placed.length === 1 ? "trip" : "trips"} over ${days} days, every fee included. Pickup fees and add-ons are added when you book each trip.`;
	document.querySelector("[data-lines]")!.innerHTML = placed
		.map((entry) => `<li><span>${escapeHtml(entry.trip.title.split(/,| by | from /)[0]!)}</span><span>${formatRupiah(totals.lines.find((line) => line.slug === entry.trip.slug)?.amount ?? 0)}</span></li>`)
		.join("");
	const errors = warnings.filter((warning) => warning.severity === "error").length;
	const cautions = warnings.length - errors;
	document.querySelector("[data-status]")!.innerHTML = warnings.length
		? `<p class="bad">${iconSvg("alert")}${errors ? `${errors} ${errors === 1 ? "conflict" : "conflicts"}` : ""}${errors && cautions ? " and " : ""}${cautions ? `${cautions} ${cautions === 1 ? "warning" : "warnings"}` : ""} to look at</p>`
		: `<p class="ok">${iconSvg("check-circle")}No overlaps, enough time to travel</p>`;

	const unplanned = saved.filter((slug) => !plan.items.some((item) => item.slug === slug));
	document.querySelector("[data-unscheduled]")!.innerHTML = unplanned.length
		? unplanned
				.map((slug) => `<li><span>${escapeHtml(trips.get(slug)!.title.split(/,| by | from /)[0]!)}</span><button type="button" class="btn btn--sm btn--ghost" data-plan="${slug}">Add</button></li>`)
				.join("")
		: `<li class="none">Every saved trip is in the plan.</li>`;
}

/* ---------- events ---------- */

daysBox.addEventListener("change", (event) => {
	const target = event.target as HTMLSelectElement;
	if (target.dataset.move) {
		save({ ...plan, items: plan.items.map((item) => (item.slug === target.dataset.move ? { ...item, day: Number(target.value) } : item)) });
		toast(`Moved to day ${Number(target.value) + 1}`);
	}
	if (target.dataset.slot) {
		save({ ...plan, items: plan.items.map((item) => (item.slug === target.dataset.slot ? { ...item, slot: target.value } : item)) });
	}
});

daysBox.addEventListener("click", (event) => {
	const target = event.target as Element;
	const unplan = target.closest<HTMLButtonElement>("[data-unplan]");
	if (unplan) {
		save({ ...plan, items: plan.items.filter((item) => item.slug !== unplan.dataset.unplan) });
		toast("Removed from the plan; it stays in your saved trips");
	}
	if (target.closest("[data-add-day]")) {
		extraDays += 1;
		render();
	}
});

document.querySelector("[data-unscheduled]")?.addEventListener("click", (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>("[data-plan]");
	if (!button) return;
	const trip = trips.get(button.dataset.plan!)!;
	const lastDay = Math.max(-1, ...plan.items.map((item) => item.day + (trips.get(item.slug)?.days ?? 1) - 1));
	save({ ...plan, items: [...plan.items, { slug: trip.slug, day: Math.min(MAX_DAYS - 1, lastDay + 1), slot: trip.slots[0]! }] });
	toast(`${trip.title.split(/,| by | from /)[0]} added to day ${Math.min(MAX_DAYS, lastDay + 2)}`);
});

settings.addEventListener("change", (event) => {
	const target = event.target as HTMLInputElement | HTMLSelectElement;
	if (target === startInput) {
		if (!startInput.value || startInput.value <= todayIso()) {
			startInput.setCustomValidity("Choose a date from tomorrow on");
			startInput.reportValidity();
			return;
		}
		startInput.setCustomValidity("");
		save({ ...plan, start: startInput.value });
		return;
	}
	save({ ...plan, party: { adult: Number(adultSelect.value), child: Number(childSelect.value) } });
});

document.querySelector("[data-arrange]")?.addEventListener("click", () => {
	extraDays = 0;
	save({ ...plan, items: autoArrange(plan.start, savedSlugs().filter((slug) => trips.has(slug)), trips, plan.party) });
	toast("Arranged along a west-to-east route");
});

document.querySelector("[data-export]")?.addEventListener("click", () => {
	if (!plan.items.length) {
		toast("Add a trip to the plan first");
		return;
	}
	const events = plan.items.map((item) => {
		const trip = trips.get(item.slug)!;
		return {
			uid: `${trip.slug}-${addDays(plan.start, item.day)}`,
			date: addDays(plan.start, item.day),
			slot: item.slot,
			durationHours: trip.durationHours,
			tz: trip.tz,
			title: trip.title,
			location: `${trip.meetingPoint.name}, ${trip.meetingPoint.address}`,
			description: `${trip.destinationName}. Run by ${trip.operatorName}. Planned with Jelajah Trips, not booked yet. ${trip.meetingPoint.note}`,
			url: absoluteUrl(trip.url),
		};
	});
	downloadIcs(`jelajah-plan-${plan.start}.ics`, buildIcs(events));
	toast(`${events.length} ${events.length === 1 ? "event" : "events"} exported to jelajah-plan-${plan.start}.ics`);
});

document.querySelector("[data-sample]")?.addEventListener("click", () => {
	writeJson(KEYS.saved, Array.from(new Set([...savedSlugs(), ...SAMPLE])));
	const start = suggestedStart();
	save({ start, party: plan.party, items: autoArrange(start, savedSlugs(), trips, plan.party) });
	/* squeeze the Ubud class into the afternoon after Ijen, so the sample shows what a travel-time warning looks like */
	const ijen = plan.items.find((item) => item.slug === "ijen-blue-fire-hike");
	if (ijen) {
		save({ ...plan, items: plan.items.map((item) => (item.slug === "ubud-market-cooking-class" ? { ...item, day: ijen.day, slot: "14:00" } : item)) });
	}
	toast("Sample Java week loaded");
});

window.addEventListener(CHANGE_EVENT, (event) => {
	const key = (event as CustomEvent<{ key: string }>).detail?.key;
	if (key === KEYS.saved) {
		const saved = savedSlugs();
		plan = { ...plan, items: plan.items.filter((item) => saved.includes(item.slug)) };
	}
	render();
});

render();
