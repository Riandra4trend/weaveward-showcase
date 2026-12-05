import qrcode from "qrcode-generator";

/** An inline SVG QR code drawn as one path, in the brand's jungle green. */
export function qrSvg(text: string, label: string): string {
	const qr = qrcode(0, "M");
	qr.addData(text);
	qr.make();
	const count = qr.getModuleCount();
	const margin = 2;
	const size = count + margin * 2;
	let path = "";
	for (let row = 0; row < count; row += 1) {
		for (let col = 0; col < count; col += 1) {
			if (qr.isDark(row, col)) path += `M${col + margin} ${row + margin}h1v1h-1z`;
		}
	}
	return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#0b2a1f"/></svg>`;
}
