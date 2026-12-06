/** Tracking lookup: validates the number, renders the timeline, map position and proof of delivery. */
import { href } from "@showcase/seo";
import { HUB_BY_CODE } from "../data/hubs";
import { NUMBER_PATTERN, normaliseNumber, SHIPMENTS, STATUS_LABEL, type Shipment, type TrackStatus } from "../data/tracking";
import { icon } from "../lib/icons";
import { escapeHtml } from "./ui";

const form = document.querySelector<HTMLFormElement>("[data-track-form]");
const result = document.querySelector<HTMLElement>("[data-result]");

const ZONE: Record<string, string> = { "+07:00": "WIB", "+08:00": "WITA", "+09:00": "WIT" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO time in the local time of the place it happened, for example "Fri 4 Dec, 22:15 WIB". */
function localTime(iso: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}).*([+-]\d{2}:\d{2})$/.exec(iso);
	if (!match) return iso;
	const [, y, m, d, hh, mm, offset] = match;
	const weekday = DAYS[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()];
	return `${weekday} ${Number(d)} ${MONTHS[Number(m) - 1]} ${y}, ${hh}:${mm} ${ZONE[offset!] ?? offset}`;
}

function longDate(date: string): string {
	const [y, m, d] = date.split("-").map(Number);
	const weekday = DAYS[new Date(Date.UTC(y!, m! - 1, d)).getUTCDay()];
	return `${weekday} ${d} ${MONTHS[m! - 1]} ${y}`;
}

const TONE: Partial<Record<TrackStatus, string>> = { delivered: "chip--green", exception: "chip--red", "out-for-delivery": "chip--signal", "in-transit": "chip--signal" };

function show(view: "idle" | "invalid" | "unknown" | "found"): void {
	for (const el of result!.querySelectorAll<HTMLElement>("[data-view]")) el.hidden = el.dataset.view !== view;
}

function placeMarker(shipment: Shipment): void {
	const svg = result!.querySelector<SVGSVGElement>(".track-map");
	if (!svg) return;
	for (const route of svg.querySelectorAll<SVGGElement>("[data-route]")) {
		route.setAttribute("display", route.dataset.route === shipment.number ? "inline" : "none");
	}
	const group = svg.querySelector<SVGGElement>(`[data-route="${shipment.number}"]`);
	const path = group?.querySelector<SVGPathElement>(".t-path");
	const done = group?.querySelector<SVGPathElement>(".t-done");
	const here = svg.querySelector<SVGGElement>("[data-here]");
	if (!path || !done || !here) return;
	const length = path.getTotalLength();
	const covered = length * shipment.progress;
	done.style.strokeDasharray = `${covered} ${length}`;
	const point = path.getPointAtLength(covered);
	here.setAttribute("transform", `translate(${point.x} ${point.y})`);
	here.setAttribute("visibility", "visible");
	/* Zoom the map to the route with some margin so short truck runs are readable. */
	const box = path.getBBox();
	const pad = Math.max(60, Math.max(box.width, box.height) * 0.25);
	const width = Math.max(box.width + pad * 2, 480);
	const height = Math.max(box.height + pad * 2, width * 0.42);
	const cx = box.x + box.width / 2;
	const cy = box.y + box.height / 2;
	svg.setAttribute("viewBox", `${cx - width / 2} ${cy - height / 2} ${width} ${height}`);
	const scale = width / 1000;
	here.querySelector(".t-here-dot")?.setAttribute("r", String(Math.max(4, 7 * scale * 1.6)));
	here.querySelector(".t-here-pulse")?.setAttribute("r", String(Math.max(6, 10 * scale * 1.6)));
}

function render(shipment: Shipment): void {
	const set = (key: string, value: string, html = false) => {
		const el = result!.querySelector<HTMLElement>(`[data-f="${key}"]`);
		if (!el) return;
		if (html) el.innerHTML = value;
		else el.textContent = value;
	};
	const latest = shipment.events[shipment.events.length - 1]!;
	set("service", shipment.service);
	set("number", shipment.number);
	const chip = result!.querySelector<HTMLElement>('[data-f="status"]')!;
	chip.className = `chip ${TONE[shipment.status] ?? ""}`;
	chip.textContent = STATUS_LABEL[shipment.status];
	const code = (place: Shipment["origin"]) => (HUB_BY_CODE[place.hub].city === place.city ? place.hub : place.city.slice(0, 3).toUpperCase());
	set("fromCode", code(shipment.origin));
	set("toCode", code(shipment.destination));
	set("from", shipment.origin.city);
	set("to", shipment.destination.city);
	const bar = result!.querySelector<HTMLElement>("[data-progress]")!;
	bar.setAttribute("aria-valuenow", String(Math.round(shipment.progress * 100)));
	bar.style.setProperty("--p", "0%");
	requestAnimationFrame(() => requestAnimationFrame(() => bar.style.setProperty("--p", `${Math.round(shipment.progress * 100)}%`)));
	const alert = result!.querySelector<HTMLElement>('[data-f="exception"]')!;
	alert.hidden = !shipment.exception;
	alert.innerHTML = shipment.exception ? `${icon("warning", 20)}<span>${escapeHtml(shipment.exception)}</span>` : "";
	set("eta", shipment.status === "delivered" ? `Delivered ${longDate(shipment.pod!.at.slice(0, 10))}` : longDate(shipment.eta));
	set("weight", `${shipment.pieces} ${shipment.pieces === 1 ? "unit" : "pieces"}, ${shipment.weight}`);
	set("shipper", shipment.shipper);
	set("consignee", shipment.consignee);
	set("reference", shipment.reference);
	set(
		"here",
		shipment.status === "delivered"
			? `Delivered in ${shipment.destination.city}`
			: shipment.status === "booked"
				? `Waiting for pickup in ${latest.location}`
				: `Last seen: ${latest.location}, ${localTime(latest.at)}`,
	);
	const items = [...shipment.events].reverse();
	result!.querySelector<HTMLElement>("[data-timeline]")!.innerHTML = items
		.map((event, index) => {
			const classes = [index === 0 ? "is-latest" : "", event.status === "exception" ? "is-exception" : "", event.status === "delivered" ? "is-delivered" : ""].filter(Boolean).join(" ");
			return `<li class="${classes}"><span class="t-dot" aria-hidden="true"></span><time class="t-time" datetime="${event.at}">${localTime(event.at)}</time><span class="t-title">${escapeHtml(event.title)}</span><span class="t-loc">${icon("pin", 14)}${escapeHtml(event.location)}</span>${event.detail ? `<span class="t-detail">${escapeHtml(event.detail)}</span>` : ""}</li>`;
		})
		.join("");
	const pod = result!.querySelector<HTMLElement>("[data-pod]")!;
	pod.hidden = !shipment.pod;
	if (shipment.pod) {
		const p = shipment.pod;
		result!.querySelector<HTMLElement>("[data-pod-list]")!.innerHTML = `
			<div><dt>Received by</dt><dd><span class="signature" aria-hidden="true">${escapeHtml(p.receivedBy)}</span>${escapeHtml(p.receivedBy)}, ${escapeHtml(p.role)}</dd></div>
			<div><dt>Signed at</dt><dd class="mono">${localTime(p.at)}</dd></div>
			<div><dt>Pieces</dt><dd>${escapeHtml(p.pieces)}</dd></div>
			<div><dt>Condition</dt><dd>${escapeHtml(p.condition)}</dd></div>
			<div><dt>Documents</dt><dd>${escapeHtml(p.note)}</dd></div>`;
	}
	show("found");
	placeMarker(shipment);
}

function lookup(raw: string, updateUrl = true): void {
	if (!result) return;
	const value = raw.trim();
	for (const button of document.querySelectorAll<HTMLElement>("[data-sample]")) button.setAttribute("aria-pressed", String(button.dataset.sample === normaliseNumber(value)));
	if (!value) {
		show("idle");
		return;
	}
	const number = normaliseNumber(value);
	if (updateUrl) history.replaceState(null, "", `${href("/track/")}?n=${encodeURIComponent(number)}`);
	for (const echo of result.querySelectorAll<HTMLElement>("[data-echo]")) echo.textContent = value.toUpperCase();
	if (!NUMBER_PATTERN.test(number)) {
		show("invalid");
		return;
	}
	const shipment = SHIPMENTS.find((item) => item.number === number);
	if (!shipment) {
		for (const echo of result.querySelectorAll<HTMLElement>("[data-echo]")) echo.textContent = number;
		show("unknown");
		return;
	}
	render(shipment);
}

if (form && result) {
	const input = form.querySelector<HTMLInputElement>("input")!;
	form.addEventListener("submit", (event) => {
		event.preventDefault();
		if (!input.value.trim()) {
			input.focus();
			show("idle");
			return;
		}
		lookup(input.value);
		result.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
	});
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-sample]")) {
		button.setAttribute("aria-pressed", "false");
		button.addEventListener("click", () => {
			input.value = button.dataset.sample ?? "";
			lookup(input.value);
		});
	}
	const initial = new URLSearchParams(location.search).get("n");
	if (initial) {
		input.value = initial;
		lookup(initial, false);
	}
}
