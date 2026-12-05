/**
 * Booking form: prices the chosen rate, shows the breakdown and cancellation
 * timeline, validates every field with specific messages, then stores a demo
 * booking in localStorage and opens the confirmation page.
 */
import { href } from "@showcase/seo";
import type { ClientHotel } from "../data/catalog";
import { cancellationStages, formatDayYear, nightsBetween, planById, quote, rupiah, type Quote } from "../lib/pricing";
import { guestsLabel, readStay } from "../lib/search-state";
import { saveTrip, type Booking } from "../lib/store";
import { timelineHtml } from "../lib/timeline";
import { escapeHtml } from "./ui";

interface Data {
	hotels: ClientHotel[];
	policies: Record<string, { address: string; children: string; deposit: string }>;
}

const data = JSON.parse(document.getElementById("booking-data")!.textContent!) as Data;
const params = new URLSearchParams(location.search);
const hotel = data.hotels.find((entry) => entry.slug === params.get("hotel"));
const room = hotel?.rooms.find((entry) => entry.id === params.get("room")) ?? hotel?.rooms[0];
const form = document.querySelector<HTMLFormElement>("[data-form]")!;

if (!hotel || !room) {
	document.querySelector<HTMLElement>("[data-missing]")!.hidden = false;
	document.querySelector<HTMLElement>("[data-booking]")!.hidden = true;
} else {
	start(hotel, room);
}

function start(hotel: ClientHotel, room: ClientHotel["rooms"][number]): void {
	const stay = readStay(params);
	const plan = planById(hotel, params.get("plan"));
	const q: Quote = quote({ hotel, baseRate: room.baseRate, plan, checkIn: stay.checkIn, checkOut: stay.checkOut, rooms: stay.rooms, adults: stay.adults, children: stay.children });
	const stages = cancellationStages(hotel.cancellation, plan.refundable, stay.checkIn, q);
	const nights = nightsBetween(stay.checkIn, stay.checkOut);
	const policy = data.policies[hotel.slug]!;

	/* ----- summary ----- */
	const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
	$("[data-sum-img]").classList.remove("skeleton");
	$("[data-sum-img]").innerHTML = `<img src="${room.photo}" alt="${escapeHtml(room.photoAlt)}" width="88" height="88">`;
	$("[data-sum-hotel]").textContent = hotel.name;
	$("[data-sum-place]").textContent = `${hotel.areaName}, ${hotel.regionName} \u00b7 ${hotel.rating.toFixed(1)}/10`;
	$("[data-sum-in]").textContent = `${formatDayYear(stay.checkIn)}, from ${hotel.checkIn}`;
	$("[data-sum-out]").textContent = `${formatDayYear(stay.checkOut)}, until ${hotel.checkOut}`;
	$("[data-sum-room]").textContent = `${stay.rooms} \u00d7 ${room.name}`;
	$("[data-sum-plan]").textContent = plan.name;
	$("[data-sum-guests]").textContent = `${guestsLabel(stay)}, ${nights} night${nights === 1 ? "" : "s"}`;
	const lines = [
		`<div><dt>Room, ${nights} night${nights === 1 ? "" : "s"} \u00d7 ${stay.rooms}</dt><dd>${rupiah(q.roomCharge)}</dd></div>`,
		q.breakfastCharge ? `<div><dt>Breakfast for ${stay.adults + stay.children} guest${stay.adults + stay.children === 1 ? "" : "s"}</dt><dd>${rupiah(q.breakfastCharge)}</dd></div>` : "",
		hotel.breakfastIncluded ? `<div><dt>Breakfast</dt><dd>Included</dd></div>` : "",
		q.discount ? `<div class="discount"><dt>Saver rate discount</dt><dd>\u2212${rupiah(q.discount)}</dd></div>` : "",
		`<div><dt>Tax and service, 21%</dt><dd>${rupiah(q.tax)}</dd></div>`,
		`<div class="total"><dt>Total, all-in</dt><dd>${rupiah(q.total)}</dd></div>`,
		`<div class="pay-split"><dt>Per night</dt><dd>${rupiah(q.perNight)}</dd></div>`,
	];
	$("[data-sum-price]").innerHTML = lines.join("");
	$("[data-sum-total-short]").textContent = rupiah(q.total);
	$("[data-sum-cancel]").innerHTML = timelineHtml(stages, hotel.tz, false);
	$("[data-sum-pay]").textContent = `${policy.deposit}`;
	$("[data-arrival-hint]").textContent = `Check-in opens at ${hotel.checkIn} ${hotel.tz}. Arriving late is fine; the hotel holds the room all night.`;
	const toggle = $("[data-sum-toggle]");
	toggle.addEventListener("click", () => {
		const open = toggle.getAttribute("aria-expanded") !== "true";
		toggle.setAttribute("aria-expanded", String(open));
		$("[data-summary]").classList.toggle("is-open", open);
	});

	/* ----- pay at hotel availability ----- */
	const payHotel = $("[data-pay-hotel]");
	if (!plan.payAtHotel) {
		payHotel.hidden = true;
	} else {
		$("[data-pay-hotel-text]").textContent = `Pay ${rupiah(q.total)} at check-in`;
	}
	document.title = `Book ${hotel.name} | Inapura`;

	/* ----- live helpers ----- */
	const note = form.querySelector<HTMLTextAreaElement>("#note")!;
	note.addEventListener("input", () => ($("[data-note-count]").textContent = `${note.value.length} of 400 characters`));
	const cardNumber = form.querySelector<HTMLInputElement>("#card-number")!;
	cardNumber.addEventListener("input", () => {
		const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
		cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
	});
	const cardExp = form.querySelector<HTMLInputElement>("#card-exp")!;
	cardExp.addEventListener("input", () => {
		const digits = cardExp.value.replace(/\D/g, "").slice(0, 4);
		cardExp.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
	});
	const cvc = form.querySelector<HTMLInputElement>("#card-cvc")!;
	cvc.addEventListener("input", () => (cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4)));

	const panels = [...form.querySelectorAll<HTMLElement>("[data-panel]")];
	form.addEventListener("change", (event) => {
		const input = event.target as HTMLInputElement;
		if (input.name === "payment") {
			for (const panel of panels) panel.hidden = panel.dataset.panel !== input.value;
			$("[data-pay-error]").classList.remove("is-on");
			$("[data-submit-label]").textContent =
				input.value === "card" ? `Pay ${rupiah(q.total)} and confirm` : input.value === "hotel" ? "Confirm, pay at the hotel" : "Confirm and get payment details";
		}
		if (input.closest(".field.has-error")) validateField(input);
		if (input.name === "agree" && input.checked) $("[data-agree-error]").classList.remove("is-on");
	});
	form.addEventListener("focusout", (event) => {
		const input = event.target as HTMLInputElement;
		if (input.matches(".input") && input.value) validateField(input);
	});

	/* ----- validation ----- */
	function luhn(number: string): boolean {
		let sum = 0;
		let double = false;
		for (let index = number.length - 1; index >= 0; index -= 1) {
			let digit = Number(number[index]);
			if (double) {
				digit *= 2;
				if (digit > 9) digit -= 9;
			}
			sum += digit;
			double = !double;
		}
		return sum % 10 === 0;
	}
	const payment = () => form.querySelector<HTMLInputElement>('input[name="payment"]:checked')?.value ?? "";
	const rules: Record<string, (value: string) => string | null> = {
		first: (v) => (v.trim().length >= 2 ? null : "Enter the guest's first name"),
		last: (v) => (v.trim().length >= 2 ? null : "Enter the last name; if the guest has one name, repeat it here"),
		email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Enter an email address like nama@email.example"),
		phone: (v) => (/^(\+62|62|0)8\d{7,11}$/.test(v.replace(/[\s-]/g, "")) ? null : "Enter a mobile number starting with +62 8 or 08, 10 to 13 digits"),
		cardNumber: (v) => {
			if (payment() !== "card") return null;
			const digits = v.replace(/\s/g, "");
			if (digits.length !== 16) return "Enter the 16 digits on the front of the card";
			return luhn(digits) ? null : "That card number does not look right; check the digits";
		},
		cardName: (v) => (payment() !== "card" || v.trim().length >= 3 ? null : "Enter the name as printed on the card"),
		cardExp: (v) => {
			if (payment() !== "card") return null;
			const match = /^(\d{2})\/(\d{2})$/.exec(v);
			if (!match) return "Enter the expiry as MM/YY, for example 08/29";
			const month = Number(match[1]);
			const year = 2000 + Number(match[2]);
			const now = new Date();
			if (month < 1 || month > 12) return "The month must be between 01 and 12";
			if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired";
			return null;
		},
		cardCvc: (v) => (payment() !== "card" || /^\d{3,4}$/.test(v) ? null : "Enter the 3 or 4 digit code on the back"),
	};

	function validateField(input: HTMLInputElement): string | null {
		const rule = rules[input.name];
		if (!rule) return null;
		const message = rule(input.value);
		const field = input.closest(".field")!;
		field.classList.toggle("has-error", !!message);
		input.setAttribute("aria-invalid", String(!!message));
		if (message) field.querySelector(".field-error span")!.textContent = message;
		return message;
	}

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		const errors: { id: string; message: string }[] = [];
		for (const name of Object.keys(rules)) {
			const input = form.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
			const message = validateField(input);
			if (message) errors.push({ id: input.id, message });
		}
		if (!payment()) {
			$("[data-pay-error]").classList.add("is-on");
			errors.push({ id: "pay-err", message: "Choose how you would like to pay" });
		}
		const agree = form.querySelector<HTMLInputElement>("#agree")!;
		$("[data-agree-error]").classList.toggle("is-on", !agree.checked);
		if (!agree.checked) errors.push({ id: "agree", message: "Confirm you have read the cancellation terms" });

		const summary = $("[data-errors]");
		if (errors.length) {
			summary.hidden = false;
			$("[data-error-count]").textContent = `${errors.length} thing${errors.length === 1 ? "" : "s"}`;
			$("[data-error-list]").innerHTML = errors.map((error) => `<li><a href="#${error.id}">${escapeHtml(error.message)}</a></li>`).join("");
			summary.focus();
			return;
		}
		summary.hidden = true;

		const submit = $("[data-submit]");
		submit.classList.add("is-loading");
		submit.setAttribute("aria-busy", "true");
		$("[data-submit-label]").textContent = "Confirming with the hotel";
		const value = (name: string) => form.querySelector<HTMLInputElement>(`[name="${name}"]`)!.value.trim();
		const method = payment() as Booking["payment"];
		const bank = form.querySelector<HTMLSelectElement>("#bank")!.value;
		const labels: Record<Booking["payment"], string> = {
			card: `Card ending ${value("cardNumber").slice(-4)}`,
			va: `${bank} virtual account`,
			qris: "QRIS",
			hotel: "Pay at the hotel",
		};
		const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
		const id = `INP-${Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")}`;
		const booking: Booking = {
			id,
			createdAt: new Date().toISOString(),
			status: "confirmed",
			hotel: hotel.slug,
			hotelName: hotel.name,
			area: `${hotel.areaName}, ${hotel.regionName}`,
			tz: hotel.tz,
			address: policy.address,
			roomId: room.id,
			roomName: room.name,
			plan: plan.id,
			planName: plan.name,
			checkIn: stay.checkIn,
			checkOut: stay.checkOut,
			checkInTime: hotel.checkIn,
			checkOutTime: hotel.checkOut,
			adults: stay.adults,
			children: stay.children,
			rooms: stay.rooms,
			guest: { firstName: value("first"), lastName: value("last"), email: value("email"), phone: value("phone") },
			requests: [...form.querySelectorAll<HTMLInputElement>('input[name="requests"]:checked')].map((input) => input.value),
			note: note.value.trim(),
			arrival: form.querySelector<HTMLSelectElement>("#arrival")!.value,
			payment: method,
			paymentLabel: labels[method],
			quote: q,
			cancellation: hotel.cancellation,
			refundable: plan.refundable,
		};
		window.setTimeout(() => {
			saveTrip(booking);
			location.href = `${href("/booking/confirmation/")}?id=${id}`;
		}, 900);
	});
}
