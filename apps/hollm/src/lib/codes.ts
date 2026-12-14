import qrcode from "qrcode-generator";

function tlv(tag: string, value: string): string {
	return `${tag}${String(value.length).padStart(2, "0")}${value}`;
}

/** CRC-16/CCITT-FALSE, the checksum EMVCo merchant-presented QR codes end with (tag 63). */
function crc16(input: string): string {
	let crc = 0xffff;
	for (let index = 0; index < input.length; index += 1) {
		crc ^= input.charCodeAt(index) << 8;
		for (let bit = 0; bit < 8; bit += 1) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
	}
	return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** The demo merchant ID printed under the QR code. Fictional: banking apps will read the code but nothing can be paid. */
export const QRIS_NMID = "ID1026012345678";

/** A dynamic EMVCo-style QRIS payload carrying the amount and the order number. */
export function qrisPayload(amount: number, reference: string): string {
	const merchant = tlv("00", "ID.HOLLM.DEMO") + tlv("01", "936000990000012027") + tlv("02", QRIS_NMID) + tlv("03", "UMI");
	const body =
		tlv("00", "01") +
		tlv("01", "12") +
		tlv("26", merchant) +
		tlv("52", "5065") +
		tlv("53", "360") +
		tlv("54", String(Math.round(amount))) +
		tlv("58", "ID") +
		tlv("59", "HOLLM DEMO") +
		tlv("60", "JAKARTA SELATAN") +
		tlv("61", "12160") +
		tlv("62", tlv("01", reference.slice(0, 25)));
	const withCrcTag = `${body}6304`;
	return `${withCrcTag}${crc16(withCrcTag)}`;
}

/** SVG path and module count of a QR code, drawn with qrcode-generator so React can render it inline. */
export function qrPath(data: string): { path: string; size: number } {
	const qr = qrcode(0, "M");
	qr.addData(data);
	qr.make();
	const count = qr.getModuleCount();
	let path = "";
	for (let row = 0; row < count; row += 1) {
		for (let col = 0; col < count; col += 1) if (qr.isDark(row, col)) path += `M${col} ${row}h1v1h-1z`;
	}
	return { path, size: count };
}

/** Code 128 (set B) bar widths for shipping labels: alternating bar and space widths in modules. */
const CODE128: string[] = [
	"212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

/** Returns bar rectangles (x, width) in modules plus the total width, for an inline SVG barcode. */
export function code128Bars(text: string): { bars: { x: number; w: number }[]; width: number } {
	const codes = [104];
	for (const char of text) {
		const value = char.charCodeAt(0) - 32;
		codes.push(value >= 0 && value < 95 ? value : 0);
	}
	const checksum = codes.reduce((sum, code, index) => sum + code * (index === 0 ? 1 : index), 0) % 103;
	codes.push(checksum, 106);
	const bars: { x: number; w: number }[] = [];
	let x = 10;
	for (const code of codes) {
		const pattern = CODE128[code] ?? "";
		pattern.split("").forEach((digit, index) => {
			const width = Number(digit);
			if (index % 2 === 0) bars.push({ x, w: width });
			x += width;
		});
	}
	return { bars, width: x + 10 };
}
