/**
 * The configurator: state, history, the 3D viewer, the 2D placement map, uploads, text, pricing,
 * saved designs, share links and add to bag. Three.js loads only when the browser can run WebGL.
 */
import { formatRupiah } from "@showcase/seo";
import { iconSvg } from "../components/icons";
import { colorById, garmentById, methodById, quote, SIZES, type SizeId, TIERS, ZONES, type ZoneId } from "../data/catalog";
import { graphicById } from "../data/graphics";
import { productBySlug, productDesign } from "../data/products";
import { addLine, type CartLine, readCart, writeCart } from "../lib/cart";
import { type Assets, type Design, decodeDesign, defaultDesign, encodeDesign, type FontId, type Layer, layerId, presetLayer, sanitiseDesign, textLayer, usedZones } from "../lib/design";
import { toast } from "../lib/ui";
import { zoneSize } from "../data/zones";
import { drawZone, loadPrintFonts, measureLayer, onImagesReady, zoneCanvas } from "../scene/prints";
import type { GarmentViewer, View } from "../scene/viewer";

const DRAFT_KEY = "threadform-draft-v1";
const SAVED_KEY = "threadform-designs-v1";
const MAX_LAYERS = 4;
const MAX_SAVED = 12;

const root = document.querySelector<HTMLElement>("[data-configurator]");
if (root) init(root);

interface SavedDesign {
	id: string;
	name: string;
	savedAt: string;
	design: Design;
	assets: Assets;
	thumb: string;
}

function init(root: HTMLElement): void {
	const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
	const $$ = <T extends Element = HTMLElement>(selector: string) => Array.from(root.querySelectorAll<T>(selector));

	/* ---------- state ---------- */

	let design: Design = defaultDesign();
	let assets: Assets = {};
	let zone: ZoneId = "front";
	let selectedId: string | null = null;
	let editingLine: string | null = null;
	let viewer: GarmentViewer | undefined;
	const past: string[] = [];
	const future: string[] = [];
	let pending: string | null = null;

	const params = new URLSearchParams(location.search);
	const fromHash = decodeDesign(location.hash);
	const product = params.get("product") ? productBySlug(params.get("product") ?? "") : undefined;
	const lineId = params.get("line");
	let loadedMessage = "";
	if (fromHash) {
		design = fromHash;
		loadedMessage = "Design loaded from a share link";
	} else if (product) {
		design = productDesign(product);
		loadedMessage = `${product.name} loaded. Make it yours.`;
	} else if (lineId) {
		const line = readCart().find((item) => item.id === lineId && item.kind === "custom");
		const restored = line?.design ? sanitiseDesign(line.design) : null;
		if (line && restored) {
			design = restored;
			assets = line.assets ?? {};
			editingLine = line.id;
			loadedMessage = "Editing the design from your bag";
		}
	} else {
		try {
			const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
			const restored = draft ? sanitiseDesign(draft.design) : null;
			if (restored) {
				design = restored;
				assets = draft.assets ?? {};
			}
		} catch {
			/* A corrupt draft simply starts fresh. */
		}
	}

	const layers = () => design.zones[zone];
	const selected = () => layers().find((layer) => layer.id === selectedId);
	const zoneDims = (z: ZoneId = zone) => zoneSize(design.garment, z);

	let draftTimer = 0;
	const saveDraft = () => {
		clearTimeout(draftTimer);
		draftTimer = window.setTimeout(() => {
			try {
				localStorage.setItem(DRAFT_KEY, JSON.stringify({ design, assets: usedAssets() }));
			} catch {
				try {
					localStorage.setItem(DRAFT_KEY, JSON.stringify({ design, assets: {} }));
				} catch {
					/* Storage unavailable: the design still lives in this tab. */
				}
			}
		}, 400);
	};

	const usedAssets = (): Assets => {
		const used: Assets = {};
		for (const z of ZONES) {
			for (const layer of design.zones[z.id]) {
				if (layer.kind === "upload" && layer.asset && assets[layer.asset]) used[layer.asset] = assets[layer.asset] as string;
			}
		}
		return used;
	};

	/** Keeps every layer's centre inside its zone, for example after switching to a garment with a smaller zone. */
	const clampLayers = () => {
		for (const z of ZONES) {
			const size = zoneDims(z.id);
			for (const layer of design.zones[z.id]) {
				layer.x = Math.max(-size.width / 2, Math.min(size.width / 2, layer.x));
				layer.y = Math.max(-size.height / 2, Math.min(size.height / 2, layer.y));
			}
		}
	};

	const commit = (before: string) => {
		if (before === JSON.stringify(design)) return;
		past.push(before);
		if (past.length > 60) past.shift();
		future.length = 0;
		saveDraft();
		renderHistory();
	};

	/** Applies a mutation; `live` changes (drags, slider input) skip history until the gesture ends. */
	const change = (mutate: () => void, options: { live?: boolean } = {}) => {
		const before = JSON.stringify(design);
		mutate();
		if (options.live) {
			pending ??= before;
			render({ zoneOnly: true });
			return;
		}
		commit(before);
		render();
	};

	const settle = () => {
		if (pending !== null) commit(pending);
		pending = null;
	};

	const restore = (snapshot: string) => {
		design = sanitiseDesign(JSON.parse(snapshot)) ?? design;
		if (!selected()) selectedId = layers().at(-1)?.id ?? null;
		render();
		saveDraft();
	};

	const undo = () => {
		const previous = past.pop();
		if (!previous) return;
		future.push(JSON.stringify(design));
		restore(previous);
		renderHistory();
	};

	const redo = () => {
		const next = future.pop();
		if (!next) return;
		past.push(JSON.stringify(design));
		restore(next);
		renderHistory();
	};

	/* ---------- rendering ---------- */

	const stageLabel = $("[data-stage-label]");
	const mapEl = $("[data-map]");
	const mapCanvas = $<HTMLCanvasElement>("[data-map-canvas]");
	const selectEl = $("[data-select]");
	const totalEl = $("[data-total]");
	let lastTotal = "";

	function render(options: { zoneOnly?: boolean } = {}): void {
		viewer?.setDesign(design, assets, options.zoneOnly ? zone : undefined);
		renderMap();
		renderControls();
		if (options.zoneOnly) return;
		renderStage();
		renderChoices();
		renderLayers();
		renderPrice();
	}

	function renderStage(): void {
		const garment = garmentById(design.garment);
		const color = colorById(design.color);
		if (stageLabel) stageLabel.textContent = `${garment.name}, ${color.name}`;
		$$("[data-poster]").forEach((poster) => {
			poster.hidden = poster.dataset.poster !== design.garment;
			poster.style.setProperty("--tint", color.hex);
		});
	}

	function renderChoices(): void {
		const garment = garmentById(design.garment);
		$$<HTMLInputElement>('input[name="garment"]').forEach((input) => (input.checked = input.value === design.garment));
		const weights = $("[data-weights]");
		if (weights && weights.dataset.garment !== design.garment) {
			weights.dataset.garment = design.garment;
			weights.innerHTML = garment.weights
				.map((w) => `<label class="chip"><input type="radio" name="weight" value="${w.gsm}" />${w.label}<span class="price">${formatRupiah(w.price)}</span></label>`)
				.join("");
		}
		$$<HTMLInputElement>('input[name="weight"]').forEach((input) => (input.checked = Number(input.value) === design.weight));
		const weight = garment.weights.find((w) => w.gsm === design.weight);
		const weightNote = $("[data-weight-note]");
		if (weightNote) weightNote.textContent = weight ? `${weight.feel}. ${garment.details.join(". ")}.` : "";
		$$<HTMLInputElement>('input[name="color"]').forEach((input) => (input.checked = input.value === design.color));
		const colorName = $("[data-color-name]");
		if (colorName) colorName.textContent = colorById(design.color).name;
		$$<HTMLInputElement>('input[name="zone"]').forEach((input) => (input.checked = input.value === zone));
		$$("[data-zone-count]").forEach((node) => {
			const count = design.zones[node.dataset.zoneCount as ZoneId]?.length ?? 0;
			node.textContent = count ? String(count) : "";
		});
		$$<HTMLInputElement>('input[name="method"]').forEach((input) => (input.checked = input.value === design.method));
		$$<HTMLInputElement>("[data-size]").forEach((input) => {
			if (document.activeElement !== input) input.value = String(design.sizes[input.dataset.size as SizeId] ?? 0);
		});
	}

	function layerLabel(layer: Layer): string {
		if (layer.kind === "text") return `“${layer.text || "Text"}”`;
		if (layer.kind === "upload") return "Your upload";
		return graphicById(layer.graphic ?? "")?.name ?? "Graphic";
	}

	function renderLayers(): void {
		const list = $("[data-layers]");
		if (!list) return;
		list.innerHTML = "";
		for (const layer of layers()) {
			const item = document.createElement("div");
			item.className = `cz-layer${layer.id === selectedId ? " is-selected" : ""}`;
			item.setAttribute("role", "listitem");
			const icon = layer.kind === "text" ? "text" : layer.kind === "upload" ? "upload" : "shapes";
			item.innerHTML = `<button type="button" class="cz-layer__pick" aria-pressed="${layer.id === selectedId}">${iconSvg(icon, 16)}<span></span></button><button type="button" class="cz-layer__remove">${iconSvg("close", 16)}<span class="visually-hidden">Remove</span></button>`;
			const label = item.querySelector(".cz-layer__pick span");
			if (label) label.textContent = layerLabel(layer);
			item.querySelector(".cz-layer__pick")?.addEventListener("click", () => {
				selectedId = layer.id;
				render();
			});
			item.querySelector(".cz-layer__remove")?.addEventListener("click", () => removeLayer(layer.id));
			list.append(item);
		}
	}

	function renderMap(): void {
		if (!mapEl || !mapCanvas) return;
		const size = zoneDims();
		const color = colorById(design.color);
		mapEl.style.setProperty("--map-ratio", `${size.width} / ${size.height}`);
		mapEl.style.setProperty("--map-w", `${Math.round(Math.min(300, 340 * (size.width / size.height)))}px`);
		mapEl.style.setProperty("--garment", color.hex);
		mapEl.style.setProperty("--map-ink", color.ink);
		const rect = mapEl.getBoundingClientRect();
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const width = Math.max(1, Math.round(rect.width * dpr));
		const height = Math.max(1, Math.round(rect.height * dpr));
		if (mapCanvas.width !== width || mapCanvas.height !== height) {
			mapCanvas.width = width;
			mapCanvas.height = height;
		}
		const ctx = mapCanvas.getContext("2d");
		if (ctx) drawZone(ctx, layers(), size, assets, color.hex);
		const empty = $("[data-map-empty]");
		if (empty) empty.hidden = layers().length > 0;
		const caption = $("[data-zone-size]");
		const zoneInfo = ZONES.find((z) => z.id === zone);
		if (caption) caption.textContent = `${zoneInfo?.name ?? "Front"} print area, ${size.width} x ${size.height} cm`;
		const layer = selected();
		if (!selectEl) return;
		selectEl.hidden = !layer || !ctx;
		if (!layer || !ctx) return;
		const box = measureLayer(ctx, layer, size, assets);
		const w = Math.max(box.width, 1.2);
		const h = Math.max(box.height, 1.2);
		selectEl.style.width = `${(w / size.width) * 100}%`;
		selectEl.style.height = `${(h / size.height) * 100}%`;
		selectEl.style.left = `${((size.width / 2 + layer.x - w / 2) / size.width) * 100}%`;
		selectEl.style.top = `${((size.height / 2 + layer.y - h / 2) / size.height) * 100}%`;
		selectEl.style.transform = `rotate(${layer.rotation}deg)`;
		const boxButton = $("[data-select-box]");
		if (boxButton) boxButton.textContent = `Selected: ${layerLabel(layer)}, ${Math.round(layer.scale * 100)}%, ${Math.round(layer.rotation)} degrees`;
	}

	function renderControls(): void {
		const layer = selected();
		const controls = $("[data-controls]");
		if (!controls) return;
		controls.hidden = !layer;
		if (!layer) return;
		const textControls = $("[data-text-controls]");
		if (textControls) textControls.hidden = layer.kind !== "text";
		const inkGroup = $("[data-ink-group]");
		if (inkGroup) inkGroup.hidden = layer.kind === "upload";
		const textInput = $<HTMLInputElement>("[data-text-input]");
		if (textInput && document.activeElement !== textInput) textInput.value = layer.text ?? "";
		$$<HTMLInputElement>('input[name="font"]').forEach((input) => (input.checked = input.value === (layer.font ?? "unbounded")));
		$$<HTMLInputElement>('input[name="ink"]').forEach((input) => (input.checked = input.value.toLowerCase() === layer.color.toLowerCase()));
		const set = (name: string, value: number, out: string) => {
			const input = $<HTMLInputElement>(`[data-range="${name}"]`);
			if (input && document.activeElement !== input) input.value = String(value);
			const output = $(`[data-out="${name}"]`);
			if (output) output.textContent = out;
		};
		set("scale", Math.round(layer.scale * 100), `${Math.round(layer.scale * 100)}%`);
		set("rotation", Math.round(layer.rotation), `${Math.round(layer.rotation)}°`);
		set("curve", Math.round(layer.curve ?? 0), String(Math.round(layer.curve ?? 0)));
	}

	function renderPrice(): void {
		const q = quote({ garment: design.garment, weight: design.weight, method: design.method, zones: usedZones(design), sizes: design.sizes });
		const method = methodById(design.method);
		const totalText = formatRupiah(q.total);
		if (totalEl) {
			totalEl.textContent = totalText;
			if (lastTotal && lastTotal !== totalText) {
				totalEl.classList.remove("is-pulsing");
				void totalEl.offsetWidth;
				totalEl.classList.add("is-pulsing");
			}
			lastTotal = totalText;
		}
		const per = $("[data-per]");
		if (per) per.textContent = q.quantity ? `${q.quantity} pc${q.quantity === 1 ? "" : "s"} at ${formatRupiah(q.unit)}${q.xxl ? " + XXL" : ""}` : "Add sizes to see a total";
		const tierLabel = $("[data-tier-label]");
		if (tierLabel) tierLabel.textContent = q.tier.off ? `${q.tier.label}, ${Math.round(q.tier.off * 100)}% off` : `${q.tier.label}, list price`;
		const qtyLabel = $("[data-qty-label]");
		if (qtyLabel) qtyLabel.textContent = `${q.quantity} piece${q.quantity === 1 ? "" : "s"}`;
		$$("[data-tier]").forEach((node) => {
			const index = Number(node.dataset.tier);
			const tier = TIERS[index];
			node.classList.toggle("is-active", tier === q.tier && q.quantity > 0);
			const price = node.querySelector("[data-tier-price]");
			if (price && tier) price.textContent = formatRupiah(Math.round((q.listUnit * (1 - tier.off)) / 500) * 500);
		});
		const meter = $("[data-meter]");
		if (meter) meter.style.width = `${Math.min(100, (q.quantity / 48) * 100)}%`;
		const nextTier = $("[data-next-tier]");
		if (nextTier) {
			nextTier.textContent = q.next
				? `Add ${q.next.needed} more piece${q.next.needed === 1 ? "" : "s"} of this design to reach ${q.next.tier.label}: ${formatRupiah(q.next.unit)} each.`
				: q.quantity >= 48
					? `Top tier reached: you save ${formatRupiah(q.savings)} on this design.`
					: "";
		}
		const warning = $("[data-warning]");
		const buy = $<HTMLButtonElement>("[data-add-to-bag]");
		let message = "";
		if (q.quantity === 0) message = "Add at least one piece in the Sizes step.";
		else if (q.belowMinimum) message = `${method.name} starts at ${method.minimum} pieces per design; you have ${q.quantity}.`;
		if (warning) {
			warning.hidden = !message;
			warning.innerHTML = "";
			if (message) {
				warning.append(document.createRange().createContextualFragment(iconSvg("alert", 18)), message);
				if (q.belowMinimum && q.quantity > 0) {
					const button = document.createElement("button");
					button.type = "button";
					button.textContent = "Switch to DTG";
					button.addEventListener("click", () => change(() => (design.method = "dtg")));
					warning.append(button);
				}
			}
		}
		if (buy) {
			buy.disabled = Boolean(message);
			buy.innerHTML = `${iconSvg("bag", 20)} ${editingLine ? "Update bag" : "Add to bag"}`;
		}
	}

	function renderHistory(): void {
		const undoButton = $<HTMLButtonElement>("[data-undo]");
		const redoButton = $<HTMLButtonElement>("[data-redo]");
		if (undoButton) undoButton.disabled = past.length === 0;
		if (redoButton) redoButton.disabled = future.length === 0;
	}

	/* ---------- tabs ---------- */

	const tabs = $$<HTMLButtonElement>('[role="tab"]');
	const selectTab = (name: string, focus = false) => {
		for (const tab of tabs) {
			const active = tab.dataset.tab === name;
			tab.setAttribute("aria-selected", String(active));
			tab.tabIndex = active ? 0 : -1;
			const panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
			if (panel) panel.hidden = !active;
			if (active && focus) tab.focus();
		}
		$(".cz__panels")?.scrollTo({ top: 0 });
		if (name === "print") requestAnimationFrame(() => renderMap());
	};
	tabs.forEach((tab, index) => {
		tab.addEventListener("click", () => selectTab(tab.dataset.tab ?? "base"));
		tab.addEventListener("keydown", (event) => {
			const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
			const target = keys[event.key];
			if (target === undefined) return;
			event.preventDefault();
			const next = tabs[(target + tabs.length) % tabs.length];
			if (next) selectTab(next.dataset.tab ?? "base", true);
		});
	});
	$$("[data-next]").forEach((button) =>
		button.addEventListener("click", () => {
			selectTab(button.dataset.next ?? "base", true);
			$(".cz__tabs")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
		}),
	);

	/* ---------- choices ---------- */

	root.addEventListener("change", (event) => {
		const input = event.target as HTMLInputElement;
		switch (input.name) {
			case "garment":
				change(() => {
					design.garment = input.value as Design["garment"];
					const garment = garmentById(design.garment);
					if (!garment.weights.some((w) => w.gsm === design.weight)) design.weight = garment.weights[0]?.gsm ?? 240;
					clampLayers();
				});
				break;
			case "weight":
				change(() => (design.weight = Number(input.value)));
				break;
			case "color":
				change(() => (design.color = input.value));
				break;
			case "zone":
				zone = input.value as ZoneId;
				selectedId = layers().at(-1)?.id ?? null;
				setView(ZONES.find((z) => z.id === zone)?.view ?? "front");
				render();
				break;
			case "method":
				change(() => (design.method = input.value as Design["method"]));
				break;
			case "font":
				change(() => {
					const layer = selected();
					if (layer) layer.font = input.value as FontId;
				});
				break;
			case "ink":
				change(() => {
					const layer = selected();
					if (layer) layer.color = input.value;
				});
				break;
		}
	});

	/* ---------- sizes ---------- */

	const setSize = (size: SizeId, value: number) => change(() => (design.sizes[size] = Math.max(0, Math.min(999, Math.round(value) || 0))));
	$$("[data-step]").forEach((button) =>
		button.addEventListener("click", () => {
			const size = button.dataset.step as SizeId;
			setSize(size, (design.sizes[size] ?? 0) + Number(button.dataset.delta));
		}),
	);
	$$<HTMLInputElement>("[data-size]").forEach((input) => {
		input.addEventListener("input", () => {
			const size = input.dataset.size as SizeId;
			change(() => (design.sizes[size] = Math.max(0, Math.min(999, Math.round(Number(input.value)) || 0))), { live: true });
			renderPrice();
		});
		input.addEventListener("change", () => {
			settle();
			render();
		});
	});

	/* ---------- adding prints ---------- */

	const canAdd = () => {
		if (layers().length < MAX_LAYERS) return true;
		toast(`A zone holds up to ${MAX_LAYERS} prints. Remove one first.`, { tone: "error" });
		return false;
	};

	const addLayer = (layer: Layer) => {
		change(() => layers().push(layer));
		selectedId = layer.id;
		render();
		setView(ZONES.find((z) => z.id === zone)?.view ?? "front");
	};

	const gallery = $("[data-gallery]");
	const galleryToggle = $("[data-toggle-gallery]");
	galleryToggle?.addEventListener("click", () => {
		const open = gallery?.hidden ?? false;
		if (gallery) gallery.hidden = !open;
		galleryToggle.setAttribute("aria-expanded", String(open));
	});
	$$("[data-graphic]").forEach((button) =>
		button.addEventListener("click", () => {
			if (!canAdd()) return;
			const size = zoneDims();
			addLayer(presetLayer(button.dataset.graphic ?? "", design.color, { scale: size.width < 12 ? 1.3 : 1.2 }));
		}),
	);

	$("[data-add-text]")?.addEventListener("click", () => {
		if (!canAdd()) return;
		addLayer(textLayer(zone === "sleeve" ? "BDG" : "BANDUNG", design.color, { scale: zone === "sleeve" ? 1.6 : 1.4, rotation: zone === "sleeve" && zoneDims().height > 12 ? 90 : 0 }));
		requestAnimationFrame(() => {
			const input = $<HTMLInputElement>("[data-text-input]");
			input?.focus();
			input?.select();
		});
	});

	const upload = $<HTMLInputElement>("[data-upload]");
	upload?.addEventListener("change", () => {
		const file = upload.files?.[0];
		upload.value = "";
		if (!file) return;
		if (!["image/png", "image/jpeg"].includes(file.type)) {
			toast("That file is not a PNG or JPG. Export your artwork as one and try again.", { tone: "error" });
			return;
		}
		if (file.size > 15 * 1024 * 1024) {
			toast("That image is over 15 MB. Save a smaller version, 2400 px on the long side is plenty.", { tone: "error" });
			return;
		}
		if (!canAdd()) return;
		const reader = new FileReader();
		reader.onerror = () => toast("The image could not be read. Try another file.", { tone: "error" });
		reader.onload = () => {
			const img = new Image();
			img.onerror = () => toast("The image could not be opened. Try another file.", { tone: "error" });
			img.onload = () => {
				// Keep the browser copy light: at most 1400 px, PNG keeps transparency, JPG stays JPG.
				const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
				canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
				canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
				const id = `a${layerId()}`;
				assets[id] = file.type === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.9);
				const low = img.naturalWidth < 1200 && img.naturalHeight < 1200;
				addLayer({ id: layerId(), kind: "upload", asset: id, color: "#0d0d0d", x: 0, y: 0, scale: 1, rotation: 0 });
				toast(low ? "Added. This image is under 1200 px, so it may print soft at full size." : "Artwork added. It stays on this device until you order.", { tone: low ? "info" : "success" });
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	});

	const removeLayer = (id: string) => {
		const index = layers().findIndex((layer) => layer.id === id);
		if (index < 0) return;
		change(() => layers().splice(index, 1));
		selectedId = layers().at(-1)?.id ?? null;
		render();
		toast("Print removed", { tone: "info", action: { label: "Undo", onClick: undo } });
	};

	/* ---------- layer controls ---------- */

	$$<HTMLInputElement>("[data-range]").forEach((input) => {
		input.addEventListener("input", () => {
			const layer = selected();
			if (!layer) return;
			const value = Number(input.value);
			change(
				() => {
					if (input.dataset.range === "scale") layer.scale = value / 100;
					if (input.dataset.range === "rotation") layer.rotation = value;
					if (input.dataset.range === "curve") layer.curve = value;
				},
				{ live: true },
			);
		});
		input.addEventListener("change", settle);
	});
	const textInput = $<HTMLInputElement>("[data-text-input]");
	textInput?.addEventListener("input", () => {
		const layer = selected();
		if (!layer) return;
		change(() => (layer.text = textInput.value.slice(0, 28)), { live: true });
	});
	textInput?.addEventListener("change", () => {
		settle();
		renderLayers();
	});
	$$("[data-rotate-step]").forEach((button) =>
		button.addEventListener("click", () =>
			change(() => {
				const layer = selected();
				if (!layer) return;
				let rotation = layer.rotation + Number(button.dataset.rotateStep);
				if (rotation > 180) rotation -= 360;
				if (rotation < -180) rotation += 360;
				layer.rotation = rotation;
			}),
		),
	);
	$("[data-center]")?.addEventListener("click", () =>
		change(() => {
			const layer = selected();
			if (layer) {
				layer.x = 0;
				layer.y = 0;
			}
		}),
	);
	$("[data-remove]")?.addEventListener("click", () => selectedId && removeLayer(selectedId));

	/* ---------- placement map: drag, rotate, resize, keyboard ---------- */

	const toZone = (event: PointerEvent) => {
		const rect = mapEl?.getBoundingClientRect();
		const size = zoneDims();
		if (!rect) return { x: 0, y: 0 };
		return { x: ((event.clientX - rect.left) / rect.width - 0.5) * size.width, y: ((event.clientY - rect.top) / rect.height - 0.5) * size.height };
	};
	const hitTest = (point: { x: number; y: number }): Layer | undefined => {
		const ctx = mapCanvas?.getContext("2d");
		if (!ctx) return undefined;
		const size = zoneDims();
		return [...layers()].reverse().find((layer) => {
			const box = measureLayer(ctx, layer, size, assets);
			const angle = (-layer.rotation * Math.PI) / 180;
			const dx = point.x - layer.x;
			const dy = point.y - layer.y;
			const lx = dx * Math.cos(angle) - dy * Math.sin(angle);
			const ly = dx * Math.sin(angle) + dy * Math.cos(angle);
			return Math.abs(lx) <= Math.max(box.width, 2) / 2 && Math.abs(ly) <= Math.max(box.height, 2) / 2;
		});
	};

	let gesture: { kind: "move" | "rotate" | "resize"; dx: number; dy: number; start: number; scale: number } | null = null;
	const clampToZone = (layer: Layer) => {
		const size = zoneDims();
		layer.x = Math.max(-size.width / 2, Math.min(size.width / 2, layer.x));
		layer.y = Math.max(-size.height / 2, Math.min(size.height / 2, layer.y));
	};

	mapEl?.addEventListener("pointerdown", (event) => {
		const target = event.target as HTMLElement;
		const point = toZone(event);
		const layer = selected();
		if (target.closest("[data-rotate-handle]") && layer) {
			gesture = { kind: "rotate", dx: 0, dy: 0, start: 0, scale: layer.scale };
		} else if (target.closest("[data-resize-handle]") && layer) {
			gesture = { kind: "resize", dx: 0, dy: 0, start: Math.hypot(point.x - layer.x, point.y - layer.y) || 1, scale: layer.scale };
		} else {
			const hit = hitTest(point) ?? layer;
			if (!hit) return;
			if (hit.id !== selectedId) {
				selectedId = hit.id;
				render();
			}
			const isHit = hitTest(point)?.id === hit.id;
			gesture = { kind: "move", dx: isHit ? point.x - hit.x : 0, dy: isHit ? point.y - hit.y : 0, start: 0, scale: hit.scale };
			if (!isHit) change(() => Object.assign(hit, { x: point.x, y: point.y }), { live: true });
		}
		mapEl.setPointerCapture(event.pointerId);
		event.preventDefault();
	});
	mapEl?.addEventListener("pointermove", (event) => {
		const layer = selected();
		if (!gesture || !layer) return;
		const point = toZone(event);
		const kind = gesture.kind;
		const g = gesture;
		change(
			() => {
				if (kind === "move") {
					layer.x = point.x - g.dx;
					layer.y = point.y - g.dy;
					clampToZone(layer);
				} else if (kind === "rotate") {
					let degrees = (Math.atan2(point.y - layer.y, point.x - layer.x) * 180) / Math.PI + 90;
					if (degrees > 180) degrees -= 360;
					const snap = event.shiftKey ? 15 : 0;
					if (snap) degrees = Math.round(degrees / snap) * snap;
					else if (Math.abs(degrees - Math.round(degrees / 45) * 45) < 3) degrees = Math.round(degrees / 45) * 45;
					layer.rotation = degrees;
				} else {
					layer.scale = Math.max(0.2, Math.min(2, g.scale * (Math.hypot(point.x - layer.x, point.y - layer.y) / g.start)));
				}
			},
			{ live: true },
		);
	});
	const endGesture = () => {
		if (!gesture) return;
		gesture = null;
		settle();
		render();
	};
	mapEl?.addEventListener("pointerup", endGesture);
	mapEl?.addEventListener("pointercancel", endGesture);

	$("[data-select-box]")?.addEventListener("keydown", (event) => {
		const layer = selected();
		if (!layer) return;
		const step = event.shiftKey ? 2 : 0.5;
		const actions: Record<string, () => void> = {
			ArrowLeft: () => (layer.x -= step),
			ArrowRight: () => (layer.x += step),
			ArrowUp: () => (layer.y -= step),
			ArrowDown: () => (layer.y += step),
			"[": () => (layer.rotation = Math.max(-180, layer.rotation - 5)),
			"]": () => (layer.rotation = Math.min(180, layer.rotation + 5)),
			"+": () => (layer.scale = Math.min(2, layer.scale + 0.05)),
			"=": () => (layer.scale = Math.min(2, layer.scale + 0.05)),
			"-": () => (layer.scale = Math.max(0.2, layer.scale - 0.05)),
		};
		if (event.key === "Delete" || event.key === "Backspace") {
			event.preventDefault();
			removeLayer(layer.id);
			return;
		}
		const action = actions[event.key];
		if (!action) return;
		event.preventDefault();
		change(() => {
			action();
			clampToZone(layer);
		});
	});

	/* ---------- stage: views, zoom, history ---------- */

	const setView = (view: View) => {
		viewer?.setView(view);
		$$("[data-view]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.view === view)));
	};
	$$("[data-view]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view as View)));
	$$("[data-zoom]").forEach((button) => button.addEventListener("click", () => viewer?.zoom(button.dataset.zoom === "in" ? 0.85 : 1.18)));
	$("[data-undo]")?.addEventListener("click", undo);
	$("[data-redo]")?.addEventListener("click", redo);
	document.addEventListener("keydown", (event) => {
		const target = event.target as HTMLElement;
		if (target.matches("input, textarea, select") || !(event.ctrlKey || event.metaKey)) return;
		const key = event.key.toLowerCase();
		if (key === "z" && !event.shiftKey) {
			event.preventDefault();
			undo();
		} else if ((key === "z" && event.shiftKey) || key === "y") {
			event.preventDefault();
			redo();
		}
	});

	/* ---------- thumbnails, bag, save, share ---------- */

	/** A front-view thumbnail: from the 3D view when there is one, otherwise a flat swatch with the front print. */
	const thumbnail = (size = 480): string => {
		if (viewer) return viewer.snapshot("front", size);
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d");
		if (!ctx) return "";
		ctx.fillStyle = colorById(design.color).hex;
		ctx.fillRect(0, 0, size, size);
		const front = zoneDims("front");
		const print = zoneCanvas(front, 0.5);
		const printCtx = print.getContext("2d");
		if (printCtx) drawZone(printCtx, design.zones.front, front, assets, colorById(design.color).hex);
		const scale = (size * 0.6) / print.width;
		ctx.drawImage(print, (size - print.width * scale) / 2, size * 0.18, print.width * scale, print.height * scale);
		return canvas.toDataURL("image/jpeg", 0.86);
	};

	$("[data-add-to-bag]")?.addEventListener("click", () => {
		const q = quote({ garment: design.garment, weight: design.weight, method: design.method, zones: usedZones(design), sizes: design.sizes });
		if (q.quantity === 0 || q.belowMinimum) {
			selectTab("sizes", true);
			return;
		}
		const garment = garmentById(design.garment);
		const weight = garment.weights.find((w) => w.gsm === design.weight);
		const zones = usedZones(design);
		const sizes: Partial<Record<SizeId, number>> = {};
		for (const size of SIZES) if (design.sizes[size]) sizes[size] = design.sizes[size];
		const line: CartLine = {
			id: editingLine ?? `c${Date.now().toString(36)}`,
			kind: "custom",
			name: design.name !== "Untitled design" ? design.name : `Custom ${garment.name}`,
			detail: `${garment.name}, ${weight?.label ?? `${design.weight} gsm`}, ${colorById(design.color).name}, ${methodById(design.method).name}, ${zones.length ? zones.map((z) => ZONES.find((item) => item.id === z)?.name).join(" + ") : "no print"}`,
			thumb: thumbnail(),
			sizes,
			quantity: q.quantity,
			unit: q.unit,
			total: q.total,
			design: structuredClone(design),
			assets: usedAssets(),
		};
		let saved: boolean;
		if (editingLine) {
			const lines = readCart();
			const index = lines.findIndex((item) => item.id === editingLine);
			if (index >= 0) lines[index] = line;
			else lines.push(line);
			saved = writeCart(lines);
		} else {
			saved = addLine(line);
		}
		if (!saved) {
			toast("Your browser storage is full. Remove a saved design or bag item and try again.", { tone: "error" });
			return;
		}
		toast(editingLine ? "Bag updated with your changes" : `Added ${q.quantity} piece${q.quantity === 1 ? "" : "s"} to your bag`, { action: { label: "View bag", path: "/cart/" } });
		editingLine = null;
		renderPrice();
	});

	const readSaved = (): SavedDesign[] => {
		try {
			const list = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
			return Array.isArray(list) ? list : [];
		} catch {
			return [];
		}
	};
	const writeSaved = (list: SavedDesign[]): boolean => {
		try {
			localStorage.setItem(SAVED_KEY, JSON.stringify(list));
			renderSavedCount();
			return true;
		} catch {
			return false;
		}
	};
	const renderSavedCount = () => {
		const badge = $("[data-saved-count]");
		const count = readSaved().length;
		if (badge) {
			badge.textContent = String(count);
			badge.hidden = count === 0;
		}
	};

	const saveDialog = $<HTMLDialogElement>("[data-save-dialog]");
	const designsDialog = $<HTMLDialogElement>("[data-designs-dialog]");
	$$("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog")?.close()));
	for (const dialog of [saveDialog, designsDialog]) {
		dialog?.addEventListener("click", (event) => {
			if (event.target === dialog) dialog.close();
		});
	}

	$("[data-save]")?.addEventListener("click", () => {
		const input = saveDialog?.querySelector<HTMLInputElement>('input[name="name"]');
		if (input) input.value = design.name === "Untitled design" ? `${garmentById(design.garment).name} in ${colorById(design.color).name}` : design.name;
		saveDialog?.querySelector("[data-field]")?.classList.remove("has-error");
		saveDialog?.showModal();
		input?.select();
	});
	saveDialog?.querySelector("form")?.addEventListener("submit", (event) => {
		const input = saveDialog.querySelector<HTMLInputElement>('input[name="name"]');
		const field = saveDialog.querySelector("[data-field]");
		const name = input?.value.trim() ?? "";
		if (!name) {
			event.preventDefault();
			field?.classList.add("has-error");
			input?.setAttribute("aria-invalid", "true");
			input?.setAttribute("aria-describedby", "save-name-error");
			input?.focus();
			return;
		}
		field?.classList.remove("has-error");
		input?.removeAttribute("aria-invalid");
		change(() => (design.name = name.slice(0, 40)));
		const list = readSaved().filter((item) => item.name !== design.name);
		list.unshift({ id: `s${Date.now().toString(36)}`, name: design.name, savedAt: new Date().toISOString(), design: structuredClone(design), assets: usedAssets(), thumb: thumbnail(240) });
		if (list.length > MAX_SAVED) list.length = MAX_SAVED;
		if (!writeSaved(list)) {
			event.preventDefault();
			toast("Storage is full. Delete a saved design in My designs first.", { tone: "error" });
			return;
		}
		toast(`Saved “${design.name}” to My designs`, { action: { label: "Open", onClick: openDesigns } });
	});

	const openDesigns = () => {
		const list = $("[data-designs-list]");
		const empty = $("[data-designs-empty]");
		const saved = readSaved();
		if (list) {
			list.innerHTML = "";
			for (const item of saved) {
				const row = document.createElement("li");
				row.className = "cz-design";
				const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(item.savedAt));
				row.innerHTML = `<img alt="" width="84" height="84" /><div><h3></h3><p></p></div><div class="cz-design__actions"><button class="btn btn--sm" type="button" data-load>Load</button><button class="btn btn--sm btn--ghost" type="button" data-delete>${iconSvg("trash", 16)} Delete</button></div>`;
				const img = row.querySelector("img");
				if (img) {
					img.src = item.thumb;
					img.alt = `Preview of ${item.name}`;
				}
				const title = row.querySelector("h3");
				if (title) title.textContent = item.name;
				const meta = row.querySelector("p");
				if (meta) meta.textContent = `${garmentById(item.design.garment).name}, ${colorById(item.design.color).name}, saved ${date}`;
				row.querySelector("[data-load]")?.addEventListener("click", () => {
					const restored = sanitiseDesign(item.design);
					if (!restored) return;
					change(() => {
						design = restored;
						assets = { ...assets, ...item.assets };
					});
					selectedId = layers().at(-1)?.id ?? null;
					render();
					designsDialog?.close();
					toast(`Loaded “${item.name}”`, { action: { label: "Undo", onClick: undo } });
				});
				row.querySelector("[data-delete]")?.addEventListener("click", () => {
					const remaining = readSaved().filter((entry) => entry.id !== item.id);
					writeSaved(remaining);
					openDesigns();
					toast(`Deleted “${item.name}”`, {
						tone: "info",
						action: {
							label: "Undo",
							onClick: () => {
								writeSaved([item, ...readSaved()]);
								if (designsDialog?.open) openDesigns();
							},
						},
					});
				});
				list.append(row);
			}
		}
		if (empty) empty.hidden = saved.length > 0;
		if (!designsDialog?.open) designsDialog?.showModal();
	};
	$("[data-open-designs]")?.addEventListener("click", openDesigns);

	$("[data-share]")?.addEventListener("click", async () => {
		const { hash, droppedUploads } = encodeDesign(design);
		const url = `${location.origin}${location.pathname}#${hash}`;
		history.replaceState(null, "", `#${hash}`);
		const note = droppedUploads ? " Uploaded images stay on this device, so the link carries everything else." : "";
		try {
			await navigator.clipboard.writeText(url);
			toast(`Share link copied.${note}`);
		} catch {
			toast(`The share link is now in the address bar; copy it from there.${note}`, { tone: "info" });
		}
	});

	$("[data-reset]")?.addEventListener("click", () => {
		change(() => {
			design = defaultDesign();
		});
		selectedId = null;
		editingLine = null;
		render();
		toast("Started a fresh design", { tone: "info", action: { label: "Undo", onClick: undo } });
	});

	/* ---------- boot ---------- */

	if (!selected()) selectedId = layers().at(-1)?.id ?? null;
	render();
	renderHistory();
	renderSavedCount();
	onImagesReady(() => renderMap());
	void loadPrintFonts().then(() => renderMap());
	window.addEventListener("resize", () => renderMap(), { passive: true });
	if (loadedMessage) setTimeout(() => toast(loadedMessage, { tone: "info" }), 400);

	// Poster export hook for scripts/render-posters.mjs; never loaded for normal visits.
	if (params.has("export")) {
		void import("../scene/export").then(({ renderPoster, renderRackPoster, exportData }) => {
			Object.assign(window, { threadformExport: renderPoster, threadformExportRack: renderRackPoster, threadformExportData: exportData });
		});
	}

	const loading = $("[data-loading]");
	const canvas = $<HTMLCanvasElement>("[data-canvas]");
	const webgl = document.documentElement.classList.contains("has-webgl");
	if (!webgl || !canvas) {
		const fallback = $("[data-fallback]");
		if (fallback) fallback.hidden = false;
		loading?.classList.add("is-done");
		$$("[data-view], [data-zoom]").forEach((button) => button.setAttribute("disabled", ""));
		return;
	}
	const hint = $("[data-hint]");
	canvas.addEventListener("pointerdown", () => hint?.classList.add("is-gone"), { once: true });
	import("../scene/viewer")
		.then(({ GarmentViewer }) => {
			let first = true;
			viewer = new GarmentViewer(canvas, {
				controls: true,
				fill: 0.78,
				onFrame: () => {
					if (!first) return;
					first = false;
					loading?.classList.add("is-done");
				},
			});
			viewer.setDesign(design, assets);
			setView(ZONES.find((z) => z.id === zone)?.view ?? "front");
		})
		.catch(() => {
			const fallback = $("[data-fallback]");
			if (fallback) fallback.hidden = false;
			loading?.classList.add("is-done");
		});
}
