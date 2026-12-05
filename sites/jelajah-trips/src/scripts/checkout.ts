import { formatRupiah, href } from "@showcase/seo";
import { iconSvg } from "../data/icons";
import { addDays, dayState, formatDate, nextOpenDate, priceBooking, todayIso } from "../lib/availability";
import { readTrips } from "../lib/client-trip";
import { type Booking, type Draft, escapeHtml, KEYS, readJson, writeJson } from "../lib/store";

const trips = new Map(readTrips().map((trip) => [trip.slug, trip]));
const form = document.querySelector<HTMLFormElement>("[data-form]")!;

/** The empty state offers a sample booking so the flow can be tried without picking a trip first. */
document.querySelector("[data-sample-draft]")?.addEventListener("click", () => {
	const sample = trips.get("bromo-sunrise-jeep");
	const open = sample ? nextOpenDate(sample, addDays(todayIso(), 6)) : null;
	const time = open?.slots.find((item) => item.seatsLeft >= 2)?.time;
	if (!sample || !open || !time) return;
	const draft: Draft = {
		slug: sample.slug,
		date: open.date,
		slot: time,
		party: { adult: 2, child: 0, infant: 0 },
		addOns: ["jacket"],
		pickupArea: "Malang city centre",
	};
	writeJson(KEYS.draft, draft);
	init();
});

init();

function init(): void {
	const draft = readJson<Draft | null>(KEYS.draft, null);
	const trip = draft ? trips.get(draft.slug) : undefined;
	const day = draft && trip ? dayState(trip, draft.date) : null;
	const slot = day?.slots.find((item) => item.time === draft?.slot);
	const valid = Boolean(draft && trip && day && slot && draft.date > todayIso());

	document.querySelector<HTMLElement>("[data-no-draft]")!.hidden = valid;
	document.querySelector<HTMLElement>("[data-checkout]")!.hidden = !valid;

	if (valid && draft && trip && day && slot) {
		const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
		const addOns = trip.addOns.filter((addOn) => draft.addOns.includes(addOn.id));
		let pickupArea = trip.pickup.find((area) => area.area === draft.pickupArea) ?? null;

		/* ---------- travellers ---------- */
		const travellerBox = document.querySelector<HTMLElement>("[data-travellers]")!;
		const people: { type: string; label: string }[] = [];
		for (let index = 0; index < draft.party.adult; index += 1)
			people.push({ type: "Adult", label: index === 0 ? "Traveller 1 (lead)" : `Traveller ${people.length + 1}` });
		for (let index = 0; index < draft.party.child; index += 1) people.push({ type: "Child", label: `Traveller ${people.length + 1}` });
		for (let index = 0; index < draft.party.infant; index += 1) people.push({ type: "Infant", label: `Traveller ${people.length + 1}` });
		travellerBox.innerHTML = people
			.map(
				(person, index) => `<div class="field">
				<label for="trav-${index}" class="trav-label">${person.label} <small>${person.type}</small></label>
				<input class="input" id="trav-${index}" name="trav-${index}" autocomplete="${index === 0 ? "name" : "off"}" aria-describedby="trav-${index}-err" data-traveller />
				<p class="error-text" id="trav-${index}-err"></p>
			</div>`,
			)
			.join("");
		const leadName = field("name") as HTMLInputElement;
		const firstTraveller = field("trav-0") as HTMLInputElement;
		leadName.addEventListener("input", () => {
			if (!firstTraveller.dataset.touched) firstTraveller.value = leadName.value;
		});
		firstTraveller.addEventListener("input", () => (firstTraveller.dataset.touched = "1"));

		/* ---------- pickup ---------- */
		const pickupPanel = document.querySelector<HTMLElement>("[data-pickup-panel]")!;
		const areaSelect = document.querySelector<HTMLSelectElement>("[data-pickup-area]")!;
		const hotelField = document.querySelector<HTMLElement>("[data-hotel-field]")!;
		const pickupTime = document.querySelector<HTMLElement>("[data-pickup-time]")!;
		if (!trip.pickup.length) {
			pickupPanel.remove();
			document.querySelector("[data-req-num]")!.textContent = "3";
			document.querySelector("[data-pay-num]")!.textContent = "4";
		} else {
			areaSelect.innerHTML = [
				`<option value="">Choose an area</option>`,
				...trip.pickup.map(
					(area) => `<option value="${escapeHtml(area.area)}">${escapeHtml(area.area)}${area.fee ? `, + ${formatRupiah(area.fee)}` : ", included"}</option>`,
				),
				`<option value="self">I'll go to the meeting point myself</option>`,
			].join("");
			areaSelect.value = draft.pickupArea ?? (draft.pickupArea === null ? "self" : "");
		}

		function syncPickup(): void {
			if (!trip!.pickup.length) return;
			pickupArea = trip!.pickup.find((area) => area.area === areaSelect.value) ?? null;
			hotelField.hidden = !pickupArea;
			document.querySelector<HTMLElement>("[data-hotel-list]")!.innerHTML = (pickupArea?.hotels ?? [])
				.map((hotel) => `<option value="${escapeHtml(hotel)}"></option>`)
				.join("");
			pickupTime.textContent = pickupArea
				? `Pickup from about ${pickupArea.time} ${trip!.tz}. The driver confirms the exact time by WhatsApp the evening before.`
				: "";
			renderSummary();
		}
		areaSelect.addEventListener("change", syncPickup);

		/* ---------- payment panes ---------- */
		const method = () => (form.querySelector<HTMLInputElement>('input[name="method"]:checked')?.value ?? "card") as "card" | "va" | "qris" | "ewallet";
		form.querySelectorAll<HTMLInputElement>('input[name="method"]').forEach((radio) =>
			radio.addEventListener("change", () => {
				for (const pane of form.querySelectorAll<HTMLElement>("[data-pane]")) pane.hidden = pane.dataset.pane !== method();
				updateButton();
			}),
		);

		const cardNumber = field("cardNumber") as HTMLInputElement;
		cardNumber.addEventListener("input", () => {
			const digits = cardNumber.value.replace(/\D/g, "").slice(0, 19);
			cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
		});
		const cardExp = field("cardExp") as HTMLInputElement;
		cardExp.addEventListener("input", () => {
			const digits = cardExp.value.replace(/\D/g, "").slice(0, 4);
			cardExp.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
		});

		/* ---------- summary ---------- */
		const summary = document.querySelector<HTMLElement>("[data-summary]")!;
		function totals() {
			return priceBooking(day!, draft!.party, addOns, pickupArea?.fee ?? 0);
		}
		function renderSummary(): void {
			const price = totals();
			const party = [
				`${draft!.party.adult} ${draft!.party.adult === 1 ? "adult" : "adults"}`,
				draft!.party.child ? `${draft!.party.child} ${draft!.party.child === 1 ? "child" : "children"}` : "",
				draft!.party.infant ? `${draft!.party.infant} ${draft!.party.infant === 1 ? "infant" : "infants"}` : "",
			]
				.filter(Boolean)
				.join(", ");
			summary.innerHTML = `<img class="s-media" src="${trip!.image}" alt="${escapeHtml(trip!.imageAlt)}" width="720" height="540" />
			<div class="s-body">
				<h2>${escapeHtml(trip!.title)}</h2>
				<dl>
					<div><dt>Date</dt><dd>${formatDate(day!.date)}</dd></div>
					<div><dt>Start</dt><dd>${slot!.time} ${trip!.tz}</dd></div>
					<div><dt>Travellers</dt><dd>${party}</dd></div>
					<div><dt>Seats left</dt><dd>${slot!.seatsLeft} of ${slot!.capacity}</dd></div>
					${trip!.pickup.length ? `<div><dt>Pickup</dt><dd>${pickupArea ? `${escapeHtml(pickupArea.area)}, ${pickupArea.time}` : areaSelect.value === "self" ? "Meeting point" : "Not chosen"}</dd></div>` : `<div><dt>Meet at</dt><dd>${escapeHtml(trip!.meetingPoint.name)}</dd></div>`}
				</dl>
				<ul class="s-lines">${price.lines.map((line) => `<li><span>${escapeHtml(line.label)}</span><span>${formatRupiah(line.amount)}</span></li>`).join("")}</ul>
				<p class="s-total"><span>Total</span><strong>${formatRupiah(price.total)}</strong></p>
				<p class="s-note">${iconSvg("receipt")}Taxes and fees included. No charges on the day except what's listed as not included.</p>
				${trip!.freeCancelHours ? `<p class="s-note">${iconSvg("shield")}Free cancellation up to ${trip!.freeCancelHours} hours before the start</p>` : ""}
				<a class="link s-change" href="${trip!.url}#availability">Change date or travellers</a>
			</div>`;
			updateButton();
		}

		const submit = document.querySelector<HTMLButtonElement>("[data-submit]")!;
		const submitLabel = document.querySelector<HTMLElement>("[data-submit-label]")!;
		function updateButton(): void {
			const total = formatRupiah(totals().total);
			submitLabel.textContent =
				method() === "card"
					? `Pay ${total} and book`
					: method() === "qris"
						? `Book and show QRIS for ${total}`
						: method() === "va"
							? `Book and get a virtual account`
							: `Book and pay ${total} by e-wallet`;
		}

		/* ---------- validation ---------- */
		const rules: { name: string; label: string; check: () => string }[] = [];
		const value = (name: string) => (field(name)?.value ?? "").trim();
		const luhn = (digits: string) => {
			let sum = 0;
			for (let index = 0; index < digits.length; index += 1) {
				let n = Number(digits[digits.length - 1 - index]);
				if (index % 2 === 1) {
					n *= 2;
					if (n > 9) n -= 9;
				}
				sum += n;
			}
			return sum % 10 === 0;
		};
		const phoneOk = (text: string) => /^\+?[\d\s-]{9,17}$/.test(text) && text.replace(/\D/g, "").length >= 9;

		rules.push({ name: "name", label: "Full name", check: () => (value("name").length < 3 ? "Enter the lead traveller's full name." : "") });
		rules.push({
			name: "email",
			label: "Email",
			check: () => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value("email")) ? "Enter an email address like nama@contoh.example." : ""),
		});
		rules.push({
			name: "phone",
			label: "Mobile number",
			check: () => (!phoneOk(value("phone")) ? "Enter a mobile number with country code, for example +62 812 3456 7890." : ""),
		});
		people.forEach((person, index) =>
			rules.push({
				name: `trav-${index}`,
				label: person.label,
				check: () => (value(`trav-${index}`).length < 3 ? `Enter the name of ${person.label.toLowerCase()} as on their ID.` : ""),
			}),
		);
		if (trip.pickup.length) {
			rules.push({ name: "pickupArea", label: "Pickup area", check: () => (!areaSelect.value ? "Choose a pickup area, or the meeting point." : "") });
			rules.push({
				name: "hotel",
				label: "Hotel name",
				check: () => (pickupArea && value("hotel").length < 3 ? "Enter your hotel so the driver can find you." : ""),
			});
		}
		rules.push({
			name: "cardNumber",
			label: "Card number",
			check: () => {
				if (method() !== "card") return "";
				const digits = value("cardNumber").replace(/\D/g, "");
				return digits.length < 13 ? "Enter the full card number." : !luhn(digits) ? "This card number doesn't look right. Check the digits." : "";
			},
		});
		rules.push({
			name: "cardExp",
			label: "Expiry",
			check: () => {
				if (method() !== "card") return "";
				const match = /^(\d{2})\/(\d{2})$/.exec(value("cardExp"));
				if (!match) return "Enter the expiry as MM/YY.";
				const month = Number(match[1]);
				const year = 2000 + Number(match[2]);
				if (month < 1 || month > 12) return "The month must be between 01 and 12.";
				const now = new Date();
				return year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1) ? "This card has expired." : "";
			},
		});
		rules.push({
			name: "cardCvc",
			label: "Security code",
			check: () => (method() === "card" && !/^\d{3,4}$/.test(value("cardCvc")) ? "Enter the 3 or 4 digit code on the back of the card." : ""),
		});
		rules.push({
			name: "cardName",
			label: "Name on card",
			check: () => (method() === "card" && value("cardName").length < 3 ? "Enter the name as printed on the card." : ""),
		});
		rules.push({
			name: "walletPhone",
			label: "E-wallet number",
			check: () => (method() === "ewallet" && !phoneOk(value("walletPhone")) ? "Enter the phone number registered to your e-wallet." : ""),
		});
		rules.push({
			name: "terms",
			label: "Booking terms",
			check: () => (!(field("terms") as HTMLInputElement).checked ? "Tick the box to confirm you've read the terms." : ""),
		});

		function showError(name: string, message: string): void {
			const input = field(name) as HTMLElement | null;
			const id = input?.id ?? name;
			const error = document.getElementById(`${id}-err`);
			if (error) error.textContent = message;
			if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
		}

		for (const rule of rules) {
			const input = field(rule.name);
			input?.addEventListener("blur", () => {
				if (input.getAttribute("aria-invalid") === "true" || input.value) showError(rule.name, rule.check());
			});
			input?.addEventListener("input", () => {
				if (input.getAttribute("aria-invalid") === "true") showError(rule.name, rule.check());
			});
			input?.addEventListener("change", () => {
				if (input.getAttribute("aria-invalid") === "true") showError(rule.name, rule.check());
			});
		}

		const summaryBox = document.querySelector<HTMLElement>("[data-error-summary]")!;
		form.addEventListener("submit", (event) => {
			event.preventDefault();
			const failures = rules.map((rule) => ({ rule, message: rule.check() })).filter((entry) => entry.message);
			for (const rule of rules) showError(rule.name, "");
			for (const failure of failures) showError(failure.rule.name, failure.message);
			if (failures.length) {
				summaryBox.hidden = false;
				document.querySelector("[data-error-title]")!.textContent =
					failures.length === 1 ? "One thing to fix before you book" : `${failures.length} things to fix before you book`;
				document.querySelector("[data-error-list]")!.innerHTML = failures
					.map(
						(failure) => `<li><a href="#${(field(failure.rule.name) as HTMLElement | null)?.id ?? failure.rule.name}">${escapeHtml(failure.message)}</a></li>`,
					)
					.join("");
				summaryBox.focus();
				return;
			}
			summaryBox.hidden = true;

			const fresh = dayState(trip, draft.date).slots.find((item) => item.time === draft.slot);
			if (!fresh || fresh.seatsLeft < draft.party.adult + draft.party.child) {
				summaryBox.hidden = false;
				document.querySelector("[data-error-title]")!.textContent = "This departure just filled up";
				document.querySelector("[data-error-list]")!.innerHTML = `<li><a href="${trip.url}#availability">Choose another date or time</a></li>`;
				summaryBox.focus();
				return;
			}

			submit.classList.add("is-busy");
			submit.setAttribute("aria-disabled", "true");
			submit.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>Confirming with ${escapeHtml(trip.operatorName)}</span>`;

			const price = totals();
			const pay = method();
			const bank = form.querySelector<HTMLInputElement>('input[name="bank"]:checked')?.value ?? "BCA";
			const wallet = form.querySelector<HTMLInputElement>('input[name="wallet"]:checked')?.value ?? "GoPay";
			const ref = `JLJ-${draft.date.slice(2).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
			const vaPrefix: Record<string, string> = { BCA: "39012", Mandiri: "89608", BNI: "98820", BRI: "26215", Permata: "86011" };
			const payment =
				pay === "card"
					? { method: "card", label: "Card", detail: `Card ending ${value("cardNumber").replace(/\D/g, "").slice(-4)}` }
					: pay === "va"
						? {
								method: "va",
								label: `${bank} virtual account`,
								detail: `${vaPrefix[bank] ?? "88000"}${value("phone").replace(/\D/g, "").slice(-8).padStart(8, "0")}`,
							}
						: pay === "qris"
							? { method: "qris", label: "QRIS", detail: "Scan within 15 minutes" }
							: { method: "ewallet", label: wallet, detail: `Payment request sent to ${value("walletPhone")}` };

			const booking: Booking = {
				...draft,
				pickupArea: pickupArea?.area ?? null,
				ref,
				createdAt: new Date().toISOString(),
				total: price.total,
				lines: price.lines,
				lead: { name: value("name"), email: value("email"), phone: value("phone"), country: value("country") },
				travellers: people.map((_, index) => value(`trav-${index}`)),
				hotel: pickupArea ? value("hotel") : "",
				requests: value("requests"),
				payment,
			};
			window.setTimeout(() => {
				writeJson(KEYS.booking, booking);
				localStorage.removeItem(KEYS.draft);
				location.href = href("/checkout/confirmation/");
			}, 1100);
		});

		syncPickup();
		renderSummary();
	}
}
