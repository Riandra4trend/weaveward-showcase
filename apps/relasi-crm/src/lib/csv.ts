/** RFC 4180 parser: quoted fields, escaped quotes, commas and newlines inside quotes, CRLF or LF. */
export function parseCsv(text: string): string[][] {
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let quoted = false;
	const source = text.replace(/^\ufeff/, "");
	for (let i = 0; i < source.length; i += 1) {
		const char = source[i];
		if (quoted) {
			if (char === '"') {
				if (source[i + 1] === '"') {
					field += '"';
					i += 1;
				} else quoted = false;
			} else field += char;
			continue;
		}
		if (char === '"') quoted = true;
		else if (char === "," || char === ";") {
			row.push(field);
			field = "";
		} else if (char === "\n" || char === "\r") {
			if (char === "\r" && source[i + 1] === "\n") i += 1;
			row.push(field);
			if (row.some((cell) => cell.trim() !== "")) rows.push(row);
			row = [];
			field = "";
		} else field += char;
	}
	row.push(field);
	if (row.some((cell) => cell.trim() !== "")) rows.push(row);
	return rows;
}

function escapeCell(value: unknown): string {
	const text = value === null || value === undefined ? "" : String(value);
	return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: string[], rows: unknown[][]): string {
	return [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}

/** Saves a CSV in the browser; nothing leaves the device. */
export function downloadCsv(filename: string, header: string[], rows: unknown[][]): void {
	const blob = new Blob([`\ufeff${toCsv(header, rows)}`], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
