/**
 * Threadform's own preset graphics, drawn as SVG so the same markup shows in the gallery, prints into
 * the 3D zone canvases and renders on product posters. Lettering uses Threadform Block, a 5 x 7 grid
 * alphabet drawn here as rectangles, so the graphics never depend on a font being loaded.
 */

const GLYPHS: Record<string, string[]> = {
	A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
	C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
	D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
	E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
	F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
	G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
	H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
	J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
	K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
	L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
	M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
	N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
	O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
	P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
	Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
	R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
	S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
	T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
	U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
	V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
	W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
	X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
	Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
	Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
	"0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
	"1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
	"2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
	"3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
	"4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
	"5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
	"6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
	"7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
	"8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
	"9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
	".": ["..", "..", "..", "..", "..", "##", "##"],
	"-": ["....", "....", "....", "####", "....", "....", "...."],
	" ": ["...", "...", "...", "...", "...", "...", "..."],
};

interface BlockOptions {
	x: number;
	y: number;
	/** Size of one grid cell. */
	cell: number;
	/** Gap inside a cell for the pixel cut; 0 gives solid letters. */
	gap?: number;
	tracking?: number;
	fill: string;
}

/** Width of a block-lettered string in the same units as `cell`. */
export function blockWidth(text: string, cell: number, tracking = 1): number {
	let width = 0;
	for (const char of text.toUpperCase()) width += ((GLYPHS[char]?.[0]?.length ?? 3) + tracking) * cell;
	return width - tracking * cell;
}

/** Threadform Block lettering as merged rectangles, one run per row of each glyph. */
export function blockText(text: string, options: BlockOptions): string {
	const { cell, gap = 0, tracking = 1, fill } = options;
	let cursor = options.x;
	const rects: string[] = [];
	for (const char of text.toUpperCase()) {
		const glyph = GLYPHS[char] ?? GLYPHS[" "] ?? [];
		glyph.forEach((row, r) => {
			let start = -1;
			for (let c = 0; c <= row.length; c++) {
				const on = row[c] === "#";
				if (on && start < 0) start = c;
				if (!on && start >= 0) {
					if (gap > 0) {
						for (let k = start; k < c; k++) {
							rects.push(`<rect x="${cursor + k * cell + gap / 2}" y="${options.y + r * cell + gap / 2}" width="${cell - gap}" height="${cell - gap}"/>`);
						}
					} else {
						rects.push(`<rect x="${cursor + start * cell}" y="${options.y + r * cell}" width="${(c - start) * cell + 0.01}" height="${cell + 0.01}"/>`);
					}
					start = -1;
				}
			}
		});
		cursor += ((glyph[0]?.length ?? 3) + tracking) * cell;
	}
	return `<g fill="${fill}">${rects.join("")}</g>`;
}

export interface Graphic {
	id: string;
	name: string;
	/** One line on what it draws and where it comes from. */
	note: string;
	width: number;
	height: number;
	/** Inner SVG markup for an ink and an accent colour. */
	draw(ink: string, accent: string): string;
}

/** Keeps clip path ids unique when several graphics share one page. */
let clipSequence = 0;

const leafPath = (w: number, h: number, cx: number, base: number) =>
	`M${cx - w / 2} ${base} C${cx - w / 2} ${base - h * 0.45} ${cx - w * 0.18} ${base - h * 0.72} ${cx} ${base - h} C${cx + w * 0.18} ${base - h * 0.72} ${cx + w / 2} ${base - h * 0.45} ${cx + w / 2} ${base} Z`;

export const GRAPHICS: Graphic[] = [
	{
		id: "bandung-block",
		name: "Bandung Block",
		note: "The city name in Threadform Block, with Paris van Java above and the founding year below",
		width: 440,
		height: 170,
		draw: (ink, accent) => {
			const top = "PARIS VAN JAVA";
			const topCell = 4;
			const topX = (440 - blockWidth(top, topCell)) / 2;
			const bottomX = (440 - blockWidth("EST 1810  KOTA KEMBANG", 3)) / 2;
			return [
				blockText(top, { x: topX, y: 0, cell: topCell, gap: 0.9, fill: ink }),
				blockText("BANDUNG", { x: 6, y: 40, cell: 10.4, fill: ink }),
				`<rect x="6" y="125" width="428" height="34" fill="${accent}"/>`,
				blockText("EST 1810  KOTA KEMBANG", { x: bottomX, y: 132, cell: 3, fill: ink }),
			].join("");
		},
	},
	{
		id: "gunungan",
		name: "Gunungan",
		note: "A geometric take on the wayang kulit gunungan: nested leaf, tree of life and the gate",
		width: 300,
		height: 400,
		draw: (ink, accent) => {
			const branches: string[] = [];
			for (let i = 0; i < 7; i++) {
				const y = 300 - i * 30;
				const spread = 72 - i * 8;
				branches.push(`<path d="M150 ${y} L${150 - spread} ${y - 34} M150 ${y} L${150 + spread} ${y - 34}" />`);
			}
			const dots: string[] = [];
			for (let i = 0; i < 6; i++) {
				const y = 270 - i * 34;
				const dx = 96 - i * 12;
				dots.push(`<rect x="${150 - dx - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${150 - dx} ${y})"/>`);
				dots.push(`<rect x="${150 + dx - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${150 + dx} ${y})"/>`);
			}
			return [
				`<path d="${leafPath(280, 380, 150, 390)}" fill="none" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/>`,
				`<path d="${leafPath(226, 312, 150, 372)}" fill="none" stroke="${ink}" stroke-width="5"/>`,
				`<g fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="square">${branches.join("")}<path d="M150 330 V70"/></g>`,
				`<g fill="${ink}">${dots.join("")}</g>`,
				`<path d="M104 390 V340 L126 322 H174 L196 340 V390 Z" fill="${accent}" stroke="${ink}" stroke-width="7"/>`,
				`<path d="M136 390 V352 H164 V390" fill="${ink}"/>`,
				`<rect x="140" y="58" width="20" height="20" transform="rotate(45 150 68)" fill="${accent}"/>`,
			].join("");
		},
	},
	{
		id: "ombak",
		name: "Ombak",
		note: "Sun over rolling ombak waves inside a round badge, with the word in Threadform Block",
		width: 360,
		height: 420,
		draw: (ink, accent) => {
			const waves: string[] = [];
			for (let row = 0; row < 6; row++) {
				const y = 176 + row * 26;
				let d = `M10 ${y}`;
				for (let x = 10; x < 350; x += 40) d += ` q10 -16 20 0 q10 16 20 0`;
				waves.push(`<path d="${d}"/>`);
			}
			const clip = `ombak-clip-${++clipSequence}`;
			return [
				`<defs><clipPath id="${clip}"><circle cx="180" cy="180" r="160"/></clipPath></defs>`,
				`<circle cx="180" cy="180" r="166" fill="none" stroke="${ink}" stroke-width="12"/>`,
				`<g clip-path="url(#${clip})"><circle cx="180" cy="160" r="70" fill="${accent}"/>`,
				`<g fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round">${waves.join("")}</g></g>`,
				blockText("OMBAK", { x: (360 - blockWidth("OMBAK", 7)) / 2, y: 366, cell: 7, fill: ink }),
			].join("");
		},
	},
	{
		id: "kawung",
		name: "Kawung Grid",
		note: "Four-petal kawung geometry from Javanese batik, set as a three by three tile",
		width: 330,
		height: 330,
		draw: (ink, accent) => {
			const tiles: string[] = [];
			for (let r = 0; r < 3; r++) {
				for (let c = 0; c < 3; c++) {
					const cx = 55 + c * 110;
					const cy = 55 + r * 110;
					for (const angle of [45, 135, 225, 315]) {
						tiles.push(
							`<ellipse cx="${cx}" cy="${cy - 27}" rx="17" ry="27" transform="rotate(${angle} ${cx} ${cy})" fill="${ink}"/>`,
						);
					}
					tiles.push(`<rect x="${cx - 7}" y="${cy - 7}" width="14" height="14" transform="rotate(45 ${cx} ${cy})" fill="${accent}"/>`);
				}
			}
			return `<rect x="4" y="4" width="322" height="322" fill="none" stroke="${ink}" stroke-width="8"/>${tiles.join("")}`;
		},
	},
	{
		id: "tangkuban",
		name: "Tangkuban",
		note: "The upturned-boat ridge of Tangkuban Perahu north of Bandung, 2,084 m, with sun rays",
		width: 440,
		height: 330,
		draw: (ink, accent) => {
			const rays: string[] = [];
			for (let i = 0; i < 9; i++) {
				const angle = Math.PI + (i / 8) * Math.PI;
				const x1 = 220 + Math.cos(angle) * 96;
				const y1 = 170 + Math.sin(angle) * 96;
				const x2 = 220 + Math.cos(angle) * 158;
				const y2 = 170 + Math.sin(angle) * 158;
				rays.push(`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`);
			}
			return [
				`<g stroke="${accent}" stroke-width="12" stroke-linecap="square">${rays.join("")}</g>`,
				`<circle cx="220" cy="170" r="70" fill="${accent}"/>`,
				`<path d="M10 236 L96 176 Q130 150 170 146 L300 140 Q340 142 362 166 L430 236 Z" fill="${ink}"/>`,
				`<path d="M150 182 L196 166 L248 176 L296 160" fill="none" stroke="${accent}" stroke-width="6"/>`,
				blockText("TANGKUBAN", { x: (440 - blockWidth("TANGKUBAN", 6)) / 2, y: 254, cell: 6, fill: ink }),
				blockText("2084 M", { x: (440 - blockWidth("2084 M", 3)) / 2, y: 306, cell: 3, gap: 0.7, fill: ink }),
			].join("");
		},
	},
	{
		id: "angklung",
		name: "Angklung",
		note: "A Sundanese angklung reduced to bamboo tubes, frame and rail, in two inks",
		width: 300,
		height: 400,
		draw: (ink, accent) => {
			const tube = (x: number, top: number, w: number) =>
				`<path d="M${x} 300 V${top + 24} L${x + w} ${top} V300 Z" fill="${ink}"/><rect x="${x}" y="${top + 40}" width="${w}" height="8" fill="${accent}"/><rect x="${x}" y="${top + 110}" width="${w}" height="8" fill="${accent}"/>`;
			return [
				`<rect x="28" y="40" width="14" height="320" fill="${ink}"/>`,
				`<rect x="258" y="40" width="14" height="320" fill="${ink}"/>`,
				`<rect x="20" y="28" width="260" height="16" fill="${ink}"/>`,
				`<rect x="20" y="150" width="260" height="10" fill="${ink}"/>`,
				tube(66, 70, 70),
				tube(160, 130, 60),
				`<rect x="10" y="300" width="280" height="28" fill="${accent}" stroke="${ink}" stroke-width="7"/>`,
				blockText("ANGKLUNG", { x: (300 - blockWidth("ANGKLUNG", 4)) / 2, y: 356, cell: 4, fill: ink }),
			].join("");
		},
	},
];

export const graphicById = (id: string): Graphic | undefined => GRAPHICS.find((graphic) => graphic.id === id);

/** A complete SVG document for a graphic, sized so canvases can draw it. */
export function graphicSvg(graphic: Graphic, ink: string, accent: string): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${graphic.width} ${graphic.height}" width="${graphic.width}" height="${graphic.height}">${graphic.draw(ink, accent)}</svg>`;
}
