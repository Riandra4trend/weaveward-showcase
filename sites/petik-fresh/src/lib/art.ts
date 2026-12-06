/**
 * Drawn packshots for products without a photo. Every shape sits on the same
 * 200 x 200 stage with the same ground shadow, highlight and stroke weight, so a
 * grid that mixes photos and drawings still reads as one set. Returns SVG
 * markup so Astro components and browser scripts render identical art.
 */
import type { Art } from "../data/products";

function shade(hex: string, amount: number): string {
	const value = Number.parseInt(hex.slice(1), 16);
	const channel = (shift: number) => {
		const c = (value >> shift) & 255;
		const next = amount < 0 ? c * (1 + amount) : c + (255 - c) * amount;
		return Math.round(Math.max(0, Math.min(255, next)));
	};
	return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, "0")}`;
}

const escapeText = (text: string) => text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!);

/** WCAG relative luminance of a hex colour. */
function luminance(hex: string): number {
	const value = Number.parseInt(hex.slice(1), 16);
	const [r, g, b] = [16, 8, 0].map((shift) => {
		const c = ((value >> shift) & 255) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** A printed label band: the panel colour, with dark or white ink, whichever reads better. */
function label(text: string | undefined, x: number, y: number, width: number, panel: string): string {
	const ink = luminance(panel) > 0.3 ? "#14201A" : "#FFFFFF";
	if (!text) return "";
	const size = Math.min(15, (width - 12) / (text.length * 0.62));
	return `<rect x="${x}" y="${y}" width="${width}" height="26" rx="5" fill="${panel}"/><text x="${x + width / 2}" y="${y + 17.5}" text-anchor="middle" font-family="Figtree Variable, Figtree, system-ui, sans-serif" font-weight="800" font-size="${size.toFixed(1)}" letter-spacing=".5" fill="${ink}">${escapeText(text)}</text>`;
}

function body(art: Art): string {
	const c = art.color;
	const a = art.accent ?? shade(c, -0.3);
	const dark = shade(c, -0.25);
	const light = shade(c, 0.35);
	switch (art.shape) {
		case "leafy":
			return `
				<path d="M100 172 82 112M100 172l4-70M100 172l22-58M100 172 64 124M100 172l40-48" stroke="${shade(a, 0.2)}" stroke-width="7" stroke-linecap="round"/>
				<path d="M82 112c-26-6-40-34-30-62 24 8 38 34 30 62Z" fill="${c}"/>
				<path d="M122 114c4-28 30-46 56-40-4 28-30 46-56 40Z" fill="${c}"/>
				<path d="M104 102c-16-22-12-56 10-74 14 22 10 56-10 74Z" fill="${dark}"/>
				<path d="M64 124c-24 4-44-12-48-34 24-4 44 12 48 34Z" fill="${dark}"/>
				<path d="M140 124c18-14 44-12 58 4-18 16-44 14-58-4Z" fill="${light}"/>
				<path d="M82 112 62 58M104 102l8-64M122 114l46-34" stroke="${light}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
				<rect x="86" y="148" width="28" height="12" rx="4" fill="#C9A46A"/>`;
		case "round":
			return `
				<circle cx="100" cy="112" r="56" fill="${c}"/>
				<path d="M56 128a56 56 0 0 0 100 6 60 60 0 0 1-100-6Z" fill="${dark}" opacity=".55"/>
				<ellipse cx="78" cy="88" rx="16" ry="10" transform="rotate(-35 78 88)" fill="#fff" opacity=".35"/>
				<path d="M100 58c0-10 3-18 8-24" stroke="${shade(a, -0.3)}" stroke-width="5" stroke-linecap="round" fill="none"/>
				<path d="M106 46c10-14 30-16 40-8-10 14-30 16-40 8Z" fill="${a}"/>`;
		case "long":
			return `
				<g transform="rotate(-32 100 110)">
					<path d="M58 100c0-14 12-20 42-20h52c10 0 16 8 16 20s-6 20-16 20h-52c-30 0-42-6-42-20Z" fill="${c}"/>
					<path d="M60 108c8 8 22 12 40 12h52c8 0 14-5 15.5-12-24 6-72 8-107 0Z" fill="${dark}" opacity=".5"/>
					<path d="M80 90h60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
					<path d="M166 100c10-2 18-10 22-20M166 102c12 2 20 10 24 20M168 100h20" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
				</g>
				<g transform="rotate(-18 100 140) translate(-6 26)" opacity=".95">
					<path d="M70 120c0-10 10-15 32-15h40c8 0 12 6 12 15s-4 15-12 15h-40c-22 0-32-5-32-15Z" fill="${dark}"/>
					<path d="M154 120c8-1 14-7 17-14M154 121c9 2 15 8 18 15" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
				</g>`;
		case "bulb":
			return `
				<path d="M128 70c-4 10-2 16 6 26 14 16 20 30 14 46-6 16-22 22-38 22s-26-10-28-24c-2-18 10-30 26-44 10-9 14-16 12-26" fill="${dark}"/>
				<path d="M88 64c-4 12-2 20 8 32 16 18 22 34 16 52-6 16-20 22-36 22s-30-8-32-24c-2-20 10-34 28-50 10-9 14-18 12-30" fill="${c}"/>
				<path d="M60 116c4-10 12-18 20-24M70 150c-4-12 0-26 10-36" stroke="${a}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
				<path d="M84 46c2 8 4 12 4 18M88 50c4-6 6-10 6-14" stroke="${shade(c, -0.35)}" stroke-width="4" stroke-linecap="round"/>
				<path d="M64 168c4 4 12 6 20 4M70 172l-6 8M78 173l-2 9M86 171l4 8" stroke="${shade(c, -0.35)}" stroke-width="3" stroke-linecap="round"/>`;
		case "root":
			return `
				<path d="M40 128c0-14 12-22 26-20 6-14 22-18 34-10 10-12 30-12 40 2 14-2 24 10 22 22-2 14-14 20-28 18-8 10-24 12-36 4-10 8-28 8-38-2-12 2-20-4-20-14Z" fill="${c}"/>
				<path d="M64 108c-4-12 0-24 12-28 10-4 18 4 18 14M136 98c2-14 14-22 26-16" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/>
				<path d="M54 132c18 4 30 2 44-6M104 132c14 4 28 4 40-4M74 112l8 4M120 106l6 6" stroke="${a}" stroke-width="3" stroke-linecap="round" fill="none"/>
				<ellipse cx="96" cy="104" rx="14" ry="6" fill="#fff" opacity=".3"/>`;
		case "stalk":
			return `
				<g stroke-linecap="round">
					<path d="M74 176 62 40M86 178 84 30M98 178l8-142M110 176l20-130M122 174l32-118" stroke="${c}" stroke-width="12"/>
					<path d="M74 176 62 40M98 178l8-142M122 174l32-118" stroke="${dark}" stroke-width="12" opacity=".35"/>
					<path d="M84 34 84 30M106 40v-4" stroke="${a}" stroke-width="12"/>
				</g>
				<rect x="72" y="120" width="56" height="14" rx="5" fill="#C9A46A"/>
				<path d="M76 127h48" stroke="#A6824B" stroke-width="2"/>`;
		case "bunch":
			return `
				<path d="M110 60c-8 40-36 76-74 88-8 2-8 12 0 14 52 6 92-36 96-92Z" fill="${dark}"/>
				<path d="M116 62c4 42-16 84-52 104-8 4-4 14 4 13 50-8 76-60 68-112Z" fill="${c}"/>
				<path d="M122 64c14 38 8 84-22 110-6 6 0 14 8 10 42-24 50-78 34-118Z" fill="${light}"/>
				<path d="M126 68c22 30 30 72 12 104-4 8 4 12 10 6 26-32 20-82-8-112Z" fill="${c}"/>
				<path d="M104 48h26l4 22h-32Z" fill="${a}"/>`;
		case "carton":
			return `
				<path d="M64 70h72v104a4 4 0 0 1-4 4H68a4 4 0 0 1-4-4V70Z" fill="${c}"/>
				<path d="M136 70 160 58v104l-24 16Z" fill="${dark}"/>
				<path d="M64 70l18-30h72l6 18-24 12Z" fill="${light}"/>
				<path d="M82 40h72v-10H82Z" fill="${dark}"/>
				${label(art.label, 70, 112, 60, a)}`;
		case "bottle":
			return `
				<path d="M84 24h32v18H84z" fill="${a}"/>
				<path d="M86 42h28v14c18 8 26 22 26 40v76a6 6 0 0 1-6 6H66a6 6 0 0 1-6-6V96c0-18 8-32 26-40V42Z" fill="${c}"/>
				<path d="M126 70c8 8 12 16 12 26v76a6 6 0 0 1-6 6h-10Z" fill="${dark}" opacity=".45"/>
				<path d="M72 96v64" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
				${label(art.label, 66, 122, 68, a)}`;
		case "jar":
			return `
				<rect x="60" y="44" width="80" height="22" rx="6" fill="${a}"/>
				<path d="M56 70c0-4 4-6 8-6h72c4 0 8 2 8 6v98a10 10 0 0 1-10 10H66a10 10 0 0 1-10-10V70Z" fill="${c}"/>
				<path d="M128 66h8c4 0 8 2 8 6v96a10 10 0 0 1-10 10h-6Z" fill="${dark}" opacity=".4"/>
				<path d="M68 84v74" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".3"/>
				${label(art.label, 64, 108, 72, a)}`;
		case "sack":
			return `
				<path d="M58 54c14-8 70-8 84 0l10 112c0 8-6 12-14 12H62c-8 0-14-4-14-12Z" fill="${c}"/>
				<path d="M58 54c14 8 70 8 84 0l-4-14c-12-6-64-6-76 0Z" fill="${dark}"/>
				<path d="M142 54 152 166c0 8-6 12-14 12h-8l6-118Z" fill="${dark}" opacity=".35"/>
				<rect x="70" y="80" width="60" height="38" rx="19" fill="#fff" opacity=".85"/>
				<g fill="${shade(c, -0.18)}"><ellipse cx="88" cy="99" rx="4" ry="2.4"/><ellipse cx="100" cy="94" rx="4" ry="2.4"/><ellipse cx="112" cy="100" rx="4" ry="2.4"/><ellipse cx="96" cy="105" rx="4" ry="2.4"/><ellipse cx="108" cy="90" rx="4" ry="2.4"/></g>
				${label(art.label, 66, 132, 68, a)}`;
		case "tray":
			return `
				<path d="M28 96h144l-10 60a8 8 0 0 1-8 7H46a8 8 0 0 1-8-7Z" fill="#F4F2EE"/>
				<path d="M28 96h144l-3 14H31Z" fill="#E2DED6"/>
				<path d="M50 108c10-20 40-26 60-20 22-10 44 0 46 18 2 20-14 34-50 34-36 0-62-12-56-32Z" fill="${c}"/>
				<path d="M66 108c10-8 26-8 36-2M110 100c14-4 26 0 32 8M78 124c16 4 34 4 50-2" stroke="${a}" stroke-width="5" stroke-linecap="round" fill="none"/>
				<path d="M30 96c40-10 100-10 140 0" stroke="#fff" stroke-width="3" opacity=".8" fill="none"/>
				<path d="M44 102 62 88" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
				${label(art.label, 108, 138, 56, "#FFC83D")}`;
		case "block":
			return `
				<path d="M40 92 112 70l52 22-72 26Z" fill="${light}"/>
				<path d="M40 92l52 26v54l-52-24Z" fill="${c}"/>
				<path d="M92 118l72-26v52l-72 28Z" fill="${dark}"/>
				<g fill="${a}" opacity=".7"><circle cx="58" cy="118" r="3"/><circle cx="70" cy="130" r="2.5"/><circle cx="62" cy="140" r="3"/><circle cx="78" cy="146" r="2.5"/><circle cx="82" cy="126" r="2"/></g>
				${art.label ? `<g transform="rotate(-20 128 132)">${label(art.label, 98, 120, 60, "#FFFFFF")}</g>` : ""}`;
		case "eggs":
			return `
				<path d="M24 118h152l-8 44a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5Z" fill="#CFC0A6"/>
				<path d="M24 118h152v10H24Z" fill="#BCAB8D"/>
				${[44, 78, 112, 146]
					.map(
						(x, index) =>
							`<ellipse cx="${x + 6}" cy="${index % 2 ? 98 : 96}" rx="17" ry="22" fill="${index % 2 ? c : shade(c, 0.12)}"/><ellipse cx="${x}" cy="${index % 2 ? 88 : 86}" rx="5" ry="8" fill="#fff" opacity=".45"/>`,
					)
					.join("")}
				${[60, 94, 128].map((x) => `<ellipse cx="${x + 6}" cy="${74}" rx="16" ry="21" fill="${shade(c, -0.08)}"/>`).join("")}`;
		case "loaf":
			return `
				<path d="M34 128c-6-34 22-62 66-62s72 28 66 62c-2 14-10 24-24 26H58c-14-2-22-12-24-26Z" fill="${c}"/>
				<path d="M36 136c4 10 12 16 22 18h84c10-2 18-8 22-18-30 10-98 10-128 0Z" fill="${dark}"/>
				<path d="M68 82c6 8 8 18 6 30M98 76c6 10 8 22 4 36M128 82c6 8 8 18 4 30" stroke="${a}" stroke-width="7" stroke-linecap="round" fill="none"/>
				<ellipse cx="70" cy="90" rx="14" ry="6" transform="rotate(-25 70 90)" fill="#fff" opacity=".25"/>`;
		case "box":
			return `
				<path d="M40 82h120v86a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6V82Z" fill="${a}"/>
				<path d="M34 64h132v22H34Z" fill="${shade(a, -0.06)}"/>
				<rect x="56" y="98" width="88" height="50" rx="10" fill="${c}"/>
				<path d="M64 106c10 6 26 8 36 2 10-6 26-6 36 0" stroke="${light}" stroke-width="4" fill="none" stroke-linecap="round"/>
				<path d="M60 102h20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
				${label(art.label, 64, 152, 72, shade(a, -0.35))}`;
		case "roll":
			return `
				<rect x="58" y="52" width="84" height="120" rx="10" fill="${c}"/>
				<ellipse cx="100" cy="54" rx="42" ry="14" fill="${shade(c, -0.08)}"/>
				<ellipse cx="100" cy="54" rx="14" ry="5" fill="${shade(c, -0.35)}"/>
				<path d="M58 140c28 8 56 8 84 0v22c0 6-4 10-10 10H68c-6 0-10-4-10-10Z" fill="${a}"/>
				<path d="M70 70v60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>
				<path d="M142 82h18v70h-18" fill="${c}" stroke="${shade(c, -0.12)}" stroke-width="2"/>`;
		case "pouch":
			return `
				<path d="M56 46h88l8 116c0 8-6 14-14 14H62c-8 0-14-6-14-14Z" fill="${c}"/>
				<path d="M56 46h88v14H56Z" fill="${dark}"/>
				<path d="M60 66h80" stroke="${dark}" stroke-width="3" stroke-dasharray="6 5"/>
				<path d="M144 60l8 102c0 8-6 14-14 14h-6l4-116Z" fill="${dark}" opacity=".35"/>
				<path d="M66 76v80" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
				<circle cx="100" cy="104" r="20" fill="${a}" opacity=".9"/>
				${label(art.label, 62, 134, 76, a)}`;
	}
}

/** Full SVG for a product drawing; `title` makes it an accessible image, otherwise it is decorative. */
export function artSvg(art: Art, title?: string): string {
	const role = title ? `role="img" aria-label="${escapeText(title)}"` : 'aria-hidden="true"';
	return `<svg class="art" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" ${role} focusable="false"><ellipse cx="100" cy="182" rx="66" ry="9" fill="#14201A" opacity=".08"/>${body(art)}</svg>`;
}
