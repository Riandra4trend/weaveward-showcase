/** Downloads rows as a UTF-8 CSV with a BOM so Excel opens rupiah amounts and names correctly. */
export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]): void {
	const escape = (value: string | number) => {
		const text = String(value);
		return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
	};
	const body = [header, ...rows].map((row) => row.map(escape).join(",")).join("\r\n");
	const blob = new Blob([`\ufeff${body}`], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}
