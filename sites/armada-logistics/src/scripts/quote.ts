/**
 * The multi-step quote tool: keeps the QuoteInput in step with the form,
 * renders package rows and the live estimate, validates each step and saves
 * the finished quote for the confirmation page.
 */
import { formatRupiah, href } from "@showcase/seo";
import { HUB_BY_CODE } from "../data/hubs";
import { CITY_BY_ID } from "../data/network";
import type { ModeKey } from "../data/types";
import { icon } from "../lib/icons";
import {
	availability,
	cityLabel,
	CONTAINERS,
	daysLabel,
	emptyInput,
	estimate,
	formatNumber,
	MODE_BY_KEY,
	palletsFrom,
	pieceVolumetric,
	quoteReference,
	TRUCKS,
	type Estimate,
	type QuoteInput,
} from "../lib/pricing";
import { saveQuote, type SavedQuote } from "../lib/quote-store";
import { escapeHtml } from "./ui";
import { validateField } from "./forms";

const DRAFT_KEY = "armada:quote:draft";
const form = document.querySelector<HTMLFormElement>("[data-quote-form]");

const MODE_ICON: Record<ModeKey, Parameters<typeof icon>[0]> = {
	"sea-lcl": "boxes",
	"sea-fcl": "container",
	"truck-ltl": "package",
	"truck-ftl": "truck",
	air: "plane",
};

/** Which issue fields belong to which step. */
const STEP_FIELDS: Record<number, (field: string) => boolean> = {
	1: (field) => ["origin", "destination", "mode"].includes(field),
	2: (field) => field.startsWith("packages") || ["containerCount", "containerWeight", "truckCount", "truckWeight", "commodity", "dgClass"].includes(field),
	3: (field) => field === "declaredValue",
};

if (form) {
	let state: QuoteInput = emptyInput();
	let step = 1;
	let reached = 1;
	/** Steps whose errors are visible (after a Continue attempt). */
	const shown = new Set<number>();
	/** Fields the visitor has left at least once. */
	const touched = new Set<string>();

	const $ = <T extends Element>(selector: string) => form.querySelector<T>(selector);
	const origin = $<HTMLSelectElement>("#q-origin")!;
	const destination = $<HTMLSelectElement>("#q-destination")!;
	const rows = $<HTMLElement>("[data-rows]")!;
	const measuresEl = $<HTMLElement>("[data-measures]")!;
	const basisEl = $<HTMLElement>("[data-basis]")!;
	const declaredWrap = $<HTMLElement>("[data-declared]")!;
	const declared = $<HTMLInputElement>("#q-value")!;
	const dgClassWrap = $<HTMLElement>("[data-dg-class]")!;
	const estimateEls = Array.from(document.querySelectorAll<HTMLElement>("[data-estimate]"));
	const barTotal = document.querySelector<HTMLElement>("[data-bar-total]");
	const barLabel = document.querySelector<HTMLElement>("[data-bar-label]");
	const stepButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-stepper] [data-goto]"));

	/* ---------- state from URL or draft ---------- */
	const params = new URLSearchParams(location.search);
	const fromUrl = params.has("from") || params.has("to") || params.has("mode");
	if (fromUrl) {
		const mode = params.get("mode") as ModeKey | null;
		if (params.get("from") && CITY_BY_ID[params.get("from")!]) state.origin = params.get("from")!;
		if (params.get("to") && CITY_BY_ID[params.get("to")!]) state.destination = params.get("to")!;
		if (mode && MODE_BY_KEY[mode]) state.mode = mode;
		const kg = Number(params.get("kg"));
		const cbm = Number(params.get("cbm"));
		if (kg > 0 || cbm > 0) {
			state.packages = [palletsFrom(kg, cbm)];
			state.containerWeight = Math.min(21_700, Math.round(kg));
			state.truckWeight = Math.round(kg);
		}
	} else {
		try {
			const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as QuoteInput | null;
			if (draft && Array.isArray(draft.packages)) state = { ...state, ...draft, addons: { ...state.addons, ...draft.addons } };
		} catch {
			/* a corrupt draft is simply ignored */
		}
	}

	/* ---------- form <-> state ---------- */
	const num = (value: string) => {
		const parsed = Number(value.replace(",", "."));
		return Number.isFinite(parsed) ? parsed : 0;
	};

	function renderRows(): void {
		rows.innerHTML = state.packages
			.map((line, index) => {
				const cell = (key: "qty" | "length" | "width" | "height" | "weight", label: string, mode: string, step: string) =>
					`<div class="field"><label for="p${index}-${key}">${label}</label><input class="input input--mono" id="p${index}-${key}" data-pkg="${index}" data-key="${key}" type="number" inputmode="${mode}" min="${key === "qty" ? 1 : 0}" step="${step}" value="${line[key] || ""}" aria-describedby="p${index}-err"></div>`;
				return `<div class="pkg" data-row="${index}">
					<div class="pkg-head"><span class="pkg-n mono">Line ${String(index + 1).padStart(2, "0")}</span>
					<button type="button" class="pkg-remove" data-remove="${index}" ${state.packages.length === 1 ? "disabled" : ""} aria-label="Remove package line ${index + 1}">${icon("trash", 16)} Remove</button></div>
					${cell("qty", "Pieces", "numeric", "1")}
					${cell("length", "Length cm", "decimal", "any")}
					${cell("width", "Width cm", "decimal", "any")}
					${cell("height", "Height cm", "decimal", "any")}
					${cell("weight", "Kg per piece", "decimal", "any")}
					<p class="pkg-out" data-out="${index}"></p>
					<p class="error pkg-errors" id="p${index}-err" data-error-for="packages.${index}" aria-live="polite"></p>
				</div>`;
			})
			.join("");
		updateRowOutputs();
	}

	function updateRowOutputs(): void {
		const divisor = state.mode ? MODE_BY_KEY[state.mode as ModeKey].divisor : null;
		state.packages.forEach((line, index) => {
			const out = rows.querySelector<HTMLElement>(`[data-out="${index}"]`);
			if (!out) return;
			const qty = Math.max(0, Math.floor(line.qty || 0));
			const cbm = (line.length * line.width * line.height * qty) / 1_000_000;
			const parts = [`<span>Volume <b>${formatNumber(cbm, 3)} CBM</b></span>`, `<span>Actual <b>${formatNumber(qty * (line.weight || 0), 1)} kg</b></span>`];
			if (divisor) parts.push(`<span>Volumetric <b>${formatNumber(qty * pieceVolumetric(line, divisor), 1)} kg</b> (÷ ${divisor})</span>`);
			out.innerHTML = parts.join("");
		});
	}

	function writeForm(): void {
		origin.value = state.origin;
		destination.value = state.destination;
		for (const radio of form!.querySelectorAll<HTMLInputElement>("input[name=mode]")) radio.checked = radio.value === state.mode;
		for (const radio of form!.querySelectorAll<HTMLInputElement>("input[name=container]")) radio.checked = radio.value === state.container;
		for (const radio of form!.querySelectorAll<HTMLInputElement>("input[name=truck]")) radio.checked = radio.value === state.truck;
		$<HTMLInputElement>("#q-ccount")!.value = String(state.containerCount || "");
		$<HTMLInputElement>("#q-cweight")!.value = state.containerWeight ? String(state.containerWeight) : "";
		$<HTMLInputElement>("#q-tcount")!.value = String(state.truckCount || "");
		$<HTMLInputElement>("#q-tweight")!.value = state.truckWeight ? String(state.truckWeight) : "";
		$<HTMLInputElement>("#q-commodity")!.value = state.commodity;
		for (const radio of form!.querySelectorAll<HTMLInputElement>("input[name=dg]")) radio.checked = radio.value === (state.dg ? "yes" : "no");
		$<HTMLSelectElement>("#q-dgclass")!.value = state.dgClass;
		for (const key of Object.keys(state.addons) as (keyof QuoteInput["addons"])[]) {
			const box = form!.querySelector<HTMLInputElement>(`input[name=${key}]`);
			if (box) box.checked = state.addons[key];
		}
		declared.value = state.declaredValue ? new Intl.NumberFormat("id-ID").format(state.declaredValue) : "";
		renderRows();
	}

	function readForm(): void {
		state.origin = origin.value;
		state.destination = destination.value;
		state.mode = (form!.querySelector<HTMLInputElement>("input[name=mode]:checked")?.value ?? "") as QuoteInput["mode"];
		state.container = (form!.querySelector<HTMLInputElement>("input[name=container]:checked")?.value ?? "20gp") as QuoteInput["container"];
		state.truck = (form!.querySelector<HTMLInputElement>("input[name=truck]:checked")?.value ?? "cdd") as QuoteInput["truck"];
		state.containerCount = num($<HTMLInputElement>("#q-ccount")!.value);
		state.containerWeight = num($<HTMLInputElement>("#q-cweight")!.value);
		state.truckCount = num($<HTMLInputElement>("#q-tcount")!.value);
		state.truckWeight = num($<HTMLInputElement>("#q-tweight")!.value);
		state.commodity = $<HTMLInputElement>("#q-commodity")!.value;
		state.dg = form!.querySelector<HTMLInputElement>("input[name=dg]:checked")?.value === "yes";
		state.dgClass = $<HTMLSelectElement>("#q-dgclass")!.value;
		for (const key of Object.keys(state.addons) as (keyof QuoteInput["addons"])[]) {
			state.addons[key] = Boolean(form!.querySelector<HTMLInputElement>(`input[name=${key}]`)?.checked);
		}
		state.declaredValue = Number(declared.value.replace(/\D/g, "")) || 0;
		for (const input of rows.querySelectorAll<HTMLInputElement>("[data-pkg]")) {
			const line = state.packages[Number(input.dataset.pkg)];
			if (line) line[input.dataset.key as "qty"] = num(input.value);
		}
	}

	/* ---------- dependent UI ---------- */
	function syncModes(): void {
		const avail = availability(state.origin, state.destination);
		const quoteFor = (mode: ModeKey) => (avail[mode].ok && state.origin && state.destination ? estimate({ ...state, mode }) : undefined);
		for (const card of form!.querySelectorAll<HTMLElement>("[data-mode-card]")) {
			const mode = card.dataset.modeCard as ModeKey;
			const input = card.querySelector<HTMLInputElement>("input")!;
			const ok = avail[mode].ok;
			input.disabled = !ok;
			card.querySelector<HTMLElement>("[data-mode-why]")!.textContent = ok ? "" : avail[mode].reason ?? "";
			const transit = quoteFor(mode)?.transit;
			card.querySelector<HTMLElement>("[data-mode-transit]")!.textContent = ok && transit && state.origin && state.destination ? `${daysLabel(transit)} on this lane` : "";
		}
		if (state.mode && !avail[state.mode as ModeKey].ok) {
			state.mode = "";
			for (const radio of form!.querySelectorAll<HTMLInputElement>("input[name=mode]")) radio.checked = false;
		}
		const hint = $<HTMLElement>("[data-route-hint]")!;
		const a = CITY_BY_ID[state.origin];
		const b = CITY_BY_ID[state.destination];
		hint.textContent =
			a && b && a.id !== b.id
				? `${a.name} is served from the ${HUB_BY_CODE[a.hub].city} hub (${HUB_BY_CODE[a.hub].port}), ${b.name} from the ${HUB_BY_CODE[b.hub].city} hub (${HUB_BY_CODE[b.hub].port}).`
				: "Each city is served from its nearest hub. Trucking covers Java and Bali; other islands go by sea or air.";
	}

	function syncCargo(): void {
		const mode = state.mode as ModeKey | "";
		const kind = mode === "sea-fcl" ? "fcl" : mode === "truck-ftl" ? "ftl" : "packages";
		for (const block of form!.querySelectorAll<HTMLElement>("[data-cargo]")) block.hidden = block.dataset.cargo !== kind;
		const info = mode ? MODE_BY_KEY[mode] : undefined;
		basisEl.textContent = info
			? `${info.basis}. ${info.minimum}.${info.maxPiece ? ` Largest piece ${formatNumber(info.maxPiece.length)} x ${formatNumber(info.maxPiece.width)} x ${formatNumber(info.maxPiece.height)} cm and ${formatNumber(info.maxPiece.weight)} kg.` : ""}`
			: "Choose a mode first to see how this cargo is charged.";
		dgClassWrap.hidden = !state.dg;
		declaredWrap.hidden = !state.addons.insurance;
		const truck = info?.family === "truck";
		for (const door of form!.querySelectorAll<HTMLElement>("[data-door]")) {
			door.hidden = truck;
		}
		$<HTMLElement>("[data-door-note]")!.hidden = !truck;
		const packingName = $<HTMLElement>("[data-packing-name]")!;
		const packingDesc = $<HTMLElement>("[data-packing-desc]")!;
		if (mode === "sea-fcl") {
			packingName.textContent = "Lashing and dunnage";
			packingDesc.textContent = "Straps, airbags and timber to secure cargo inside each container, Rp 600.000 per container.";
		} else if (mode === "truck-ftl") {
			packingName.textContent = "Stretch wrap and corner protection";
			packingDesc.textContent = "Pallets wrapped and corner boards fitted before loading, Rp 400.000 per truck.";
		} else {
			packingName.textContent = "Wooden crating";
			packingDesc.textContent = "Fumigated timber crates built to your package sizes, Rp 450.000 per CBM, minimum Rp 250.000.";
		}
	}

	function measuresHtml(quote: Estimate): string {
		const mode = state.mode as ModeKey | "";
		if (!mode || mode === "sea-fcl" || mode === "truck-ftl") return "";
		const m = quote.measures;
		if (!m.pieces) return "";
		const info = MODE_BY_KEY[mode];
		const cells: [string, string, boolean?][] = [
			["Pieces", formatNumber(m.pieces)],
			["Actual weight", `${formatNumber(m.actualKg, 1)} kg`],
			["Volume", `${formatNumber(m.volumeCbm, 3)} CBM`],
		];
		let explain = "";
		if (mode === "sea-lcl") {
			cells.push(["Gross tonnes", `${formatNumber(m.actualKg / 1000, 3)} t`]);
			cells.push(["Charged W/M", formatNumber(m.wm, 2), true]);
			const raw = Math.max(m.volumeCbm, m.actualKg / 1000);
			explain = `W/M is the greater of ${formatNumber(m.volumeCbm, 3)} CBM and ${formatNumber(m.actualKg / 1000, 3)} tonnes, rounded up to 0.01${raw < 1 ? ", then raised to the 1 W/M minimum" : ""}.`;
		} else {
			cells.push([`Volumetric (÷ ${info.divisor})`, `${formatNumber(m.volumetricKg, 1)} kg`]);
			cells.push(["Chargeable weight", `${formatNumber(m.chargeableKg, m.chargeableKg % 1 ? 1 : 0)} kg`, true]);
			const greater = m.volumetricKg > m.actualKg ? "volumetric" : "actual";
			const minimum = mode === "air" ? 10 : 50;
			const raw = Math.max(m.actualKg, m.volumetricKg);
			explain = `Chargeable weight is the greater of actual ${formatNumber(m.actualKg, 1)} kg and volumetric ${formatNumber(m.volumetricKg, 1)} kg, so the ${greater} weight applies${raw < minimum ? `, raised to the ${minimum} kg minimum` : mode === "air" ? ", rounded up to the next 0.5 kg" : ", rounded up to the next kg"}.`;
		}
		return `<dl class="m-grid">${cells.map(([label, value, charge]) => `<div class="m-cell${charge ? " is-charge" : ""}"><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
			<p class="m-explain">${icon("info", 16)}<span>${explain}</span></p>`;
	}

	/* ---------- estimate rendering ---------- */
	const ROUTE_ART = `<svg viewBox="0 0 240 80" aria-hidden="true"><path d="M20 60 C 80 10, 160 10, 220 40" fill="none" stroke="#FF6A13" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/><circle cx="20" cy="60" r="6" fill="#0B1F33" stroke="#FF6A13" stroke-width="2"/><circle cx="220" cy="40" r="6" fill="#0B1F33" stroke="#A9B8C7" stroke-width="2"/></svg>`;

	function estimateHtml(quote: Estimate): string {
		const a = CITY_BY_ID[state.origin];
		const b = CITY_BY_ID[state.destination];
		if (!a || !b || !state.mode) {
			return `<div class="est-empty">${ROUTE_ART}<p>Choose an origin, a destination and a mode to see the price build up line by line.</p></div>`;
		}
		const mode = MODE_BY_KEY[state.mode as ModeKey];
		const route = `<div class="est-route"><span class="est-code">${HUB_BY_CODE[a.hub].code}<small>${escapeHtml(a.name)}</small></span><span class="est-line">${icon(MODE_ICON[mode.key], 18)}</span><span class="est-code est-code--to">${HUB_BY_CODE[b.hub].code}<small>${escapeHtml(b.name)}</small></span></div>`;
		if (!quote.routeOk) {
			const issue = quote.issues[0]?.message ?? "This mode does not run on this lane";
			return `${route}<p class="est-issue">${icon("warning", 18)}<span>${escapeHtml(issue)}</span></p>`;
		}
		const m = quote.measures;
		const basis: [string, string, boolean?][] = [["Mode", mode.short]];
		if (state.mode === "air" || state.mode === "truck-ltl") {
			basis.push(["Actual", `${formatNumber(m.actualKg, 1)} kg`], ["Volumetric", `${formatNumber(m.volumetricKg, 1)} kg`], ["Chargeable", `${formatNumber(m.chargeableKg, m.chargeableKg % 1 ? 1 : 0)} kg`, true]);
		} else if (state.mode === "sea-lcl") {
			basis.push(["Volume", `${formatNumber(m.volumeCbm, 2)} CBM`], ["Weight", `${formatNumber(m.actualKg / 1000, 2)} t`], ["Charged", `${formatNumber(m.wm, 2)} W/M`, true]);
		} else if (state.mode === "sea-fcl") {
			const ctr = CONTAINERS.find((item) => item.id === state.container)!;
			basis.push(["Container", ctr.label], ["Count", formatNumber(Math.max(1, state.containerCount || 1))], ["Per box", `${formatNumber(state.containerWeight || 0)} kg`, true]);
		} else {
			const truck = TRUCKS.find((item) => item.id === state.truck)!;
			basis.push(["Truck", truck.label], ["Count", formatNumber(Math.max(1, state.truckCount || 1))], ["Road", `${formatNumber(quote.roadKm ?? 0)} km`, true]);
		}
		const basisHtml = `<dl class="est-basis">${basis.map(([label, value, charge]) => `<div${charge ? ' class="is-charge"' : ""}><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>`;

		const groups: [string, typeof quote.lines][] = [
			["Freight", quote.lines.filter((line) => line.group === "freight")],
			["Surcharges", quote.lines.filter((line) => line.group === "surcharge")],
			["Add-ons", quote.lines.filter((line) => line.group === "addon")],
		];
		const pending = !quote.ok;
		const linesHtml = `<table class="est-lines"><caption class="visually-hidden">Price lines</caption>${groups
			.filter(([, lines]) => lines.length)
			.map(
				([name, lines]) =>
					`<tbody><tr class="est-group"><th colspan="2" scope="colgroup">${name}</th></tr>${lines
						.map((line) => `<tr><th scope="row">${escapeHtml(line.label)}<small>${escapeHtml(line.detail)}${line.taxable ? "" : ", no PPN"}</small></th><td>${formatRupiah(line.amount)}</td></tr>`)
						.join("")}</tbody>`,
			)
			.join("")}</table>`;
		const sum = `<dl class="est-sum"><div><dt>Subtotal</dt><dd>${formatRupiah(quote.subtotal)}</dd></div><div><dt>PPN 11% on ${formatRupiah(quote.ppnBase)}</dt><dd>${formatRupiah(quote.ppn)}</dd></div></dl>`;
		const total = `<div class="est-total" data-total><span>${pending ? "Running total, cargo details pending" : "Total including PPN"}</span><strong>${formatRupiah(quote.total)}</strong></div>`;
		const transit = quote.transit
			? `<div class="est-transit">${icon("clock", 20)}<strong>${daysLabel(quote.transit)}</strong><span>${escapeHtml(quote.transitBasis)}</span></div>`
			: "";
		const notes = quote.notes.length ? `<ul class="est-notes">${quote.notes.map((note) => `<li>${icon("info", 16)}<span>${escapeHtml(note)}</span></li>`).join("")}</ul>` : "";
		const issues = pending && shown.size ? `<p class="est-issue">${icon("warning", 18)}<span>${quote.issues.length === 1 ? "One detail" : `${quote.issues.length} details`} still needed before this becomes a firm estimate.</span></p>` : "";
		return `${route}${basisHtml}${quote.lines.length ? linesHtml + sum + total : `<p class="est-valid">Enter the cargo to price this lane.</p>`}${transit}${notes}${issues}<p class="est-valid">Published rates valid to 31 March 2027. Fuel and bunker surcharges are reviewed monthly.</p>`;
	}

	let lastTotal = -1;
	function render(): void {
		const quote = estimate(state);
		const html = estimateHtml(quote);
		for (const el of estimateEls) el.innerHTML = html;
		if (quote.total !== lastTotal && quote.total > 0) {
			for (const el of document.querySelectorAll<HTMLElement>("[data-total]")) el.classList.add("is-flash");
		}
		lastTotal = quote.total;
		measuresEl.innerHTML = measuresHtml(quote);
		if (barTotal && barLabel) {
			if (quote.routeOk && quote.total > 0) {
				barTotal.textContent = formatRupiah(quote.total);
				barLabel.textContent = quote.transit ? `Incl. PPN, ${daysLabel(quote.transit)}` : "Incl. PPN";
			} else {
				barTotal.textContent = !state.origin || !state.destination ? "Choose a route" : !quote.routeOk ? "Not on this lane" : "Add cargo details";
				barLabel.textContent = "Estimate";
			}
		}
		showIssues(quote);
		try {
			localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
		} catch {
			/* storage full or blocked: the tool still works without a draft */
		}
	}

	/* ---------- errors ---------- */
	function setError(field: string, message: string): void {
		const slot = form!.querySelector<HTMLElement>(`[data-error-for="${CSS.escape(field)}"]`);
		if (slot) slot.innerHTML = message ? `${icon("alert", 16)}<span>${escapeHtml(message)}</span>` : "";
	}

	function showIssues(quote: Estimate): void {
		const messages = new Map<string, string[]>();
		for (const issue of quote.issues) {
			const stepOf = Number(Object.entries(STEP_FIELDS).find(([, test]) => test(issue.field))?.[0] ?? 0);
			const rowField = /^packages\.(\d+)\./.exec(issue.field);
			const slot = rowField ? `packages.${rowField[1]}` : issue.field;
			const visible = shown.has(stepOf) || touched.has(issue.field) || (rowField && touched.has(issue.field));
			if (!visible) continue;
			messages.set(slot, [...(messages.get(slot) ?? []), issue.message]);
		}
		for (const slot of form!.querySelectorAll<HTMLElement>("[data-error-for]")) {
			const field = slot.dataset.errorFor!;
			if (["name", "company", "email", "phone", "ready"].includes(field)) continue;
			const list = messages.get(field);
			setError(field, list ? [...new Set(list)].join(". ") : "");
		}
		for (const input of rows.querySelectorAll<HTMLInputElement>("[data-pkg]")) {
			const field = `packages.${input.dataset.pkg}.${input.dataset.key}`;
			const bad = quote.issues.some((issue) => issue.field === field) && (shown.has(2) || touched.has(field));
			input.setAttribute("aria-invalid", String(bad));
		}
		const named: Record<string, string> = { origin: "#q-origin", destination: "#q-destination", containerCount: "#q-ccount", containerWeight: "#q-cweight", truckCount: "#q-tcount", truckWeight: "#q-tweight", commodity: "#q-commodity", dgClass: "#q-dgclass", declaredValue: "#q-value" };
		for (const [field, selector] of Object.entries(named)) {
			const el = form!.querySelector<HTMLElement>(selector);
			if (el) el.setAttribute("aria-invalid", String(messages.has(field)));
		}
	}

	/* ---------- steps ---------- */
	function goTo(target: number, focus = true): void {
		step = target;
		reached = Math.max(reached, target);
		for (const fieldset of form!.querySelectorAll<HTMLFieldSetElement>("[data-step]")) fieldset.hidden = Number(fieldset.dataset.step) !== target;
		stepButtons.forEach((button, index) => {
			const n = index + 1;
			button.disabled = n > reached;
			button.classList.toggle("is-done", n < target || (n < reached && n !== target));
			if (n === target) button.setAttribute("aria-current", "step");
			else button.removeAttribute("aria-current");
		});
		if (focus) {
			const heading = form!.querySelector<HTMLElement>(`[data-step="${target}"] h2`);
			heading?.setAttribute("tabindex", "-1");
			heading?.focus({ preventScroll: true });
			const top = document.querySelector(".tool")!.getBoundingClientRect().top + window.scrollY - 90;
			if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
		}
	}

	function stepIssues(n: number): string[] {
		const quote = estimate(state);
		return quote.issues.filter((issue) => STEP_FIELDS[n]?.(issue.field)).map((issue) => issue.field);
	}

	function focusFirst(fields: string[]): void {
		const field = fields[0];
		if (!field) return;
		const row = /^packages\.(\d+)\.(\w+)$/.exec(field);
		const selector = row
			? `#p${row[1]}-${row[2]}`
			: ({ origin: "#q-origin", destination: "#q-destination", mode: "input[name=mode]:not(:disabled)", containerCount: "#q-ccount", containerWeight: "#q-cweight", truckCount: "#q-tcount", truckWeight: "#q-tweight", commodity: "#q-commodity", dgClass: "#q-dgclass", declaredValue: "#q-value" } as Record<string, string>)[field];
		if (selector) form!.querySelector<HTMLElement>(selector)?.focus();
	}

	function tryAdvance(): void {
		shown.add(step);
		const fields = stepIssues(step);
		render();
		if (fields.length) {
			focusFirst(fields);
			return;
		}
		goTo(step + 1);
	}

	const contactFields = () => Array.from(form!.querySelectorAll<HTMLInputElement>("[data-step='4'] input[required]"));

	function contactError(field: HTMLInputElement, message: string): void {
		field.setAttribute("aria-invalid", String(Boolean(message)));
		setError(field.name, message);
	}

	/* ---------- events ---------- */
	form.addEventListener("input", (event) => {
		const target = event.target as HTMLInputElement;
		if (target === declared) {
			const digits = declared.value.replace(/\D/g, "");
			declared.value = digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "";
		}
		if (target.closest("[data-step='4']")) {
			if (target.getAttribute("aria-invalid") === "true") contactError(target, validateField(target));
			return;
		}
		readForm();
		if (target.dataset.pkg !== undefined) updateRowOutputs();
		render();
	});

	form.addEventListener("change", (event) => {
		const target = event.target as HTMLInputElement | HTMLSelectElement;
		if (target.closest("[data-step='4']")) return;
		readForm();
		if (target === origin || target === destination || target.name === "mode") {
			syncModes();
			if (target.name === "mode") renderRows();
		}
		syncCargo();
		render();
	});

	form.addEventListener(
		"blur",
		(event) => {
			const target = event.target;
			if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
			if (target.closest("[data-step='4']")) {
				if (target.required && target.value) contactError(target as HTMLInputElement, validateField(target));
				return;
			}
			const key = target.dataset.pkg !== undefined ? `packages.${target.dataset.pkg}.${target.dataset.key}` : target.name;
			if (key && target.value) {
				touched.add(key);
				render();
			}
		},
		true,
	);

	form.addEventListener("click", (event) => {
		const el = event.target as HTMLElement;
		if (el.closest("[data-next]")) tryAdvance();
		if (el.closest("[data-prev]")) goTo(step - 1);
		if (el.closest("[data-swap]")) {
			[state.origin, state.destination] = [state.destination, state.origin];
			origin.value = state.origin;
			destination.value = state.destination;
			syncModes();
			syncCargo();
			render();
		}
		if (el.closest("[data-add-row]")) {
			readForm();
			state.packages.push({ qty: 1, length: 0, width: 0, height: 0, weight: 0 });
			renderRows();
			render();
			rows.querySelector<HTMLInputElement>(`#p${state.packages.length - 1}-length`)?.focus();
		}
		const remove = el.closest<HTMLElement>("[data-remove]");
		if (remove) {
			readForm();
			state.packages.splice(Number(remove.dataset.remove), 1);
			renderRows();
			render();
			rows.querySelector<HTMLInputElement>("[data-pkg]")?.focus();
		}
		if (el.closest("[data-sample]")) {
			state = {
				...emptyInput(),
				origin: "jakarta",
				destination: "makassar",
				mode: "air",
				packages: [
					{ qty: 4, length: 60, width: 50, height: 40, weight: 18 },
					{ qty: 2, length: 80, width: 60, height: 50, weight: 32 },
				],
				commodity: "Spare parts for packaging machines",
				declaredValue: 85_000_000,
				addons: { insurance: true, packing: false, customs: false, pickup: true, delivery: true },
			};
			writeForm();
			syncModes();
			syncCargo();
			render();
			reached = 3;
			goTo(2);
		}
	});

	for (const button of stepButtons) {
		button.addEventListener("click", () => {
			const target = Number(button.dataset.goto);
			if (target > reached) return;
			if (target > step) {
				for (let n = step; n < target; n += 1) {
					shown.add(n);
					const fields = stepIssues(n);
					if (fields.length) {
						goTo(n);
						render();
						focusFirst(fields);
						return;
					}
				}
			}
			goTo(target);
		});
	}

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		readForm();
		for (const n of [1, 2, 3]) {
			shown.add(n);
			const fields = stepIssues(n);
			if (fields.length) {
				render();
				goTo(n);
				focusFirst(fields);
				return;
			}
		}
		let first: HTMLInputElement | undefined;
		let count = 0;
		for (const field of contactFields()) {
			const message = validateField(field);
			contactError(field, message);
			if (message) {
				count += 1;
				first ??= field;
			}
		}
		const summary = form.querySelector<HTMLElement>("[data-form-summary]")!;
		summary.hidden = count === 0;
		summary.innerHTML = count ? `${icon("alert", 18)}<span>${count === 1 ? "One field needs" : `${count} fields need`} attention.</span>` : "";
		if (first) {
			first.focus();
			return;
		}
		const quote = estimate(state);
		const data = new FormData(form);
		const a = CITY_BY_ID[state.origin]!;
		const b = CITY_BY_ID[state.destination]!;
		const saved: SavedQuote = {
			ref: quoteReference(),
			createdAt: new Date().toISOString(),
			input: structuredClone(state),
			origin: cityLabel(a),
			destination: cityLabel(b),
			originHub: a.hub,
			destinationHub: b.hub,
			mode: MODE_BY_KEY[state.mode as ModeKey].label,
			lines: quote.lines,
			measures: quote.measures,
			subtotal: quote.subtotal,
			ppnBase: quote.ppnBase,
			ppn: quote.ppn,
			total: quote.total,
			transit: quote.transit,
			transitBasis: quote.transitBasis,
			notes: quote.notes,
			roadKm: quote.roadKm,
			contact: {
				name: String(data.get("name") ?? "").trim(),
				company: String(data.get("company") ?? "").trim(),
				email: String(data.get("email") ?? "").trim(),
				phone: String(data.get("phone") ?? "").trim(),
				ready: String(data.get("ready") ?? ""),
				notes: String(data.get("notes") ?? "").trim(),
			},
		};
		const button = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
		button.disabled = true;
		button.innerHTML = `<span class="spinner" aria-hidden="true"></span> Saving quote`;
		saveQuote(saved);
		localStorage.removeItem(DRAFT_KEY);
		window.setTimeout(() => location.assign(href(`/quote/confirmation/?ref=${saved.ref}`)), 500);
	});

	/* ---------- start ---------- */
	writeForm();
	syncModes();
	syncCargo();
	render();
	if (fromUrl && state.origin && state.destination && state.mode && availability(state.origin, state.destination)[state.mode as ModeKey].ok) {
		reached = 2;
		goTo(2, false);
	} else {
		goTo(1, false);
	}
}
