import { CATEGORIES, CONDITION_LABEL, SERIES, TYPE_IMAGE } from "../../db/catalog";
import type { BrandId, CategoryId, Condition, Product } from "../../db/schema";
import { slugify } from "../../lib/format";

/**
 * RFC 4180 CSV: quoted fields, commas and line breaks inside quotes, doubled quotes as escapes.
 * The delimiter is a comma, or a semicolon when the header row uses semicolons (spreadsheet exports in id-ID).
 */
export function parseCsv(text: string): string[][] {
	const source = text.replace(/^\ufeff/, "");
	const firstLine = source.slice(0, source.indexOf("\n") === -1 ? undefined : source.indexOf("\n"));
	const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let quoted = false;
	for (let index = 0; index < source.length; index += 1) {
		const char = source[index];
		if (quoted) {
			if (char === '"') {
				if (source[index + 1] === '"') {
					field += '"';
					index += 1;
				} else quoted = false;
			} else field += char;
			continue;
		}
		if (char === '"') quoted = true;
		else if (char === delimiter) {
			row.push(field);
			field = "";
		} else if (char === "\n" || char === "\r") {
			if (char === "\r" && source[index + 1] === "\n") index += 1;
			row.push(field);
			field = "";
			if (row.some((cell) => cell.trim() !== "")) rows.push(row);
			row = [];
		} else field += char;
	}
	row.push(field);
	if (row.some((cell) => cell.trim() !== "")) rows.push(row);
	return rows;
}

export type FieldKey = "name" | "category" | "price" | "stock" | "weight" | "sku" | "description" | "length" | "width" | "height" | "ignore";

export const FIELD_LABEL: Record<FieldKey, string> = {
	name: "Nama produk",
	category: "Kategori",
	price: "Harga",
	stock: "Stok",
	weight: "Berat (gram)",
	sku: "SKU",
	description: "Deskripsi",
	length: "Panjang (cm)",
	width: "Lebar (cm)",
	height: "Tinggi (cm)",
	ignore: "Abaikan kolom",
};

const HEADER_GUESS: [RegExp, FieldKey][] = [
	[/nama/i, "name"],
	[/kategori/i, "category"],
	[/harga/i, "price"],
	[/stok/i, "stock"],
	[/berat/i, "weight"],
	[/sku/i, "sku"],
	[/deskripsi/i, "description"],
	[/panjang/i, "length"],
	[/lebar/i, "width"],
	[/tinggi/i, "height"],
];

export function guessMapping(headers: string[]): FieldKey[] {
	const used = new Set<FieldKey>();
	return headers.map((header) => {
		const hit = HEADER_GUESS.find(([pattern, key]) => pattern.test(header) && !used.has(key));
		if (!hit) return "ignore";
		used.add(hit[1]);
		return hit[1];
	});
}

export interface ImportRow {
	/** Row number in the file, counting the header as row 1. */
	line: number;
	name: string;
	categoryText: string;
	price: number | null;
	stock: number;
	weightGram: number | null;
	sku: string;
	description: string;
	dims: [number, number, number];
}

const toNumber = (value: string | undefined): number | null => {
	const clean = (value ?? "").replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
	if (!clean) return null;
	const parsed = Number(clean);
	return Number.isFinite(parsed) ? parsed : null;
};

export function rowsFrom(table: string[][], mapping: FieldKey[]): ImportRow[] {
	return table.slice(1).map((cells, index) => {
		const get = (key: FieldKey) => {
			const column = mapping.indexOf(key);
			return column === -1 ? "" : (cells[column] ?? "").trim();
		};
		let sku = get("sku").toUpperCase();
		if (/^\d+$/.test(sku)) sku = `HL-${sku}`;
		return {
			line: index + 2,
			name: get("name"),
			categoryText: get("category"),
			price: toNumber(get("price")),
			stock: Math.max(0, Math.round(toNumber(get("stock")) ?? 0)),
			weightGram: toNumber(get("weight")),
			sku,
			description: get("description"),
			dims: [toNumber(get("length")) ?? 20, toNumber(get("width")) ?? 10, toNumber(get("height")) ?? 10],
		};
	});
}

export type RowStatus = "ok" | "weight" | "duplicate" | "price" | "name";

export const STATUS_LABEL: Record<RowStatus, string> = {
	ok: "Siap import",
	weight: "Berat kosong",
	duplicate: "Duplikat SKU",
	price: "Harga kosong",
	name: "Nama kosong",
};

/** The first problem on a row; SKUs clash with the catalogue or with an earlier row of the same file. */
export function rowStatuses(rows: ImportRow[], existingSkus: Set<string>): RowStatus[] {
	const seen = new Set<string>();
	return rows.map((row) => {
		let status: RowStatus = "ok";
		if (!row.name) status = "name";
		else if (row.sku && (existingSkus.has(row.sku) || seen.has(row.sku))) status = "duplicate";
		else if (row.price === null || row.price <= 0) status = "price";
		else if (row.weightGram === null || row.weightGram <= 0) status = "weight";
		if (row.sku) seen.add(row.sku);
		return status;
	});
}

const TYPE_KEYWORDS: [RegExp, string][] = [
	[/mesin/i, "Mesin"],
	[/drum unit/i, "Drum Unit"],
	[/blade/i, "Blade"],
	[/drum/i, "Drum OPC"],
	[/heat roller|upper roller/i, "Heat Roller"],
	[/pressure roller|lower roller/i, "Pressure Roller"],
	[/fixing film|film/i, "Fixing Film"],
	[/developer/i, "Developer"],
	[/toner/i, "Toner"],
	[/pickup/i, "Pickup Roller"],
	[/feed roller/i, "Feed Roller"],
	[/separation|pad/i, "Separation Pad"],
	[/bushing/i, "Bushing"],
	[/gear/i, "Gear"],
	[/thermistor/i, "Thermistor"],
	[/thermostat|thermal fuse/i, "Thermostat"],
	[/sensor/i, "Sensor"],
];

export function guessType(name: string): string {
	return TYPE_KEYWORDS.find(([pattern]) => pattern.test(name))?.[1] ?? "Gear";
}

export function guessCategory(type: string): CategoryId {
	return CATEGORIES.find((category) => category.types.includes(type))?.id ?? "gear";
}

export function guessBrand(name: string): BrandId {
	if (/fuji|xerox|docucentre|dc-/i.test(name)) return "fuji";
	if (/konica|minolta|bizhub/i.test(name)) return "konica";
	if (/ricoh|aficio|\bmp\s?\d/i.test(name)) return "ricoh";
	return "canon";
}

export function guessCondition(name: string): Condition {
	if (/rekondisi/i.test(name)) return "rekondisi";
	if (/original/i.test(name)) return "original";
	return "compatible";
}

const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Machine models from SERIES that the product name mentions, for example "iR 5000 6000" fits iR 5000 and iR 6000. */
function guessCompat(name: string, brand: BrandId): { compat: string[]; series: string[] } {
	const flat = squash(name);
	const compat: string[] = [];
	const series: string[] = [];
	for (const family of Object.values(SERIES)) {
		if (family.brand !== brand) continue;
		const hits = family.models.filter((model) => {
			const number = model.replace(/^\D+/, "");
			return flat.includes(squash(model)) || (number.length >= 3 && new RegExp(`\\b${number.replace(/\W/g, "\\W?")}\\b`, "i").test(name));
		});
		if (hits.length > 0) {
			compat.push(...hits.filter((model) => !compat.includes(model)));
			series.push(family.label);
		}
	}
	return { compat, series };
}

export function toProduct(row: ImportRow, takenIds: Set<string>, nextSku: () => string, now: number): Product {
	const type = guessType(row.name);
	const category = guessCategory(type);
	const brand = guessBrand(row.name);
	const condition = guessCondition(row.name);
	const { compat, series } = guessCompat(row.name, brand);
	let id = slugify(row.name);
	if (takenIds.has(id)) {
		let suffix = 2;
		while (takenIds.has(`${id}-${suffix}`)) suffix += 1;
		id = `${id}-${suffix}`;
	}
	takenIds.add(id);
	const price = row.price ?? 0;
	return {
		id,
		sku: row.sku || nextSku(),
		name: row.name,
		brand,
		category,
		type,
		image: TYPE_IMAGE[type] ?? "gear",
		condition,
		price,
		stock: row.stock,
		variants: [{ name: CONDITION_LABEL[condition], condition, price, stock: row.stock }],
		compat,
		series,
		weightKg: Math.round(((row.weightGram ?? 0) / 1000) * 100) / 100,
		dims: row.dims,
		description: row.description || row.name,
		warrantyDays: category === "mesin" ? 90 : 7,
		visible: true,
		featured: false,
		sold: 0,
		rating: 0,
		reviews: 0,
		createdAt: now,
		source: "shopee",
	};
}
