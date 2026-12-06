/** Renders a saved quote as a printable quotation, or a sample when none is saved. */
import { formatRupiah } from "@showcase/seo";
import { HUB_BY_CODE } from "../data/hubs";
import { CITY_BY_ID } from "../data/network";
import type { ModeKey } from "../data/types";
import { cityLabel, CONTAINERS, daysLabel, emptyInput, estimate, formatNumber, MODE_BY_KEY, quoteReference, TRUCKS } from "../lib/pricing";
import { loadQuotes, saveQuote, type SavedQuote } from "../lib/quote-store";
import { escapeHtml, toast } from "./ui";

const root = document.querySelector<HTMLElement>(".conf-state");

const dateLong = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

function sampleQuote(): SavedQuote {
	const input = {
		...emptyInput(),
		origin: "surabaya",
		destination: "makassar",
		mode: "sea-lcl" as const,
		packages: [
			{ qty: 4, length: 120, width: 100, height: 150, weight: 420 },
			{ qty: 2, length: 120, width: 80, height: 110, weight: 260 },
		],
		commodity: "Bottled water and packaged snacks on pallets",
		declaredValue: 120_000_000,
		addons: { insurance: true, packing: false, customs: false, pickup: true, delivery: true },
	};
	const quote = estimate(input);
	const a = CITY_BY_ID[input.origin]!;
	const b = CITY_BY_ID[input.destination]!;
	return {
		ref: quoteReference(new Date("2026-12-06T10:00:00+07:00")),
		createdAt: "2026-12-06T10:00:00+07:00",
		input,
		origin: cityLabel(a),
		destination: cityLabel(b),
		originHub: a.hub,
		destinationHub: b.hub,
		mode: MODE_BY_KEY["sea-lcl"].label,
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
			name: "Rina Kusumawardani",
			company: "PT Segar Jaya Distribusi",
			email: "rina.k@segarjaya.example",
			phone: "0812 3456 7890",
			ready: "2026-12-09",
			notes: "Loading dock open 08:00 to 16:00, forklift on site",
		},
	};
}

const row = (label: string, value: string) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;

function render(quote: SavedQuote): void {
	if (!root) return;
	const $ = (selector: string) => root.querySelector<HTMLElement>(selector)!;
	const validUntil = new Date(new Date(quote.createdAt).getTime() + 14 * 86_400_000).toISOString();
	const mode = quote.input.mode as ModeKey;
	const info = MODE_BY_KEY[mode];
	const heading = $("[data-title]");
	heading.innerHTML = `Quote <span class="mono">${escapeHtml(quote.ref)}</span> is ready`;
	$("[data-banner-body]").before(heading);
	$("[data-banner-body]").textContent = `${quote.origin} to ${quote.destination}, ${info.short}: ${formatRupiah(quote.total)} including PPN${quote.transit ? `, ${daysLabel(quote.transit)}` : ""}. Quote the reference when you book.`;
	$("[data-ref]").textContent = quote.ref;
	$("[data-dates]").textContent = `Issued ${dateLong(quote.createdAt)}, valid until ${dateLong(validUntil)}`;
	const c = quote.contact;
	$("[data-customer]").innerHTML = [
		row("Name", escapeHtml(c.name)),
		row("Company", escapeHtml(c.company)),
		row("Email", escapeHtml(c.email)),
		row("Phone", escapeHtml(c.phone)),
		c.notes ? row("Notes", escapeHtml(c.notes)) : "",
	].join("");
	const from = HUB_BY_CODE[quote.originHub];
	const to = HUB_BY_CODE[quote.destinationHub];
	$("[data-next-hub]").innerHTML = `<div class="hub-card"><span class="mono">${from.code} origin hub desk</span><strong>${escapeHtml(from.name)}</strong><a href="tel:${from.telephone.replace(/\s/g, "")}">${from.telephone}</a><a href="mailto:${from.email}">${from.email}</a><span>${escapeHtml(from.hours)}</span></div>`;
	const portLine = info.family === "truck" ? `${formatNumber(quote.roadKm ?? 0)} km by road` : `${from.code} ${info.family === "air" ? from.airport : from.port} to ${to.code} ${info.family === "air" ? to.airport : to.port}`;
	$("[data-route]").innerHTML = [
		row("From", escapeHtml(quote.origin)),
		row("To", escapeHtml(quote.destination)),
		row("Service", escapeHtml(quote.mode)),
		row("Via", escapeHtml(portLine)),
		row("Cargo ready", c.ready ? dateLong(`${c.ready}T08:00:00+07:00`) : "To be confirmed"),
		row("Transit", quote.transit ? `${daysLabel(quote.transit)}<br><span class="basis">${escapeHtml(quote.transitBasis)}</span>` : "On request"),
	].join("");

	const input = quote.input;
	let cargo = "";
	if (mode === "sea-fcl") {
		const ctr = CONTAINERS.find((item) => item.id === input.container)!;
		cargo = `<dl>${row("Containers", `${input.containerCount} x ${ctr.label}`)}${row("Weight per box", `${formatNumber(input.containerWeight)} kg`)}${row("Goods", escapeHtml(input.commodity))}</dl>`;
	} else if (mode === "truck-ftl") {
		const truck = TRUCKS.find((item) => item.id === input.truck)!;
		cargo = `<dl>${row("Trucks", `${input.truckCount} x ${truck.label}`)}${row("Total weight", `${formatNumber(input.truckWeight)} kg`)}${row("Goods", escapeHtml(input.commodity))}</dl>`;
	} else {
		const m = quote.measures;
		const charged =
			mode === "sea-lcl"
				? `${formatNumber(m.wm, 2)} W/M (${formatNumber(m.volumeCbm, 3)} CBM, ${formatNumber(m.actualKg / 1000, 3)} t)`
				: `${formatNumber(m.chargeableKg, m.chargeableKg % 1 ? 1 : 0)} kg (actual ${formatNumber(m.actualKg, 1)} kg, volumetric ${formatNumber(m.volumetricKg, 1)} kg at ÷ ${info.divisor})`;
		cargo = `<div class="doc-table-wrap"><table><caption class="visually-hidden">Packages</caption><thead><tr><th scope="col">Pieces</th><th scope="col">Dimensions (cm)</th><th scope="col" class="num">Kg per piece</th><th scope="col" class="num">CBM</th></tr></thead><tbody>${input.packages
			.map(
				(line) =>
					`<tr><td class="num" style="text-align:left">${line.qty}</td><td class="num" style="text-align:left">${formatNumber(line.length)} x ${formatNumber(line.width)} x ${formatNumber(line.height)}</td><td class="num">${formatNumber(line.weight, 1)}</td><td class="num">${formatNumber((line.qty * line.length * line.width * line.height) / 1_000_000, 3)}</td></tr>`,
			)
			.join("")}</tbody></table></div><dl style="margin-top:0.75rem">${row("Goods", escapeHtml(input.commodity))}${row("Charged on", charged)}</dl>`;
	}
	if (input.dg) cargo += `<dl style="margin-top:0.5rem">${row("Dangerous goods", `Class ${escapeHtml(input.dgClass)}, MSDS and DG declaration required`)}</dl>`;
	$("[data-cargo]").innerHTML = cargo;

	const table = $("[data-charges]");
	const groups = [
		["Freight", quote.lines.filter((line) => line.group === "freight")],
		["Surcharges", quote.lines.filter((line) => line.group === "surcharge")],
		["Add-ons", quote.lines.filter((line) => line.group === "addon")],
	] as const;
	table.querySelector("tbody")!.innerHTML = groups
		.filter(([, lines]) => lines.length)
		.map(
			([name, lines]) =>
				`<tr class="group-row"><th colspan="3" scope="colgroup">${name}</th></tr>${lines
					.map((line) => {
						const basis = `${escapeHtml(line.detail)}${line.taxable ? "" : ", no PPN"}`;
						return `<tr><td>${escapeHtml(line.label)}<span class="basis basis-inline">${basis}</span></td><td class="basis col-basis">${basis}</td><td class="num">${formatRupiah(line.amount)}</td></tr>`;
					})
					.join("")}`,
		)
		.join("");
	const foot = (label: string, amount: number, cls = "") => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${label}</th><td class="col-basis"></td><td class="num">${formatRupiah(amount)}</td></tr>`;
	table.querySelector("tfoot")!.innerHTML = [foot("Subtotal", quote.subtotal), foot(`PPN 11% on ${formatRupiah(quote.ppnBase)}`, quote.ppn), foot("Total including PPN", quote.total, "doc-total")].join("");

	const terms = [
		`Published rates valid 1 December 2026 to 31 March 2027; this quotation is valid for 14 days from issue`,
		`The price is confirmed at booking after the cargo is checked against the dimensions and weights above`,
		`PPN 11% applies to freight, surcharges and add-ons; cargo insurance premiums are outside PPN`,
		`Fuel and bunker surcharges are reviewed monthly and follow the rate in force on the sailing, flight or loading date`,
		`Approved accounts pay by virtual account transfer on 30 day terms; new accounts pay by transfer or QRIS before loading`,
		...quote.notes.map((note) => note.replace(/\.$/, "")),
	];
	$("[data-terms]").innerHTML = terms.map((term) => `<li>${escapeHtml(term)}</li>`).join("");

	$("[data-loading]").hidden = true;
	$("[data-empty]").hidden = true;
	$("[data-done]").hidden = false;
	root.dataset.state = "done";
	document.title = `Quote ${quote.ref} | Armada Logistics`;
}

if (root) {
	const ref = new URLSearchParams(location.search).get("ref");
	const quotes = loadQuotes();
	const found = ref ? quotes.find((item) => item.ref === ref) : quotes[0];
	root.querySelector<HTMLElement>("[data-loading]")!.hidden = true;
	if (found) render(found);
	else {
		root.querySelector<HTMLElement>("[data-empty]")!.hidden = false;
		root.dataset.state = "empty";
		if (ref) {
			root.querySelector<HTMLElement>("[data-title]")!.textContent = `Quote ${ref} is not on this device`;
			root.querySelector<HTMLElement>("[data-empty-body]")!.textContent =
				"Quotes are kept only in the browser that created them. Open the quote tool to price the shipment again, or view a sample quote.";
		}
	}
	root.addEventListener("click", (event) => {
		const el = event.target as HTMLElement;
		if (el.closest("[data-sample]")) {
			const sample = sampleQuote();
			saveQuote(sample);
			history.replaceState(null, "", `?ref=${sample.ref}`);
			render(sample);
			root.querySelector<HTMLElement>("[data-title]")?.focus();
		}
		if (el.closest("[data-print]")) window.print();
		if (el.closest("[data-copy]")) {
			const text = root.querySelector("[data-ref]")?.textContent ?? "";
			navigator.clipboard?.writeText(text).then(
				() => toast(`Reference ${text} copied`),
				() => toast(`Reference: ${text}`, "info"),
			);
		}
	});
}
