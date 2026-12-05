import { encode } from "uqr";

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

/**
 * Builds a dynamic EMVCo-style QRIS payload with the amount and bill reference. The merchant
 * identifiers are fictional, so a banking app will read the code but no payment can be made.
 */
export function qrisPayload({ amount, reference, city, postal }: { amount: number; reference: string; city: string; postal: string }): string {
	const merchant = tlv("00", "ID.KASIRA.DEMO") + tlv("01", "936000990000012026") + tlv("02", "KSRDEMO0001") + tlv("03", "UMI");
	const body =
		tlv("00", "01") +
		tlv("01", "12") +
		tlv("26", merchant) +
		tlv("52", "5814") +
		tlv("53", "360") +
		tlv("54", String(Math.round(amount))) +
		tlv("58", "ID") +
		tlv("59", "LUMBUNG ROTI KOPI DEMO") +
		tlv("60", city.toUpperCase().slice(0, 15)) +
		tlv("61", postal) +
		tlv("62", tlv("01", reference.slice(0, 25)) + tlv("07", "KASIRA01"));
	const withCrcTag = `${body}6304`;
	return `${withCrcTag}${crc16(withCrcTag)}`;
}

/** Returns the SVG path and module count for a QR code, so React can render it inline. */
export function qrPath(data: string): { path: string; size: number } {
	const qr = encode(data, { ecc: "M", border: 2 });
	let path = "";
	qr.data.forEach((row, y) => {
		row.forEach((dark, x) => {
			if (dark) path += `M${x} ${y}h1v1h-1z`;
		});
	});
	return { path, size: qr.size };
}
