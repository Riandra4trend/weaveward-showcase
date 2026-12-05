/**
 * The 2D room planner: a top-down SVG of the room in centimetres. Footprints are drawn at true
 * size, dragged with the pointer or moved with the keyboard, rotated in 90 degree steps and
 * checked for overlaps, walls, the door swing and narrow walkways. Saved in localStorage.
 */
import { addToCart, escapeHtml, rupiah } from "../lib/cart";
import { iconSvg } from "../lib/icons";
import { toast } from "./ui";

interface Piece {
	slug: string;
	name: string;
	short: string;
	w: number;
	d: number;
	price: number;
	shape: "sofa" | "daybed" | "round" | "chair" | "rect";
	url: string;
	thumb: string;
	photo: boolean;
	variant?: string;
}

interface Placed {
	id: string;
	slug: string;
	/** Centre of the footprint in cm from the room's top-left corner. */
	x: number;
	y: number;
	rot: 0 | 90 | 180 | 270;
}

interface Plan {
	room: { w: number; d: number };
	gap: number;
	items: Placed[];
}

interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

interface Issue {
	level: "warn" | "bad";
	text: string;
	ids: string[];
	line?: { x1: number; y1: number; x2: number; y2: number; label: string };
}

const KEY = "ruang-planner-v1";
const SVG_NS = "http://www.w3.org/2000/svg";
const DOOR = { width: 80 };

const root = document.querySelector<HTMLElement>("[data-planner]");
const svg = root?.querySelector<SVGSVGElement>("[data-room]");
const piecesData = document.getElementById("planner-pieces")?.textContent;

const DEFAULT_PLAN: Plan = {
	room: { w: 420, d: 360 },
	gap: 60,
	items: [
		{ id: "a", slug: "sora-curved-velvet-sofa", x: 210, y: 60, rot: 0 },
		{ id: "b", slug: "awan-tufted-silk-pouf", x: 200, y: 205, rot: 0 },
		{ id: "c", slug: "senja-velvet-lounge-chair", x: 340, y: 250, rot: 270 },
		{ id: "d", slug: "rimbun-terracotta-planter", x: 360, y: 50, rot: 0 },
	],
};

if (root && svg && piecesData) {
	const pieces: Piece[] = JSON.parse(piecesData);
	const pieceFor = (slug: string) => pieces.find((piece) => piece.slug === slug);

	const load = (): Plan => {
		try {
			const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Plan | null;
			if (saved?.room?.w && Array.isArray(saved.items)) return { ...saved, items: saved.items.filter((item) => pieceFor(item.slug)) };
		} catch {
			/* A damaged save falls back to the starter layout. */
		}
		return structuredClone(DEFAULT_PLAN);
	};

	let plan = load();
	let selected: string | null = null;
	const save = () => localStorage.setItem(KEY, JSON.stringify(plan));

	/* ---------- Geometry ---------- */

	const footprint = (item: Placed) => {
		const piece = pieceFor(item.slug);
		const w = piece?.w ?? 50;
		const d = piece?.d ?? 50;
		return item.rot % 180 === 0 ? { w, d } : { w: d, d: w };
	};

	const box = (item: Placed): Box => {
		const { w, d } = footprint(item);
		return { left: item.x - w / 2, top: item.y - d / 2, right: item.x + w / 2, bottom: item.y + d / 2 };
	};

	const doorBox = (): Box => ({ left: 20, top: plan.room.d - DOOR.width, right: 20 + DOOR.width, bottom: plan.room.d });

	const overlap = (a: Box, b: Box) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

	const checkIssues = (): Issue[] => {
		const issues: Issue[] = [];
		const { w, d } = plan.room;
		const named = (item: Placed) => pieceFor(item.slug)?.short ?? "Piece";
		for (const item of plan.items) {
			const b = box(item);
			if (b.left < -0.5 || b.top < -0.5 || b.right > w + 0.5 || b.bottom > d + 0.5) {
				issues.push({ level: "bad", text: `${named(item)} sticks out past the wall`, ids: [item.id] });
			}
			if (overlap(b, doorBox())) issues.push({ level: "bad", text: `${named(item)} blocks the door swing`, ids: [item.id] });
		}
		for (let i = 0; i < plan.items.length; i += 1) {
			for (let j = i + 1; j < plan.items.length; j += 1) {
				const a = plan.items[i];
				const b = plan.items[j];
				if (!a || !b) continue;
				const A = box(a);
				const B = box(b);
				if (overlap(A, B)) {
					issues.push({ level: "bad", text: `${named(a)} and ${named(b)} overlap`, ids: [a.id, b.id] });
					continue;
				}
				const dx = Math.max(B.left - A.right, A.left - B.right, 0);
				const dy = Math.max(B.top - A.bottom, A.top - B.bottom, 0);
				const facing = (dx > 0 && dy === 0) || (dy > 0 && dx === 0);
				const gap = Math.round(Math.max(dx, dy));
				// Pieces placed together on purpose (a pouf at a sofa) stay under 15 cm; only flag the in-between walkways.
				if (!facing || gap < 15 || gap >= plan.gap) continue;
				let line: Issue["line"];
				if (dx > 0) {
					const y = (Math.max(A.top, B.top) + Math.min(A.bottom, B.bottom)) / 2;
					const x1 = A.right <= B.left ? A.right : B.right;
					line = { x1, y1: y, x2: x1 + dx, y2: y, label: `${gap} cm` };
				} else {
					const x = (Math.max(A.left, B.left) + Math.min(A.right, B.right)) / 2;
					const y1 = A.bottom <= B.top ? A.bottom : B.bottom;
					line = { x1: x, y1, x2: x, y2: y1 + dy, label: `${gap} cm` };
				}
				issues.push({ level: "warn", text: `Only ${gap} cm between ${named(a)} and ${named(b)}; aim for ${plan.gap} cm to walk through`, ids: [a.id, b.id], line });
			}
		}
		return issues;
	};

	/* ---------- Drawing ---------- */

	const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) => {
		const node = document.createElementNS(SVG_NS, tag);
		for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
		parent?.append(node);
		return node;
	};

	const drawShape = (group: SVGGElement, piece: Piece, w: number, d: number) => {
		const r = Math.min(w, d) / 2;
		if (piece.shape === "round") {
			el("ellipse", { class: "body", cx: 0, cy: 0, rx: w / 2, ry: d / 2, "stroke-width": 1.5 }, group);
			el("circle", { class: "detail", cx: 0, cy: 0, r: r * 0.35 }, group);
			return;
		}
		el("rect", { class: "body", x: -w / 2, y: -d / 2, width: w, height: d, rx: Math.min(14, r * 0.5), "stroke-width": 1.5 }, group);
		if (piece.shape === "sofa" || piece.shape === "daybed") {
			const back = Math.min(22, d * 0.24);
			el("rect", { class: "detail", x: -w / 2 + 4, y: -d / 2 + 4, width: w - 8, height: back, rx: 6 }, group);
			const arm = Math.min(18, w * 0.08);
			el("rect", { class: "detail", x: -w / 2 + 4, y: -d / 2 + 4, width: arm, height: d - 8, rx: 6 }, group);
			el("rect", { class: "detail", x: w / 2 - 4 - arm, y: -d / 2 + 4, width: arm, height: d - 8, rx: 6 }, group);
		}
		if (piece.shape === "chair") {
			el("rect", { class: "detail", x: -w / 2 + 5, y: -d / 2 + 4, width: w - 10, height: Math.min(14, d * 0.25), rx: 5 }, group);
		}
	};

	const font = () => Math.max(11, Math.min(plan.room.w, plan.room.d) / 30);

	const render = () => {
		const { w, d } = plan.room;
		const pad = Math.max(36, Math.max(w, d) * 0.08);
		svg.setAttribute("viewBox", `${-pad} ${-pad} ${w + pad * 2} ${d + pad * 2}`);
		svg.replaceChildren();
		const fs = font();

		el("rect", { class: "floor", x: 0, y: 0, width: w, height: d, "stroke-width": 4 }, svg);
		for (let x = 50; x < w; x += 50) el("line", { class: "gridline", x1: x, y1: 0, x2: x, y2: d, "stroke-width": 1 }, svg);
		for (let y = 50; y < d; y += 50) el("line", { class: "gridline", x1: 0, y1: y, x2: w, y2: y, "stroke-width": 1 }, svg);

		const door = doorBox();
		el("line", { class: "door-gap", x1: door.left, y1: d, x2: door.right, y2: d, "stroke-width": 6 }, svg);
		el("path", { class: "door", d: `M${door.left} ${d} L${door.left} ${door.top} A${DOOR.width} ${DOOR.width} 0 0 1 ${door.right} ${d}`, "stroke-width": 1.5 }, svg);
		const doorLabel = el("text", { class: "dim-text", x: door.left + 8, y: door.top + 18, "font-size": fs * 0.8 }, svg);
		doorLabel.textContent = "Door";

		const top = el("text", { class: "dim-text", x: w / 2, y: -pad / 2.4, "text-anchor": "middle", "font-size": fs }, svg);
		top.textContent = `${w} cm`;
		const side = el("text", { class: "dim-text", x: -pad / 2.4, y: d / 2, "text-anchor": "middle", "font-size": fs, transform: `rotate(-90 ${-pad / 2.4} ${d / 2})` }, svg);
		side.textContent = `${d} cm`;

		const issues = checkIssues();
		const level = (id: string) => (issues.some((issue) => issue.level === "bad" && issue.ids.includes(id)) ? "bad" : issues.some((issue) => issue.ids.includes(id)) ? "warn" : "ok");

		for (const item of plan.items) {
			const piece = pieceFor(item.slug);
			if (!piece) continue;
			const group = el("g", {
				class: `item is-${level(item.id)}${item.id === selected ? " is-selected" : ""}`,
				transform: `translate(${item.x} ${item.y})`,
				tabindex: 0,
				role: "button",
				"data-id": item.id,
				"aria-label": `${piece.name}, ${footprint(item).w} by ${footprint(item).d} cm, ${level(item.id) === "ok" ? "clear" : level(item.id) === "warn" ? "tight walkway" : "needs moving"}`,
				"aria-pressed": item.id === selected ? "true" : "false",
			}, svg);
			const inner = el("g", { transform: `rotate(${item.rot})` }, group);
			drawShape(inner, piece, piece.w, piece.d);
			const fp = footprint(item);
			const small = Math.min(fp.w, fp.d) < 70;
			const label = el("text", { class: "label", x: 0, y: small ? 0 : -fs * 0.1, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": small ? fs * 0.75 : fs }, group);
			label.textContent = piece.short;
			if (!small) {
				const sub = el("text", { class: "sub", x: 0, y: fs * 1.05, "text-anchor": "middle", "dominant-baseline": "middle", "font-size": fs * 0.78 }, group);
				sub.textContent = `${fp.w} x ${fp.d}`;
			}
		}

		for (const issue of issues) {
			if (!issue.line) continue;
			const { x1, y1, x2, y2, label } = issue.line;
			el("line", { class: "gap-line", x1, y1, x2, y2, "stroke-width": 2 }, svg);
			const g = el("g", { class: "gap-label", transform: `translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})` }, svg);
			const width = fs * 3.6;
			el("rect", { x: -width / 2, y: -fs * 0.8, width, height: fs * 1.6, rx: fs * 0.8, "stroke-width": 1.5 }, g);
			const t = el("text", { x: 0, y: 0, "text-anchor": "middle", "dominant-baseline": "central", "font-size": fs * 0.82 }, g);
			t.textContent = label;
		}

		renderChecks(issues);
		renderSelected();
		const label = root.querySelector<HTMLElement>("[data-room-label]");
		if (label) label.textContent = `Room ${w} x ${d} cm · ${((w * d) / 10000).toFixed(1)} m²`;
		const empty = root.querySelector<HTMLElement>("[data-planner-empty]");
		if (empty) empty.hidden = plan.items.length > 0;
		const total = plan.items.reduce((sum, item) => sum + (pieceFor(item.slug)?.price ?? 0), 0);
		const totalEl = root.querySelector<HTMLElement>("[data-plan-total]");
		if (totalEl) totalEl.textContent = plan.items.length ? `· ${rupiah(total)}` : "";
		const toBag = root.querySelector<HTMLButtonElement>("[data-plan-to-bag]");
		if (toBag) toBag.disabled = plan.items.length === 0;
	};

	const renderChecks = (issues: Issue[]) => {
		const list = root.querySelector<HTMLElement>("[data-checks]");
		if (!list) return;
		if (!plan.items.length) {
			list.innerHTML = `<li>${iconSvg("info")}<span>Your room is empty. Add a piece to check the walkways.</span></li>`;
			return;
		}
		if (!issues.length) {
			list.innerHTML = `<li>${iconSvg("check")}<span>Everything fits, with at least ${plan.gap} cm to walk between pieces and a clear door swing.</span></li>`;
			return;
		}
		list.innerHTML = issues
			.sort((a, b) => (a.level === b.level ? 0 : a.level === "bad" ? -1 : 1))
			.map((issue) => `<li class="is-${issue.level}">${iconSvg(issue.level === "bad" ? "alert" : "ruler")}<span>${escapeHtml(issue.text)}</span></li>`)
			.join("");
	};

	const renderSelected = () => {
		const panel = root.querySelector<HTMLElement>("[data-selected]");
		if (!panel) return;
		const item = plan.items.find((candidate) => candidate.id === selected);
		const piece = item ? pieceFor(item.slug) : undefined;
		panel.hidden = !item || !piece;
		if (!item || !piece) return;
		const img = panel.querySelector<HTMLImageElement>("[data-sel-img]");
		if (img) {
			img.src = piece.thumb;
			img.classList.toggle("is-photo", piece.photo);
		}
		const name = panel.querySelector<HTMLElement>("[data-sel-name]");
		if (name) name.textContent = piece.name;
		const size = panel.querySelector<HTMLElement>("[data-sel-size]");
		if (size) size.textContent = `${footprint(item).w} x ${footprint(item).d} cm · rotated ${item.rot}° · ${rupiah(piece.price)}`;
	};

	const commit = (focusId?: string) => {
		save();
		render();
		if (focusId) svg.querySelector<SVGGElement>(`[data-id="${CSS.escape(focusId)}"]`)?.focus();
	};

	/* ---------- Actions ---------- */

	const clampInside = (item: Placed) => {
		const { w, d } = footprint(item);
		item.x = Math.round(Math.min(Math.max(item.x, w / 2), Math.max(w / 2, plan.room.w - w / 2)));
		item.y = Math.round(Math.min(Math.max(item.y, d / 2), Math.max(d / 2, plan.room.d - d / 2)));
	};

	const addPiece = (slug: string) => {
		const piece = pieceFor(slug);
		if (!piece) return;
		const id = Math.random().toString(36).slice(2, 8);
		const item: Placed = { id, slug, x: plan.room.w / 2, y: plan.room.d / 2, rot: 0 };
		// Step diagonally until the new piece lands on free floor, if there is any.
		for (let step = 0; step < 12; step += 1) {
			clampInside(item);
			if (!plan.items.some((other) => overlap(box(other), box(item)))) break;
			item.x += 40;
			item.y += 30;
			if (item.x > plan.room.w) item.x = piece.w / 2;
			if (item.y > plan.room.d) item.y = piece.d / 2;
		}
		plan.items.push(item);
		selected = id;
		commit(id);
	};

	const rotateSelected = () => {
		const item = plan.items.find((candidate) => candidate.id === selected);
		if (!item) return;
		item.rot = (((item.rot + 90) % 360) as Placed["rot"]);
		clampInside(item);
		commit(item.id);
	};

	const removeSelected = () => {
		const index = plan.items.findIndex((candidate) => candidate.id === selected);
		if (index < 0) return;
		const [removed] = plan.items.splice(index, 1);
		selected = null;
		commit();
		svg.focus();
		if (removed) toast({ title: `${pieceFor(removed.slug)?.short ?? "Piece"} removed from the plan` });
	};

	for (const button of root.querySelectorAll<HTMLButtonElement>("[data-add-piece]")) {
		button.addEventListener("click", () => addPiece(button.dataset.addPiece ?? ""));
	}
	root.querySelector("[data-rotate]")?.addEventListener("click", rotateSelected);
	root.querySelector("[data-remove]")?.addEventListener("click", removeSelected);
	root.querySelector("[data-duplicate]")?.addEventListener("click", () => {
		const item = plan.items.find((candidate) => candidate.id === selected);
		if (item) addPiece(item.slug);
	});
	root.querySelector("[data-plan-reset]")?.addEventListener("click", () => {
		plan = structuredClone(DEFAULT_PLAN);
		selected = null;
		syncForm();
		commit();
	});
	root.querySelector("[data-plan-clear]")?.addEventListener("click", () => {
		plan.items = [];
		selected = null;
		commit();
	});
	root.querySelector("[data-plan-to-bag]")?.addEventListener("click", () => {
		if (!plan.items.length) return;
		for (const item of plan.items) {
			const piece = pieceFor(item.slug);
			addToCart(item.slug, 1, piece?.variant);
		}
		const cartUrl = document.querySelector<HTMLAnchorElement>("a.bag")?.href ?? "../cart/";
		toast({ title: `${plan.items.length} pieces added to your bag`, body: "Straight from your layout", action: { label: "View bag", href: cartUrl } });
	});

	/* ---------- Room form ---------- */

	const form = root.querySelector<HTMLFormElement>("[data-room-form]");
	const syncForm = () => {
		if (!form) return;
		(form.elements.namedItem("w") as HTMLInputElement).value = String(plan.room.w);
		(form.elements.namedItem("d") as HTMLInputElement).value = String(plan.room.d);
		(form.elements.namedItem("gap") as HTMLSelectElement).value = String(plan.gap);
	};
	form?.addEventListener("input", (event) => {
		const input = event.target as HTMLInputElement;
		if (input.name === "gap") {
			plan.gap = Number(input.value);
			commit();
			return;
		}
		const field = input.closest(".field");
		const value = Number(input.value);
		const valid = input.value !== "" && value >= 200 && value <= 1200;
		field?.classList.toggle("has-error", !valid);
		input.setAttribute("aria-invalid", String(!valid));
		if (!valid) return;
		plan.room = { ...plan.room, [input.name]: Math.round(value) };
		commit();
	});
	form?.addEventListener("submit", (event) => event.preventDefault());

	/* ---------- Pointer dragging ---------- */

	const toRoom = (event: PointerEvent) => {
		const matrix = svg.getScreenCTM();
		if (!matrix) return { x: 0, y: 0 };
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		return { x: point.x, y: point.y };
	};

	let drag: { id: string; dx: number; dy: number; pointer: number; moved: boolean } | null = null;

	svg.addEventListener("pointerdown", (event) => {
		const group = (event.target as Element).closest<SVGGElement>(".item");
		if (!group) {
			if (selected) {
				selected = null;
				render();
			}
			return;
		}
		const item = plan.items.find((candidate) => candidate.id === group.dataset.id);
		if (!item) return;
		const point = toRoom(event);
		drag = { id: item.id, dx: point.x - item.x, dy: point.y - item.y, pointer: event.pointerId, moved: false };
		svg.setPointerCapture(event.pointerId);
		if (selected !== item.id) {
			selected = item.id;
			render();
		}
		svg.querySelector(`[data-id="${CSS.escape(item.id)}"]`)?.classList.add("is-dragging");
	});

	svg.addEventListener("pointermove", (event) => {
		if (!drag || event.pointerId !== drag.pointer) return;
		const item = plan.items.find((candidate) => candidate.id === drag?.id);
		if (!item) return;
		const point = toRoom(event);
		// Snap to 5 cm so measurements read cleanly.
		item.x = Math.round((point.x - drag.dx) / 5) * 5;
		item.y = Math.round((point.y - drag.dy) / 5) * 5;
		drag.moved = true;
		render();
		svg.querySelector(`[data-id="${CSS.escape(item.id)}"]`)?.classList.add("is-dragging");
	});

	const endDrag = (event: PointerEvent) => {
		if (!drag || event.pointerId !== drag.pointer) return;
		const item = plan.items.find((candidate) => candidate.id === drag?.id);
		if (item) clampInside(item);
		drag = null;
		commit(item?.id);
	};
	svg.addEventListener("pointerup", endDrag);
	svg.addEventListener("pointercancel", endDrag);

	/* ---------- Keyboard ---------- */

	svg.addEventListener("focusin", (event) => {
		const group = (event.target as Element).closest<SVGGElement>(".item");
		if (group?.dataset.id && group.dataset.id !== selected) {
			selected = group.dataset.id;
			const id = selected;
			render();
			svg.querySelector<SVGGElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
		}
	});

	svg.addEventListener("keydown", (event) => {
		const item = plan.items.find((candidate) => candidate.id === selected);
		if (!item) return;
		const step = event.shiftKey ? 25 : 5;
		const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
		const move = moves[event.key];
		if (move) {
			event.preventDefault();
			item.x += move[0];
			item.y += move[1];
			clampInside(item);
			commit(item.id);
		} else if (event.key === "r" || event.key === "R") {
			event.preventDefault();
			rotateSelected();
		} else if (event.key === "Delete" || event.key === "Backspace") {
			event.preventDefault();
			removeSelected();
		} else if (event.key === "Escape") {
			selected = null;
			render();
		}
	});

	/* ---------- Start ---------- */

	const requested = new URLSearchParams(location.search).get("add");
	syncForm();
	render();
	if (requested && pieceFor(requested)) {
		addPiece(requested);
		history.replaceState(null, "", location.pathname);
		toast({ title: `${pieceFor(requested)?.name} added to your plan`, body: "Drag it into place" });
	}
}
