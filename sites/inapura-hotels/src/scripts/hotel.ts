/**
 * Hotel page: prices every room and rate for the chosen stay, draws the price
 * calendar and cancellation timelines, filters reviews by traveller type and
 * runs the photo lightbox.
 */
import { href } from "@showcase/seo";
import type { ClientHotel } from "../data/catalog";
import { addDays, cancellationStages, formatDay, nightsBetween, parseISO, planById, quote, ratePlans, rupiah, rupiahShort, todayISO } from "../lib/pricing";
import { guestsLabel, stayLabel, stayParams, type StayQuery } from "../lib/search-state";
import { getPriceMode, KEYS, pushRecent, writeJSON, type PriceMode } from "../lib/store";
import { timelineHtml } from "../lib/timeline";
import { MapView } from "./map";
import { currentStay } from "./search-bar";

const hotel = JSON.parse(document.getElementById("hotel-data")!.textContent!) as ClientHotel;
let stay: StayQuery = currentStay();
let mode: PriceMode = getPriceMode();
const plans = ratePlans(hotel);

pushRecent(hotel.slug);

function quoteFor(roomId: string, planId: string, current: StayQuery) {
	const room = hotel.rooms.find((entry) => entry.id === roomId)!;
	const plan = planById(hotel, planId);
	return {
		plan,
		q: quote({ hotel, baseRate: room.baseRate, plan, checkIn: current.checkIn, checkOut: current.checkOut, rooms: current.rooms, adults: current.adults, children: current.children }),
	};
}

function fits(room: ClientHotel["rooms"][number], current: StayQuery): boolean {
	return room.maxGuests * current.rooms >= current.adults + current.children;
}

function cheapestRoom(current: StayQuery) {
	const sorted = [...hotel.rooms].sort((a, b) => a.baseRate - b.baseRate);
	return sorted.find((room) => fits(room, current)) ?? sorted[sorted.length - 1]!;
}

function renderRates(): void {
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	const bookingStay = stayParams({ ...stay, q: "", region: "", area: "" });
	let lowest = Number.POSITIVE_INFINITY;
	for (const roomEl of document.querySelectorAll<HTMLElement>("[data-room]")) {
		const room = hotel.rooms.find((entry) => entry.id === roomEl.dataset.room)!;
		const ok = fits(room, stay);
		const fitNote = roomEl.querySelector<HTMLElement>("[data-fit]")!;
		fitNote.hidden = ok;
		fitNote.querySelector("span")!.textContent = `Sleeps up to ${room.maxGuests} per room. For ${stay.adults + stay.children} guests, add a room in the box above.`;
		for (const rateEl of roomEl.querySelectorAll<HTMLElement>("[data-rate]")) {
			const { q } = quoteFor(room.id, rateEl.dataset.rate!, stay);
			if (ok) lowest = Math.min(lowest, q.perNight);
			const stages = cancellationStages(hotel.cancellation, planById(hotel, rateEl.dataset.rate).refundable, stay.checkIn, q);
			rateEl.querySelector("[data-timeline]")!.innerHTML = timelineHtml(stages, hotel.tz);
			const main = rateEl.querySelector<HTMLElement>("[data-rate-main]")!;
			const unit = rateEl.querySelector<HTMLElement>("[data-rate-unit]")!;
			const sub = rateEl.querySelector<HTMLElement>("[data-rate-sub]")!;
			const forRooms = stay.rooms > 1 ? ` for ${stay.rooms} rooms` : "";
			if (mode === "night") {
				main.textContent = rupiah(q.perNight);
				unit.textContent = `per night${forRooms}`;
				sub.textContent = `${rupiah(q.total)} for ${nights} night${nights === 1 ? "" : "s"}`;
			} else {
				main.textContent = rupiah(q.total);
				unit.textContent = `for ${nights} night${nights === 1 ? "" : "s"}${forRooms}`;
				sub.textContent = `${rupiah(q.perNight)} per night`;
			}
			const reserve = rateEl.querySelector<HTMLAnchorElement>("[data-reserve]")!;
			reserve.href = `${href("/booking/")}?hotel=${hotel.slug}&room=${room.id}&plan=${rateEl.dataset.rate}&${bookingStay}`;
			reserve.setAttribute("aria-disabled", String(!ok));
			reserve.classList.toggle("is-off", !ok);
		}
	}
	if (Number.isFinite(lowest)) for (const el of document.querySelectorAll("[data-from-price]")) el.textContent = rupiah(lowest);
	document.querySelector("[data-stay-line]")!.textContent = `${stayLabel(stay)}, ${guestsLabel(stay)}. Every price includes 21% tax and service.`;
}

function renderCancellation(): void {
	const room = cheapestRoom(stay);
	const flex = quoteFor(room.id, plans[0]!.id, stay);
	const saver = quoteFor(room.id, "bb-saver", stay);
	document.querySelector("[data-cancel-flex]")!.innerHTML = timelineHtml(cancellationStages(hotel.cancellation, true, stay.checkIn, flex.q), hotel.tz, false);
	document.querySelector("[data-cancel-saver]")!.innerHTML = timelineHtml(cancellationStages(hotel.cancellation, false, stay.checkIn, saver.q), hotel.tz, false);
	document.querySelector("[data-cancel-line]")!.textContent = `For a check-in on ${formatDay(stay.checkIn)} in the ${room.name}, ${guestsLabel(stay)}. Dates move with the stay you choose above.`;
}

/* ---------- price calendar ---------- */
const pcal = document.querySelector<HTMLElement>("[data-pcal]")!;
function renderCalendar(): void {
	const today = todayISO();
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	let start = addDays(stay.checkIn, -10);
	if (start < today) start = today;
	while (parseISO(start).getUTCDay() !== 1) start = addDays(start, -1);
	const room = cheapestRoom(stay);
	const days = Array.from({ length: 28 }, (_, index) => addDays(start, index));
	const prices = days.map((day) =>
		day < today ? null : quoteFor(room.id, plans[0]!.id, { ...stay, checkIn: day, checkOut: addDays(day, nights) }).q.perNight,
	);
	const current = quoteFor(room.id, plans[0]!.id, stay).q.perNight;
	const head = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span class="pc-dow" aria-hidden="true">${d}</span>`).join("");
	pcal.innerHTML =
		head +
		days
			.map((day, index) => {
				const price = prices[index];
				const label = `${formatDay(day)}${day.endsWith("-01") || index === 0 ? "" : ""}`;
				if (price === null || price === undefined) return `<span class="pc-day is-past" aria-hidden="true"><span>${Number(day.slice(8))}</span><strong>&nbsp;</strong></span>`;
				const isCurrent = day === stay.checkIn;
				const cls = isCurrent ? "is-current" : price < current * 0.97 ? "is-low" : price > current * 1.03 ? "is-high" : "";
				const diff = price - current;
				const diffText = isCurrent ? "your dates" : diff < 0 ? `${rupiah(-diff)} a night cheaper` : diff > 0 ? `${rupiah(diff)} a night more` : "same price";
				return `<button type="button" class="pc-day ${cls}" data-pc="${day}" aria-pressed="${isCurrent}" aria-label="Check in ${label}, ${nights} night${nights === 1 ? "" : "s"}: ${rupiah(price)} a night, ${diffText}"><span>${Number(day.slice(8)) === 1 || index === 0 ? formatDay(day).split(" ").slice(1).join(" ") : Number(day.slice(8))}</span><strong>${rupiahShort(price)}</strong></button>`;
			})
			.join("");
}
pcal.addEventListener("click", (event) => {
	const button = (event.target as HTMLElement).closest<HTMLElement>("[data-pc]");
	if (!button) return;
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	setStay({ ...stay, checkIn: button.dataset.pc!, checkOut: addDays(button.dataset.pc!, nights) });
	document.querySelector<HTMLElement>(`[data-pc="${button.dataset.pc}"]`)?.focus();
});

function setStay(next: StayQuery): void {
	stay = next;
	const params = stayParams({ ...stay, q: "", region: "", area: "" });
	history.replaceState(null, "", `${location.pathname}?${params}`);
	window.dispatchEvent(new CustomEvent("inapura:stay", { detail: stay }));
	const rates = document.querySelectorAll(".rates");
	rates.forEach((el) => el.classList.add("is-updating"));
	window.setTimeout(() => {
		render();
		rates.forEach((el) => el.classList.remove("is-updating"));
	}, 200);
}

function render(): void {
	renderRates();
	renderCancellation();
	renderCalendar();
}

/* ---------- price mode ---------- */
const modeGroup = document.querySelector<HTMLElement>("[data-price-mode]")!;
function applyMode(): void {
	for (const button of modeGroup.querySelectorAll<HTMLButtonElement>("[data-mode]")) button.setAttribute("aria-checked", String(button.dataset.mode === mode));
}
modeGroup.addEventListener("click", (event) => {
	const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-mode]");
	if (!button) return;
	mode = button.dataset.mode === "total" ? "total" : "night";
	writeJSON(KEYS.priceMode, mode);
	applyMode();
	renderRates();
});

document.addEventListener("click", (event) => {
	const reserve = (event.target as HTMLElement).closest<HTMLAnchorElement>("[data-reserve]");
	if (reserve?.getAttribute("aria-disabled") === "true") event.preventDefault();
});

/* ---------- reviews ---------- */
const reviewLine = document.querySelector<HTMLElement>("[data-rev-line]")!;
document.querySelectorAll<HTMLButtonElement>("[data-rev-type]").forEach((chip, _, all) =>
	chip.addEventListener("click", () => {
		const type = chip.dataset.revType!;
		all.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
		let shown = 0;
		for (const review of document.querySelectorAll<HTMLElement>("[data-review-type]")) {
			review.hidden = type !== "all" && review.dataset.reviewType !== type;
			if (!review.hidden) shown += 1;
		}
		const score = chip.querySelector("strong")?.textContent ?? "";
		const label = chip.textContent?.trim().split(" ")[0] ?? "";
		reviewLine.textContent =
			type === "all"
				? `Showing a sample of ${shown} recent reviews from every type of traveller.`
				: `${label} rate this stay ${score} out of 10. Showing ${shown} recent review${shown === 1 ? "" : "s"} from ${label.toLowerCase()}.`;
	}),
);

/* ---------- lightbox ---------- */
const lightbox = document.querySelector<HTMLDialogElement>("[data-lightbox]")!;
const slides = [...lightbox.querySelectorAll<HTMLElement>("[data-lb-slide]")];
let photoIndex = 0;
let opener: HTMLElement | null = null;
function showPhoto(index: number): void {
	photoIndex = (index + slides.length) % slides.length;
	slides.forEach((slide, i) => (slide.hidden = i !== photoIndex));
	slides[photoIndex]!.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
	lightbox.querySelector("[data-lb-count]")!.textContent = `${photoIndex + 1} / ${slides.length}`;
}
document.querySelectorAll<HTMLElement>("[data-open-photo]").forEach((button) =>
	button.addEventListener("click", () => {
		opener = button;
		showPhoto(Number(button.dataset.openPhoto));
		lightbox.showModal();
		document.documentElement.style.overflow = "hidden";
	}),
);
lightbox.addEventListener("close", () => {
	document.documentElement.style.overflow = "";
	opener?.focus();
});
lightbox.querySelector("[data-lb-close]")!.addEventListener("click", () => lightbox.close());
lightbox.querySelector("[data-lb-prev]")!.addEventListener("click", () => showPhoto(photoIndex - 1));
lightbox.querySelector("[data-lb-next]")!.addEventListener("click", () => showPhoto(photoIndex + 1));
lightbox.addEventListener("keydown", (event) => {
	if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
	if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
});
let touchX = 0;
lightbox.addEventListener("touchstart", (event) => (touchX = event.touches[0]!.clientX), { passive: true });
lightbox.addEventListener("touchend", (event) => {
	const dx = event.changedTouches[0]!.clientX - touchX;
	if (Math.abs(dx) > 50) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
});

/* ---------- section nav and mobile bar ---------- */
const links = new Map([...document.querySelectorAll<HTMLAnchorElement>("[data-subnav-link]")].map((link) => [link.dataset.subnavLink!, link]));
const observer = new IntersectionObserver(
	(entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			links.forEach((link, id) => link.classList.toggle("is-active", id === entry.target.id));
		}
	},
	{ rootMargin: "-30% 0px -60% 0px" },
);
links.forEach((_, id) => {
	const section = document.getElementById(id);
	if (section) observer.observe(section);
});
const bar = document.querySelector<HTMLElement>("[data-hotel-bar]")!;
const rooms = document.getElementById("rooms")!;
const onScroll = () => {
	const rect = rooms.getBoundingClientRect();
	const inRooms = rect.top < window.innerHeight && rect.bottom > 0;
	bar.classList.toggle("is-on", window.scrollY > 500 && !inRooms);
};
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- map ---------- */
const mapRoot = document.getElementById("hotel-map");
if (mapRoot) {
	const map = new MapView(mapRoot, { minSpan: 0.2 });
	map.setPins([{ id: hotel.slug, lng: hotel.lng, lat: hotel.lat, label: hotel.name, ariaLabel: `${hotel.name}, ${hotel.areaName}` }]);
	map.fit(false);
}

applyMode();
render();
onScroll();
