/**
 * The booking wizard: six steps whose answers persist in localStorage, so going
 * back (with the Back button, the stepper or the browser) never loses progress.
 * Availability comes from lib/booking, which also blocks double bookings.
 */
import { formatRupiah, href } from "@showcase/seo";
import { CLINICS, type ClinicSlug } from "../data/clinics";
import { canTreat, DENTISTS } from "../data/dentists";
import {
	addDays,
	BOOKING_WINDOW_DAYS,
	clearDraft,
	createBooking,
	type Draft,
	formatDate,
	formatShortDate,
	getReason,
	jakartaNow,
	loadBookings,
	loadDraft,
	nextAvailable,
	type PatientDetails,
	saveDraft,
	slotsForDate,
	toMinutes,
	weekday,
} from "../lib/booking";
import { iconSvg } from "../lib/icons";
import { escapeHtml, toast } from "../lib/ui";
import { ageOn, dobError, emailError, nameError, normalisePhone, phoneError } from "../lib/validate";

const STEPS = ["reason", "clinic", "dentist", "time", "details", "review"] as const;
type Step = (typeof STEPS)[number];

const form = document.querySelector<HTMLFormElement>("[data-wizard]");
if (form) init(form);

function init(form: HTMLFormElement): void {
	const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)!;
	const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector));

	const sections = Object.fromEntries(STEPS.map((step) => [step, $(`[data-step="${step}"]`, form)])) as Record<Step, HTMLElement>;
	const backButton = $<HTMLButtonElement>("[data-back]", form);
	const nextButton = $<HTMLButtonElement>("[data-next-btn]", form);
	const nextLabel = $("[data-next-label]", form);
	const spinner = $("[data-spinner]", form);
	const announce = $("[data-announce]", form);
	const summary = $<HTMLDetailsElement>("[data-summary]");
	const today = jakartaNow().date;

	let draft: Draft = loadDraft();
	let current: Step = "reason";
	let viewMonth = (draft.date ?? today).slice(0, 7);

	/* ---------- prefill from links such as /book/?reason=whitening&clinic=dago ---------- */
	const params = new URLSearchParams(location.search);
	if ([...params.keys()].length) {
		const reason = params.get("reason");
		const clinic = params.get("clinic") as ClinicSlug | null;
		const dentist = params.get("dentist");
		const next: Draft = { patient: draft.patient };
		if (reason && getReason(reason)) next.reason = reason;
		else if (draft.reason) next.reason = draft.reason;
		if (clinic && CLINICS.some((entry) => entry.slug === clinic)) next.clinic = clinic;
		if (dentist && (dentist === "any" || DENTISTS.some((entry) => entry.slug === dentist))) {
			const entry = DENTISTS.find((candidate) => candidate.slug === dentist);
			if (!next.reason && entry) next.reason = entry.treatments[0] ?? "consultation";
			if (!next.clinic && entry) next.clinic = entry.schedule[0]?.clinic;
			next.dentist = dentist;
		}
		const date = params.get("date");
		const time = params.get("time");
		if (next.reason && next.clinic && next.dentist && date && time) {
			const slot = slotsForDate(next.reason, next.clinic, next.dentist, date).find((option) => option.time === time);
			if (slot) {
				next.date = date;
				next.time = time;
				next.assigned = next.dentist === "any" ? slot.dentists[0] : next.dentist;
				viewMonth = date.slice(0, 7);
			}
		}
		draft = next;
		saveDraft(draft);
		history.replaceState(null, "", location.pathname + location.hash);
	}

	/* ---------- helpers ---------- */
	const reasonInfo = () => getReason(draft.reason);
	const clinicInfo = () => CLINICS.find((clinic) => clinic.slug === draft.clinic);
	const dentistName = (slug: string | undefined) => DENTISTS.find((dentist) => dentist.slug === slug)?.name ?? "";

	const persist = () => saveDraft(draft);

	function slotStillValid(): boolean {
		if (!draft.reason || !draft.clinic || !draft.dentist || !draft.date || !draft.time) return false;
		const slot = slotsForDate(draft.reason, draft.clinic, draft.dentist, draft.date).find((option) => option.time === draft.time);
		if (!slot) return false;
		if (draft.assigned && !slot.dentists.includes(draft.assigned)) draft.assigned = slot.dentists[0];
		return true;
	}

	function patientErrors(): Record<string, string> {
		const patient = draft.patient ?? {};
		const errors: Record<string, string> = {
			name: nameError(patient.name ?? ""),
			phone: phoneError(patient.phone ?? ""),
			dob: dobError(patient.dob ?? "", today),
			email: emailError(patient.email ?? ""),
		};
		if (!errors.dob && patient.dob) {
			const age = ageOn(patient.dob, draft.date ?? today);
			if (draft.reason === "childrens-dentistry" && age > 17) {
				errors.dob = "Children's dentistry is for patients aged 17 and under. Go back to step 1 and choose Check-up and scaling instead.";
			} else if (draft.reason === "whitening" && age < 18) {
				errors.dob = "Whitening is only offered from age 18. Go back to step 1 and choose a check-up or consultation instead.";
			}
		}
		if (!errors.phone && draft.date && draft.time) {
			const phone = normalisePhone(patient.phone ?? "").replace(/^(\+62|62)/, "0");
			const minutes = getReason(draft.reason)?.minutes ?? 30;
			const start = toMinutes(draft.time);
			const clash = loadBookings().find(
				(booking) =>
					normalisePhone(booking.patient.phone).replace(/^(\+62|62)/, "0") === phone &&
					booking.date === draft.date &&
					start < toMinutes(booking.time) + booking.minutes &&
					toMinutes(booking.time) < start + minutes,
			);
			if (clash) errors.phone = `This number already has an appointment at ${clash.time} that day (${clash.ref}). Choose another time or cancel that booking first.`;
		}
		return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
	}

	function isComplete(step: Step): boolean {
		switch (step) {
			case "reason":
				return Boolean(reasonInfo());
			case "clinic":
				return Boolean(clinicInfo()) && DENTISTS.some((dentist) => canTreat(dentist, draft.reason ?? "") && dentist.schedule.some((block) => block.clinic === draft.clinic));
			case "dentist":
				return draft.dentist === "any" || DENTISTS.some((dentist) => dentist.slug === draft.dentist && canTreat(dentist, draft.reason ?? "") && dentist.schedule.some((block) => block.clinic === draft.clinic));
			case "time":
				return slotStillValid();
			case "details":
				return Object.keys(patientErrors()).length === 0;
			case "review":
				return false;
		}
	}

	const firstIncomplete = (): Step => STEPS.find((step) => !isComplete(step)) ?? "review";

	/* ---------- invalidation when an earlier answer changes ---------- */
	function setReason(value: string) {
		if (draft.reason === value) return;
		draft.reason = value;
		if (draft.dentist && draft.dentist !== "any" && !DENTISTS.find((dentist) => dentist.slug === draft.dentist && canTreat(dentist, value))) draft.dentist = undefined;
		if (!slotStillValid()) clearTime();
		persist();
	}

	function setClinic(value: ClinicSlug) {
		if (draft.clinic === value) return;
		draft.clinic = value;
		if (draft.dentist && draft.dentist !== "any" && !DENTISTS.find((dentist) => dentist.slug === draft.dentist)?.schedule.some((block) => block.clinic === value)) draft.dentist = undefined;
		if (!slotStillValid()) clearTime();
		persist();
	}

	function setDentist(value: string) {
		if (draft.dentist === value) return;
		draft.dentist = value;
		if (!slotStillValid()) clearTime();
		else if (value !== "any") draft.assigned = value;
		persist();
	}

	function clearTime() {
		draft.date = undefined;
		draft.time = undefined;
		draft.assigned = undefined;
	}

	/* ---------- rendering ---------- */
	function renderStepper() {
		const reachable = STEPS.indexOf(firstIncomplete());
		$$<HTMLLIElement>("[data-step-item]").forEach((item, index) => {
			const step = STEPS[index]!;
			const button = $<HTMLButtonElement>("button", item);
			item.classList.toggle("is-current", step === current);
			item.classList.toggle("is-done", step !== current && index < reachable);
			button.disabled = index > reachable || step === current;
			if (step === current) button.setAttribute("aria-current", "step");
			else button.removeAttribute("aria-current");
			const label = STEPS.indexOf(current) > index || index < reachable ? "completed" : "not started";
			button.setAttribute("aria-label", `Step ${index + 1}, ${$(".stepper-label", button).textContent}${step === current ? ", current" : `, ${label}`}`);
		});
	}

	function renderSummary() {
		const set = (key: string, value: string) => {
			const element = $(`[data-sum="${key}"]`);
			element.textContent = value || (key === "price" ? "Depends on treatment" : "Not chosen yet");
			element.classList.toggle("is-empty", !value);
		};
		const reason = reasonInfo();
		set("reason", reason?.name ?? "");
		set("clinic", clinicInfo()?.name ?? "");
		set("dentist", draft.dentist === "any" ? (draft.assigned ? `${dentistName(draft.assigned)} (first available)` : "First available") : dentistName(draft.dentist));
		set("time", draft.date && draft.time ? `${formatShortDate(draft.date)}, ${draft.time}` : "");
		set("price", reason ? `From ${formatRupiah(reason.priceFrom)}, paid at the clinic` : "");
		$("[data-summary-progress]").textContent = `Step ${STEPS.indexOf(current) + 1} of 6`;
	}

	function renderReason() {
		$$<HTMLInputElement>('input[name="reason"]', form).forEach((input) => (input.checked = input.value === draft.reason));
	}

	function renderClinic() {
		$$<HTMLInputElement>('input[name="clinic"]', form).forEach((input) => {
			input.checked = input.value === draft.clinic;
			const count = DENTISTS.filter((dentist) => canTreat(dentist, draft.reason ?? "") && dentist.schedule.some((block) => block.clinic === input.value)).length;
			const tag = $(`[data-clinic-count="${input.value}"]`, form);
			const label = input.closest("label")!;
			tag.textContent = count ? `${count} ${count === 1 ? "dentist" : "dentists"} for ${reasonInfo()?.short.toLowerCase() ?? "this"}` : "Not offered here";
			input.disabled = count === 0;
			label.classList.toggle("is-disabled", count === 0);
		});
	}

	function nextText(slug: string): string {
		if (!draft.reason || !draft.clinic) return "";
		const slot = nextAvailable(draft.reason, [draft.clinic], slug);
		if (!slot) return "No free times in the next 8 weeks";
		const day = slot.date === today ? "today" : slot.date === addDays(today, 1) ? "tomorrow" : formatShortDate(slot.date);
		return `Next free: ${day}, ${slot.time}`;
	}

	function renderDentist() {
		const reason = reasonInfo();
		$("[data-dentist-intro]", form).textContent = reason && clinicInfo() ? `Dentists who provide ${reason.short.toLowerCase()} at ${clinicInfo()!.area}.` : "";
		$$<HTMLElement>("[data-dentist-option]", form).forEach((option) => {
			const slug = option.dataset.dentistOption!;
			const dentist = DENTISTS.find((entry) => entry.slug === slug)!;
			const visible = canTreat(dentist, draft.reason ?? "") && (option.dataset.dentistClinics ?? "").split(" ").includes(draft.clinic ?? "");
			option.hidden = !visible;
			const input = $<HTMLInputElement>("input", option);
			input.disabled = !visible;
			input.checked = visible && draft.dentist === slug;
			if (visible) $(`[data-next="${slug}"]`, form).textContent = nextText(slug);
		});
		const any = $<HTMLInputElement>('input[name="dentist"][value="any"]', form);
		any.checked = draft.dentist === "any";
		$('[data-next="any"]', form).textContent = nextText("any");
	}

	/* Calendar */
	const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
	const lastDay = addDays(today, BOOKING_WINDOW_DAYS);

	function renderCalendar(focusDate?: string) {
		const body = $("[data-cal-body]", form);
		const [year, month] = viewMonth.split("-").map(Number) as [number, number];
		const first = `${viewMonth}-01`;
		const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
		const lead = (weekday(first) + 6) % 7;
		$("[data-cal-month]", form).textContent = monthFormat.format(new Date(`${first}T00:00:00Z`));
		$<HTMLButtonElement>("[data-cal-prev]", form).disabled = viewMonth <= today.slice(0, 7);
		$<HTMLButtonElement>("[data-cal-next]", form).disabled = viewMonth >= lastDay.slice(0, 7);

		const cells: string[] = [];
		for (let index = 0; index < lead; index += 1) cells.push('<td><span class="day-empty"></span></td>');
		for (let day = 1; day <= daysInMonth; day += 1) {
			const date = `${viewMonth}-${String(day).padStart(2, "0")}`;
			const count = draft.reason && draft.clinic && draft.dentist ? slotsForDate(draft.reason, draft.clinic, draft.dentist, date).length : 0;
			const label = `${formatDate(date)}, ${count ? `${count} free ${count === 1 ? "time" : "times"}` : "no free times"}`;
			const classes = ["day", date === today ? "is-today" : "", count > 0 && count <= 3 ? "is-few" : ""].filter(Boolean).join(" ");
			cells.push(
				`<td><button type="button" class="${classes}" data-date="${date}" aria-label="${label}" aria-pressed="${date === draft.date}" ${count ? "" : "disabled"} tabindex="-1">${day}</button></td>`,
			);
		}
		while (cells.length % 7) cells.push('<td><span class="day-empty"></span></td>');
		const rows: string[] = [];
		for (let index = 0; index < cells.length; index += 7) rows.push(`<tr>${cells.slice(index, index + 7).join("")}</tr>`);
		body.innerHTML = rows.join("");

		const enabled = $$<HTMLButtonElement>(".day:not(:disabled)", body);
		const target = enabled.find((button) => button.dataset.date === (focusDate ?? draft.date)) ?? enabled[0];
		if (target) target.tabIndex = 0;
		if (focusDate && target) target.focus();
		if (!enabled.length) {
			$("[data-slots]", form).innerHTML = `<div class="slots-empty">${iconSvg("calendar", 32)}<p>No free times in ${escapeHtml($("[data-cal-month]", form).textContent ?? "this month")} for this choice. Try the next month${draft.dentist !== "any" ? " or choose First available" : ""}.</p></div>`;
		}
	}

	function renderSlots() {
		const container = $("[data-slots]", form);
		if (!draft.date || !draft.reason || !draft.clinic || !draft.dentist) {
			container.innerHTML = `<div class="slots-empty">${iconSvg("calendar", 32)}<p>Choose a date to see free times.</p></div>`;
			return;
		}
		const slots = slotsForDate(draft.reason, draft.clinic, draft.dentist, draft.date);
		if (!slots.length) {
			container.innerHTML = `<div class="slots-empty">${iconSvg("calendar", 32)}<p>No free times left on ${escapeHtml(formatDate(draft.date))}. Choose another date.</p></div>`;
			return;
		}
		const groups = [
			{ label: "Morning", icon: "sun-low" as const, test: (minutes: number) => minutes < 12 * 60 },
			{ label: "Afternoon", icon: "sun" as const, test: (minutes: number) => minutes >= 12 * 60 && minutes < 17 * 60 },
			{ label: "Evening", icon: "moon" as const, test: (minutes: number) => minutes >= 17 * 60 },
		];
		const showDentist = draft.dentist === "any";
		const html = groups
			.map((group) => {
				const items = slots.filter((slot) => group.test(toMinutes(slot.time)));
				if (!items.length) return "";
				const buttons = items
					.map((slot) => {
						const who = DENTISTS.find((dentist) => dentist.slug === slot.dentists[0]);
						const pressed = slot.time === draft.time;
						const label = `${slot.time}${showDentist && who ? ` with ${who.name}` : ""}`;
						return `<li><button type="button" class="slot" data-time="${slot.time}" aria-pressed="${pressed}" aria-label="${escapeHtml(label)}">${slot.time}${showDentist && who ? `<small>${escapeHtml(who.shortName)}</small>` : ""}</button></li>`;
					})
					.join("");
				return `<div class="slot-group"><h3>${iconSvg(group.icon, 16)}${group.label}</h3><ul class="slot-list" role="list">${buttons}</ul></div>`;
			})
			.join("");
		container.innerHTML = `<p class="slots-date">${escapeHtml(formatDate(draft.date))}</p>${html}`;
	}

	function renderTime(focusDate?: string) {
		const reason = reasonInfo();
		$("[data-time-intro]", form).textContent = `${reason?.label ?? "Appointment"} at ${clinicInfo()?.area ?? ""}${draft.dentist && draft.dentist !== "any" ? ` with ${dentistName(draft.dentist)}` : ", first available dentist"}. Only genuinely free times are shown.`;
		if (!draft.date || draft.date.slice(0, 7) !== viewMonth) {
			if (!draft.date && draft.reason && draft.clinic && draft.dentist) {
				const next = nextAvailable(draft.reason, [draft.clinic], draft.dentist);
				if (next && !focusDate) viewMonth = next.date.slice(0, 7);
			}
		}
		renderCalendar(focusDate);
		if (draft.date && draft.date.slice(0, 7) === viewMonth) renderSlots();
		else if ($$(".day:not(:disabled)", form).length) $("[data-slots]", form).innerHTML = `<div class="slots-empty">${iconSvg("calendar", 32)}<p>Choose a date to see free times.</p></div>`;
	}

	function renderDetails() {
		const patient = draft.patient ?? {};
		const fields: (keyof PatientDetails)[] = ["name", "phone", "dob", "email", "patientNumber", "notes"];
		for (const field of fields) {
			const input = form.elements.namedItem(field) as HTMLInputElement | null;
			if (input && document.activeElement !== input) input.value = String(patient[field] ?? "");
		}
		const kind = patient.kind ?? "new";
		$$<HTMLInputElement>('input[name="kind"]', form).forEach((input) => (input.checked = input.value === kind));
		$('[data-returning-only]', form).hidden = kind !== "returning";
		($<HTMLInputElement>('input[name="reminder"]', form)).checked = patient.reminder ?? true;
		($<HTMLInputElement>("#b-dob", form)).max = today;
	}

	function showFieldErrors(errors: Record<string, string>, only?: string) {
		for (const field of ["name", "phone", "dob", "email"]) {
			if (only && field !== only) continue;
			const input = form.elements.namedItem(field) as HTMLInputElement;
			const slot = document.getElementById(`b-${field}-error`)!;
			slot.textContent = errors[field] ?? "";
			if (errors[field]) input.setAttribute("aria-invalid", "true");
			else input.removeAttribute("aria-invalid");
		}
	}

	function renderReview() {
		const reason = reasonInfo()!;
		const clinic = clinicInfo()!;
		const patient = draft.patient ?? {};
		const dentistLine = draft.dentist === "any" ? `${dentistName(draft.assigned)}<span>First available dentist</span>` : escapeHtml(dentistName(draft.dentist));
		const rows = [
			{ icon: "tooth" as const, label: "Reason", value: `${escapeHtml(reason.name)}<span>${escapeHtml(reason.label)}, from ${formatRupiah(reason.priceFrom)}</span>`, step: "reason" },
			{ icon: "pin" as const, label: "Clinic", value: `${escapeHtml(clinic.name)}<span>${escapeHtml(clinic.address.streetAddress)}, ${escapeHtml(clinic.city)}</span>`, step: "clinic" },
			{ icon: "user" as const, label: "Dentist", value: dentistLine, step: "dentist" },
			{ icon: "calendar" as const, label: "Date and time", value: `${escapeHtml(formatDate(draft.date!))}<span>${draft.time}, about ${reason.minutes} minutes. Please arrive 10 minutes early.</span>`, step: "time" },
			{
				icon: "users" as const,
				label: "Patient",
				value: `${escapeHtml(patient.name ?? "")}<span>${patient.kind === "returning" ? "Returning patient" : "New patient"} · ${escapeHtml(patient.phone ?? "")} · born ${escapeHtml(patient.dob ? formatDate(patient.dob).replace(/^\w+, /, "") : "")}${patient.notes ? ` · Notes: ${escapeHtml(patient.notes)}` : ""}</span>`,
				step: "details",
			},
		];
		$("[data-review]", form).innerHTML = rows
			.map(
				(row) =>
					`<div class="review-row"><span class="icon-tile">${iconSvg(row.icon, 22)}</span><div><dt>${row.label}</dt><dd>${row.value}</dd></div><button type="button" class="change" data-goto="${row.step}" aria-label="Change ${row.label.toLowerCase()}">Change</button></div>`,
			)
			.join("");
	}

	function render(focusHeading = false) {
		STEPS.forEach((step) => (sections[step].hidden = step !== current));
		const index = STEPS.indexOf(current);
		backButton.hidden = index === 0;
		nextLabel.textContent = current === "review" ? "Confirm booking" : current === "details" ? "Review booking" : "Continue";
		if (current === "reason") renderReason();
		if (current === "clinic") renderClinic();
		if (current === "dentist") renderDentist();
		if (current === "time") renderTime();
		if (current === "details") renderDetails();
		if (current === "review") renderReview();
		renderStepper();
		renderSummary();
		$$("[data-error]", form).forEach((element) => (element.textContent = ""));
		if (focusHeading) {
			const heading = $<HTMLElement>("h2", sections[current]);
			heading.focus({ preventScroll: true });
			const top = form.getBoundingClientRect().top + window.scrollY - 96;
			if (window.scrollY > top) window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
			announce.textContent = `Step ${index + 1} of 6: ${heading.textContent}`;
		}
	}

	function go(step: Step, mode: "push" | "replace" | "none" = "push") {
		const limit = STEPS.indexOf(firstIncomplete());
		const target = STEPS.indexOf(step) > limit ? STEPS[limit]! : step;
		const changed = target !== current;
		current = target;
		if (mode === "push" && changed) history.pushState({ step: target }, "", `#${target}`);
		if (mode === "replace" || (mode === "push" && !changed)) history.replaceState({ step: target }, "", `#${target}`);
		render(changed || mode !== "none");
	}

	/* ---------- events ---------- */
	form.addEventListener("change", (event) => {
		const target = event.target as HTMLInputElement;
		if (target.name === "reason") {
			setReason(target.value);
			renderSummary();
			renderStepper();
		}
		if (target.name === "clinic") {
			setClinic(target.value as ClinicSlug);
			renderSummary();
			renderStepper();
		}
		if (target.name === "dentist") {
			setDentist(target.value);
			renderSummary();
			renderStepper();
		}
		if (target.name === "kind") {
			draft.patient = { ...draft.patient, kind: target.value as PatientDetails["kind"] };
			$('[data-returning-only]', form).hidden = target.value !== "returning";
			persist();
		}
		if (target.name === "reminder") {
			draft.patient = { ...draft.patient, reminder: target.checked };
			persist();
		}
	});

	form.addEventListener("input", (event) => {
		const target = event.target as HTMLInputElement;
		if (["name", "phone", "dob", "email", "patientNumber", "notes"].includes(target.name)) {
			draft.patient = { ...draft.patient, [target.name]: target.value };
			persist();
			if (target.hasAttribute("aria-invalid")) showFieldErrors(patientErrors(), target.name);
			renderStepper();
		}
	});

	form.addEventListener(
		"blur",
		(event) => {
			const target = event.target as HTMLInputElement;
			if (["name", "phone", "dob", "email"].includes(target.name) && target.value) showFieldErrors(patientErrors(), target.name);
		},
		true,
	);

	// Double-click or Enter on an option card moves forward, like a native single-choice question.
	form.addEventListener("dblclick", (event) => {
		if ((event.target as HTMLElement).closest(".option-card")) form.requestSubmit();
	});

	form.addEventListener("click", (event) => {
		const target = event.target as HTMLElement;
		const day = target.closest<HTMLButtonElement>(".day");
		if (day && !day.disabled) {
			draft.date = day.dataset.date;
			draft.time = undefined;
			draft.assigned = undefined;
			persist();
			$("[data-conflict]", form).hidden = true;
			$$<HTMLButtonElement>(".day", form).forEach((button) => {
				button.setAttribute("aria-pressed", String(button === day));
				button.tabIndex = button === day ? 0 : -1;
			});
			renderSlots();
			renderSummary();
			renderStepper();
			const firstSlot = $<HTMLButtonElement>(".slot", form);
			if (window.matchMedia("(max-width: 45.99em)").matches && firstSlot) firstSlot.scrollIntoView({ block: "center", behavior: "smooth" });
			return;
		}
		const slot = target.closest<HTMLButtonElement>(".slot");
		if (slot && draft.reason && draft.clinic && draft.dentist && draft.date) {
			const option = slotsForDate(draft.reason, draft.clinic, draft.dentist, draft.date).find((entry) => entry.time === slot.dataset.time);
			if (!option) {
				renderSlots();
				return;
			}
			draft.time = option.time;
			draft.assigned = draft.dentist === "any" ? option.dentists[0] : draft.dentist;
			persist();
			$$<HTMLButtonElement>(".slot", form).forEach((button) => button.setAttribute("aria-pressed", String(button === slot)));
			renderSummary();
			renderStepper();
			announce.textContent = `${draft.time} selected${draft.dentist === "any" ? ` with ${dentistName(draft.assigned)}` : ""}`;
			return;
		}
		const goto = target.closest<HTMLButtonElement>("[data-goto]");
		if (goto) go(goto.dataset.goto as Step);
	});

	document.querySelector("[data-stepper]")?.addEventListener("click", (event) => {
		const goto = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-goto]");
		if (goto && !goto.disabled) go(goto.dataset.goto as Step);
	});

	// Roving focus in the calendar: arrow keys move by day and week.
	form.addEventListener("keydown", (event) => {
		const day = (event.target as HTMLElement).closest<HTMLButtonElement>(".day");
		if (!day) return;
		const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
		if (!(event.key in moves)) return;
		event.preventDefault();
		let date = day.dataset.date!;
		for (let guard = 0; guard < 60; guard += 1) {
			date = addDays(date, moves[event.key]!);
			if (date < today || date > lastDay) return;
			if (date.slice(0, 7) !== viewMonth) {
				viewMonth = date.slice(0, 7);
				renderCalendar(date);
				const found = $<HTMLButtonElement>(`.day[data-date="${date}"]`, form);
				if (found && !found.disabled) return;
				continue;
			}
			const candidate = $<HTMLButtonElement>(`.day[data-date="${date}"]`, form);
			if (candidate && !candidate.disabled) {
				$$<HTMLButtonElement>(".day", form).forEach((button) => (button.tabIndex = -1));
				candidate.tabIndex = 0;
				candidate.focus();
				return;
			}
		}
	});

	$("[data-cal-prev]", form).addEventListener("click", () => {
		const [year, month] = viewMonth.split("-").map(Number) as [number, number];
		viewMonth = new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 7);
		renderCalendar();
		if (draft.date?.slice(0, 7) === viewMonth) renderSlots();
	});

	$("[data-cal-next]", form).addEventListener("click", () => {
		const [year, month] = viewMonth.split("-").map(Number) as [number, number];
		viewMonth = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
		renderCalendar();
		if (draft.date?.slice(0, 7) === viewMonth) renderSlots();
		else if ($$(".day:not(:disabled)", form).length) $("[data-slots]", form).innerHTML = `<div class="slots-empty">${iconSvg("calendar", 32)}<p>Choose a date to see free times.</p></div>`;
	});

	backButton.addEventListener("click", () => {
		const index = STEPS.indexOf(current);
		if (index > 0) go(STEPS[index - 1]!);
	});

	$("[data-reset]").addEventListener("click", () => {
		draft = {};
		clearDraft();
		viewMonth = today.slice(0, 7);
		go("reason", "replace");
		toast("Started a new booking");
	});

	const stepMessages: Record<Step, string> = {
		reason: "Choose a reason for your visit to continue.",
		clinic: "Choose a clinic to continue.",
		dentist: "Choose a dentist, or First available.",
		time: "Choose a date and a free time to continue.",
		details: "",
		review: "",
	};

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		if (current === "details") {
			const errors = patientErrors();
			showFieldErrors(errors);
			$("[data-details-alert]", form).hidden = Object.keys(errors).length === 0;
			const first = ["name", "phone", "dob", "email"].find((field) => errors[field]);
			if (first) {
				(form.elements.namedItem(first) as HTMLElement).focus();
				return;
			}
			go("review");
			return;
		}
		if (current === "review") {
			confirmBooking();
			return;
		}
		if (!isComplete(current)) {
			const slot = $(`[data-error="${current}"]`, form);
			slot.textContent = stepMessages[current];
			announce.textContent = stepMessages[current];
			return;
		}
		go(STEPS[STEPS.indexOf(current) + 1]!);
	});

	function confirmBooking() {
		const alert = $("[data-review-alert]", form);
		const errors = patientErrors();
		if (Object.keys(errors).length) {
			go("details");
			showFieldErrors(errors);
			return;
		}
		nextButton.disabled = true;
		nextButton.dataset.loading = "";
		spinner.hidden = false;
		nextLabel.textContent = "Checking the diary";
		window.setTimeout(() => {
			const reason = reasonInfo()!;
			const patient = draft.patient ?? {};
			const booking = createBooking({
				reason: reason.slug,
				clinic: draft.clinic!,
				dentist: draft.assigned ?? draft.dentist!,
				date: draft.date!,
				time: draft.time!,
				minutes: reason.minutes,
				patient: {
					kind: patient.kind ?? "new",
					name: (patient.name ?? "").trim(),
					phone: (patient.phone ?? "").trim(),
					email: (patient.email ?? "").trim(),
					dob: patient.dob ?? "",
					patientNumber: (patient.patientNumber ?? "").trim(),
					notes: (patient.notes ?? "").trim(),
					reminder: patient.reminder ?? true,
				},
			});
			nextButton.disabled = false;
			delete nextButton.dataset.loading;
			spinner.hidden = true;
			if (!booking) {
				const lost = `${formatShortDate(draft.date!)} at ${draft.time}`;
				clearTime();
				persist();
				alert.hidden = true;
				go("time");
				$("[data-conflict-text]", form).textContent = `Sorry, ${lost} was booked a moment ago. Your other answers are saved; please choose another time.`;
				$("[data-conflict]", form).hidden = false;
				return;
			}
			clearDraft();
			location.href = `${href("/book/confirmation/")}?ref=${encodeURIComponent(booking.ref)}`;
		}, 650);
	}

	window.addEventListener("popstate", () => {
		const step = (location.hash.slice(1) as Step) || "reason";
		go(STEPS.includes(step) ? step : "reason", "none");
	});

	// Another tab may book a slot; refresh what we show.
	window.addEventListener("storage", (event) => {
		if (event.key === "rekah-bookings" && current === "time") renderTime();
	});

	if (window.matchMedia("(max-width: 63.99em)").matches) summary.open = false;

	/* ---------- start ---------- */
	const requested = location.hash.slice(1) as Step;
	const start: Step = STEPS.includes(requested) ? requested : params.get("date") && draft.time ? "details" : firstIncomplete() === "review" ? "review" : draft.reason ? firstIncomplete() : "reason";
	current = "reason";
	go(start, "replace");
	// Do not steal focus on first load.
	(document.activeElement as HTMLElement | null)?.blur();
	announce.textContent = "";
}
