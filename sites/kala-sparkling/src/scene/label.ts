/**
 * Draws a can label for one flavour on a canvas at runtime: four panels that wrap around the body.
 * Panel 0 is the front (wordmark and flavour name), panel 1 the botanical illustration on the deep shade,
 * panel 2 the numbers, panel 3 the small print with ingredients, nutrition and a barcode.
 */
import { ILLUSTRATIONS, type Shape } from "../data/botanicals";
import { type Flavor, VOLUME_ML } from "../data/flavors";

/** Width over height of the printed area: the can circumference over the label height. */
export const LABEL_ASPECT = 1.56;

const DISPLAY = "Anton";
const BODY = '"DM Sans Variable", "DM Sans", system-ui, sans-serif';

let fontsReady: Promise<unknown> | undefined;

/** Canvas text only uses web fonts once they are loaded, so wait for both families first. */
export function loadLabelFonts(): Promise<unknown> {
	fontsReady ??= Promise.all([
		document.fonts.load(`400 120px ${DISPLAY}`),
		document.fonts.load(`700 40px ${BODY}`),
		document.fonts.load(`500 20px ${BODY}`),
	]).catch(() => undefined);
	return fontsReady;
}

function drawShapes(ctx: CanvasRenderingContext2D, shapes: readonly Shape[], x: number, y: number, size: number): void {
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(size / 200, size / 200);
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	for (const shape of shapes) {
		const path = new Path2D(shape.d);
		ctx.globalAlpha = shape.opacity ?? 1;
		if (shape.fill) {
			ctx.fillStyle = shape.fill;
			ctx.fill(path);
		}
		if (shape.stroke) {
			ctx.strokeStyle = shape.stroke;
			ctx.lineWidth = shape.width ?? 2;
			ctx.stroke(path);
		}
	}
	ctx.restore();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, maxWidth: number, start: number): number {
	let size = start;
	ctx.font = font(size);
	while (ctx.measureText(text).width > maxWidth && size > 8) {
		size -= 2;
		ctx.font = font(size);
	}
	return size;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number): void {
	const chars = [...text];
	const total = chars.reduce((sum, char) => sum + ctx.measureText(char).width + tracking, -tracking);
	let cursor = x - total / 2;
	ctx.textAlign = "left";
	for (const char of chars) {
		ctx.fillText(char, cursor, y);
		cursor += ctx.measureText(char).width + tracking;
	}
	ctx.textAlign = "center";
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
	const words = text.split(" ");
	let line = "";
	let cursor = y;
	for (const word of words) {
		const next = line ? `${line} ${word}` : word;
		if (ctx.measureText(next).width > maxWidth && line) {
			ctx.fillText(line, x, cursor);
			line = word;
			cursor += lineHeight;
		} else {
			line = next;
		}
	}
	if (line) ctx.fillText(line, x, cursor);
	return cursor + lineHeight;
}

/** Draws the label; `width` is the canvas width in pixels (2048 on desktop, 1024 on phones). */
export function drawLabel(flavor: Flavor, width = 2048): HTMLCanvasElement {
	const W = 2048;
	const H = Math.round(W / LABEL_ASPECT);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = Math.round(width / LABEL_ASPECT);
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");
	ctx.scale(width / W, width / W);
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	const P = W / 4;
	const illustration = ILLUSTRATIONS[flavor.slug];
	const nameWords = flavor.name.toUpperCase().split(" ");

	// Ground: the accent with a soft vertical shade and a fine diagonal pattern.
	ctx.fillStyle = flavor.color;
	ctx.fillRect(0, 0, W, H);
	const shade = ctx.createLinearGradient(0, 0, 0, H);
	shade.addColorStop(0, "rgba(255,255,255,0.10)");
	shade.addColorStop(0.55, "rgba(255,255,255,0)");
	shade.addColorStop(1, "rgba(0,0,0,0.22)");
	ctx.fillStyle = shade;
	ctx.fillRect(0, 0, W, H);
	ctx.save();
	ctx.strokeStyle = flavor.ink;
	ctx.globalAlpha = 0.06;
	ctx.lineWidth = 3;
	for (let x = -H; x < W; x += 28) {
		ctx.beginPath();
		ctx.moveTo(x, H);
		ctx.lineTo(x + H, 0);
		ctx.stroke();
	}
	ctx.restore();

	// Panel 0: the front.
	{
		const cx = P / 2;
		ctx.fillStyle = flavor.ink;
		const wordSize = fitText(ctx, "KALA", (s) => `400 ${s}px ${DISPLAY}`, P - 60, 300);
		ctx.font = `400 ${wordSize}px ${DISPLAY}`;
		ctx.fillText("KALA", cx, 120 + wordSize * 0.86);
		ctx.font = `700 26px ${BODY}`;
		spaced(ctx, "BOTANICAL SPARKLING", cx, 120 + wordSize * 0.86 + 52, 5);
		ctx.fillStyle = flavor.deep;
		ctx.beginPath();
		ctx.arc(cx, 615, 165, 0, Math.PI * 2);
		ctx.fill();
		drawShapes(ctx, illustration, cx - 150, 465, 300);
		ctx.fillStyle = flavor.ink;
		let y = 830;
		for (const word of nameWords) {
			const size = fitText(ctx, word, (s) => `400 ${s}px ${DISPLAY}`, P - 70, nameWords.length > 1 ? 128 : 170);
			ctx.font = `400 ${size}px ${DISPLAY}`;
			y += size * 0.88;
			ctx.fillText(word, cx, y);
			y += 12;
		}
		ctx.font = `500 30px ${BODY}`;
		ctx.fillText(flavor.english.toLowerCase(), cx, y + 40);
		ctx.font = `700 24px ${BODY}`;
		spaced(ctx, `${VOLUME_ML} ML  ·  ${flavor.kcal} KCAL  ·  ${flavor.sugar} G SUGAR`, cx, H - 70, 3);
	}

	// Panel 1: the illustration on the light tint.
	{
		const x0 = P;
		const cx = x0 + P / 2;
		ctx.fillStyle = flavor.light;
		ctx.fillRect(x0, 0, P, H);
		ctx.save();
		ctx.globalAlpha = 0.35;
		ctx.fillStyle = flavor.color;
		for (let i = 0; i < 9; i += 1) {
			ctx.beginPath();
			ctx.arc(cx + Math.sin(i * 1.7) * 170, 120 + i * 135, 10 + (i % 3) * 8, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
		drawShapes(ctx, illustration, x0 + 16, 220, P - 32);
		ctx.fillStyle = flavor.ink;
		ctx.font = `700 26px ${BODY}`;
		spaced(ctx, "REAL FRUIT · REAL SPICE", cx, 150, 6);
		ctx.fillStyle = flavor.deep;
		ctx.font = `400 84px ${DISPLAY}`;
		const lines: string[] = [];
		for (const word of flavor.line.toUpperCase().split(" ")) {
			const last = lines[lines.length - 1];
			if (last && ctx.measureText(`${last} ${word}`).width < P - 70) lines[lines.length - 1] = `${last} ${word}`;
			else lines.push(word);
		}
		let y = 800;
		for (const line of lines) {
			ctx.fillText(line, cx, y);
			y += 80;
		}
		ctx.fillStyle = flavor.ink;
		ctx.font = `500 28px ${BODY}`;
		y += 10;
		for (const botanical of flavor.botanicals.slice(0, 2)) {
			ctx.fillText(`${botanical.local}, ${botanical.origin.split(",")[0]}`, cx, y);
			y += 40;
		}
		ctx.font = `700 24px ${BODY}`;
		spaced(ctx, "BREWED IN BANDUNG", cx, H - 70, 6);
	}

	// Panel 2: the numbers.
	{
		const x0 = P * 2;
		const cx = x0 + P / 2;
		ctx.fillStyle = flavor.ink;
		ctx.font = `700 26px ${BODY}`;
		spaced(ctx, "PER 330 ML CAN", cx, 150, 6);
		const stats: [string, string][] = [
			[`${flavor.kcal}`, "KCAL"],
			[`${flavor.sugar}G`, "SUGAR"],
			["0", "SWEETENERS"],
		];
		let y = 200;
		for (const [value, label] of stats) {
			ctx.font = `400 230px ${DISPLAY}`;
			ctx.fillText(value, cx, y + 210);
			ctx.font = `700 30px ${BODY}`;
			spaced(ctx, label, cx, y + 256, 8);
			y += 300;
		}
		ctx.strokeStyle = flavor.ink;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(x0 + 70, H - 120);
		ctx.lineTo(x0 + P - 70, H - 120);
		ctx.stroke();
		ctx.font = `700 24px ${BODY}`;
		spaced(ctx, "LOW SUGAR · NO CAFFEINE", cx, H - 70, 4);
	}

	// Panel 3: small print.
	{
		const x0 = P * 3;
		const left = x0 + 56;
		const inner = P - 112;
		ctx.fillStyle = flavor.light;
		ctx.fillRect(x0 + 32, 90, P - 64, H - 180);
		ctx.fillStyle = flavor.ink;
		ctx.textAlign = "left";
		ctx.font = `400 64px ${DISPLAY}`;
		ctx.fillText("KALA", left, 190);
		ctx.font = `700 24px ${BODY}`;
		ctx.fillText(`${flavor.name.toUpperCase()} SPARKLING DRINK`, left, 236);
		ctx.font = `500 22px ${BODY}`;
		let y = wrap(ctx, `Ingredients: ${flavor.ingredients}`, left, 290, inner, 30);
		y += 16;
		ctx.font = `700 24px ${BODY}`;
		ctx.fillText("Nutrition per can (330 ml)", left, y);
		y += 14;
		const rows: [string, string][] = [
			["Energy", `${flavor.kcal} kcal`],
			["Total sugars", `${flavor.sugar} g`],
			["Carbohydrate", `${flavor.carbs} g`],
			["Sodium", `${flavor.sodium} mg`],
			["Fat, protein", "0 g"],
		];
		ctx.font = `500 22px ${BODY}`;
		for (const [label, value] of rows) {
			ctx.fillRect(left, y + 6, inner, 2);
			y += 36;
			ctx.fillText(label, left, y);
			ctx.textAlign = "right";
			ctx.fillText(value, left + inner, y);
			ctx.textAlign = "left";
		}
		y += 40;
		ctx.font = `500 20px ${BODY}`;
		y = wrap(ctx, "Brewed and canned by Kala Sparkling, Jl. Sukaluyu No. 27, Bandung, Indonesia. Best before: see base.", left, y, inner, 28);
		const barTop = H - 260;
		let bx = left;
		let seed = flavor.slug.length * 7 + flavor.kcal;
		while (bx < left + 250) {
			seed = (seed * 9301 + 49297) % 233280;
			const barWidth = 2 + (seed % 5);
			ctx.fillRect(bx, barTop, barWidth, 120);
			bx += barWidth + 2 + (seed % 3) * 2;
		}
		ctx.font = `500 20px ${BODY}`;
		ctx.fillText("8 99 2026 0", left, barTop + 150);
		ctx.lineWidth = 6;
		ctx.strokeStyle = flavor.ink;
		const rx = left + inner - 60;
		const ry = barTop + 60;
		for (let i = 0; i < 3; i += 1) {
			const a0 = (i * 2 * Math.PI) / 3 - Math.PI / 2 + 0.25;
			ctx.beginPath();
			ctx.arc(rx, ry, 46, a0, a0 + 1.6);
			ctx.stroke();
			const tip = a0 + 1.6;
			ctx.beginPath();
			ctx.moveTo(rx + Math.cos(tip) * 46, ry + Math.sin(tip) * 46);
			ctx.lineTo(rx + Math.cos(tip - 0.32) * 60, ry + Math.sin(tip - 0.32) * 60);
			ctx.lineTo(rx + Math.cos(tip - 0.32) * 32, ry + Math.sin(tip - 0.32) * 32);
			ctx.closePath();
			ctx.fill();
		}
		ctx.font = `700 18px ${BODY}`;
		ctx.textAlign = "center";
		ctx.fillText("ALU", rx, ry + 100);
	}

	// Rolled edges: thin bands top and bottom where the label meets the metal.
	ctx.fillStyle = flavor.deep;
	ctx.fillRect(0, 0, W, 22);
	ctx.fillRect(0, H - 22, W, 22);
	return canvas;
}
