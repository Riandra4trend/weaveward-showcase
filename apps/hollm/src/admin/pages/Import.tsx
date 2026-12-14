import { clsx } from "clsx";
import { CheckCircle2, FileText, Upload } from "lucide-react";
import { type ChangeEvent, type DragEvent, useMemo, useRef, useState } from "react";
import { ActionError, importProducts } from "../../db/actions";
import { CATEGORY_ADMIN_LABEL } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import { isoDay, kg, num, rp } from "../../lib/format";
import { Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, ButtonLink, Checkbox, Ico } from "../../ui/primitives";
import { useNow } from "../data";
import sampleCsv from "../import/sample-shopee.csv?raw";
import { FIELD_LABEL, type FieldKey, guessCategory, guessMapping, guessType, type ImportRow, parseCsv, type RowStatus, rowStatuses, rowsFrom, STATUS_LABEL, toProduct } from "../import/shopee";
import { Card, CardTitle, MiniInput, MiniSelect, PageHeader, SectionTitle, Table, tdClass, thClass } from "../ui";

interface LoadedFile {
	name: string;
	size: number;
	table: string[][];
}

const STATUS_TONE: Record<RowStatus, "sage" | "caramel" | "error"> = { ok: "sage", weight: "caramel", price: "caramel", name: "caramel", duplicate: "error" };

function fileSize(bytes: number): string {
	return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

export function ImportPage() {
	const now = useNow();
	const { products } = useCatalog();
	const toast = useToast();
	const inputRef = useRef<HTMLInputElement>(null);
	const [file, setFile] = useState<LoadedFile | null>(null);
	const [mapping, setMapping] = useState<FieldKey[]>([]);
	const [edits, setEdits] = useState<Record<number, Partial<ImportRow>>>({});
	const [unchecked, setUnchecked] = useState<Set<number>>(new Set());
	const [fixing, setFixing] = useState<number | null>(null);
	const [dragOver, setDragOver] = useState(false);
	const [result, setResult] = useState<number | null>(null);
	const [busy, setBusy] = useState(false);

	const load = (name: string, text: string, size: number) => {
		const table = parseCsv(text);
		if (table.length < 2) {
			toast({ tone: "error", title: "File kosong atau tidak terbaca", description: "Pastikan file CSV punya baris judul kolom dan minimal satu baris produk." });
			return;
		}
		setFile({ name, size, table });
		setMapping(guessMapping(table[0] ?? []));
		setEdits({});
		setUnchecked(new Set());
		setResult(null);
		toast({ title: `${num(table.length - 1)} baris terbaca`, description: name });
	};

	const readFile = async (picked: File | undefined) => {
		if (!picked) return;
		if (!/\.csv$/i.test(picked.name)) {
			toast({ tone: "error", title: "Format belum didukung", description: "Simpan file Shopee sebagai CSV (UTF-8) lalu unggah lagi." });
			return;
		}
		load(picked.name, await picked.text(), picked.size);
	};

	const onInput = (event: ChangeEvent<HTMLInputElement>) => {
		void readFile(event.target.files?.[0]);
		event.target.value = "";
	};
	const onDrop = (event: DragEvent<HTMLDivElement>) => {
		event.preventDefault();
		setDragOver(false);
		void readFile(event.dataTransfer.files[0]);
	};

	const sampleName = `mass_update_hollm_${isoDay(now).replace(/-/g, "")}.csv`;
	const loadSample = () => load(sampleName, sampleCsv, new Blob([sampleCsv]).size);

	const rows = useMemo(() => (file ? rowsFrom(file.table, mapping).map((row, index) => ({ ...row, ...edits[index] })) : []), [file, mapping, edits]);
	const existingSkus = useMemo(() => new Set(products.map((product) => product.sku.toUpperCase())), [products]);
	const statuses = useMemo(() => rowStatuses(rows, existingSkus), [rows, existingSkus]);
	const readyCount = statuses.filter((status) => status === "ok").length;
	const selected = rows.map((_, index) => index).filter((index) => statuses[index] === "ok" && !unchecked.has(index));
	const missingName = file && !mapping.includes("name");
	const step = result !== null ? 3 : file ? 2 : 1;

	const toggle = (index: number, checked: boolean) =>
		setUnchecked((current) => {
			const next = new Set(current);
			if (checked) next.delete(index);
			else next.add(index);
			return next;
		});

	const runImport = async () => {
		if (selected.length === 0) return;
		setBusy(true);
		try {
			const taken = new Set(products.map((product) => product.id));
			let sku = Math.max(1000, ...products.map((product) => Number(product.sku.replace(/\D/g, "")) || 0), ...rows.map((row) => Number(row.sku.replace(/\D/g, "")) || 0));
			const nextSku = () => `HL-${++sku}`;
			const list = selected.map((index) => toProduct(rows[index] as ImportRow, taken, nextSku, Date.now()));
			const count = await importProducts(list);
			setResult(count);
			toast({ title: `${num(count)} produk berhasil diimport`, description: "Produk langsung tampil di aplikasi." });
		} catch (caught) {
			toast({ tone: "error", title: caught instanceof ActionError ? caught.message : "Import gagal, coba lagi" });
		} finally {
			setBusy(false);
		}
	};

	const reset = () => {
		setFile(null);
		setResult(null);
		setMapping([]);
	};

	return (
		<div className={clsx(step === 2 && "pb-40 md:pb-24")}>
			<PageHeader title="Import dari Shopee" subtitle="Unggah file CSV hasil ekspor Shopee Seller Centre" />

			<ol className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3" aria-label="Langkah import">
				{["Unggah file", "Periksa data", "Import"].map((label, index) => {
					const number = index + 1;
					const state = number < step ? "done" : number === step ? "current" : "todo";
					return (
						<li key={label} className="flex items-center gap-4" aria-current={state === "current" ? "step" : undefined}>
							<span className={clsx("grid size-8 place-items-center rounded-full text-[13px] font-semibold", state === "todo" ? "border border-line bg-cream text-muted-ink" : "bg-sage-dark text-white")}>{number}</span>
							<span className={clsx("text-[14.5px]", state === "todo" ? "text-muted-ink" : "font-semibold text-ink")}>{label}</span>
							{index < 2 && <span aria-hidden className={clsx("hidden h-px w-16 sm:block", number < step ? "bg-sage-dark" : "bg-line")} />}
						</li>
					);
				})}
			</ol>

			{step === 3 ? (
				<Card className="mt-7 flex flex-col items-center px-6 py-12 text-center">
					<span className="grid size-16 place-items-center rounded-full bg-sage-light text-sage-dark">
						<Ico icon={CheckCircle2} size={28} />
					</span>
					<h2 className="t-h3 mt-5 text-ink">{num(result ?? 0)} produk masuk katalog</h2>
					<p className="t-body mt-2 max-w-md text-muted-ink">Produk dari {file?.name} sudah tampil di aplikasi dengan ilustrasi sesuai jenis part. Periksa harga dan stok di daftar produk sebelum promosi.</p>
					<div className="mt-7 flex flex-wrap justify-center gap-3">
						<Button variant="outline" size="md" onClick={reset}>
							Import file lain
						</Button>
						<ButtonLink to="/admin/produk" size="md">
							Lihat daftar produk
						</ButtonLink>
					</div>
				</Card>
			) : (
				<>
					<div
						onDragOver={(event) => {
							event.preventDefault();
							setDragOver(true);
						}}
						onDragLeave={() => setDragOver(false)}
						onDrop={onDrop}
						className={clsx("mt-7 rounded-admin border border-dashed px-5 py-7 md:px-8", dragOver ? "border-sage-dark bg-sage-light" : "border-muted bg-white")}
					>
						<input ref={inputRef} id="import-file" type="file" accept=".csv,text/csv" onChange={onInput} className="sr-only" aria-label="Pilih file CSV" />
						{file ? (
							<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
								<Ico icon={FileText} size={34} className="text-sage-dark" />
								<div className="min-w-0 flex-1">
									<p className="font-semibold break-all text-ink">{file.name}</p>
									<p className="t-body-sm mt-1 text-muted-ink">
										{fileSize(file.size)} · {num(file.table.length - 1)} baris terbaca · diunggah baru saja
									</p>
								</div>
								<button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 self-start text-[14px] font-semibold text-sage-dark hover:underline sm:self-center">
									Ganti file
								</button>
							</div>
						) : (
							<div className="flex flex-col items-center py-6 text-center">
								<Ico icon={Upload} size={30} className="text-sage-dark" />
								<p className="mt-4 text-[16px] font-semibold text-ink">Seret file CSV ke sini</p>
								<p className="t-body-sm mt-1 max-w-md text-muted-ink">Di Shopee Seller Centre buka Produk Saya, pilih Update Massal, unduh file lalu simpan sebagai CSV. Kolom Nama Produk, Harga, Stok dan Berat wajib ada.</p>
								<div className="mt-6 flex flex-wrap justify-center gap-3">
									<Button size="md" onClick={() => inputRef.current?.click()}>
										Pilih file
									</Button>
									<Button variant="outline" size="md" onClick={loadSample}>
										Pakai file contoh
									</Button>
								</div>
							</div>
						)}
					</div>

					{file && (
						<>
							<Card className="mt-6 p-5 md:p-6">
								<CardTitle sub="Kolom dikenali otomatis. Ubah jika judul kolom di file kamu berbeda.">Pencocokan kolom</CardTitle>
								<div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
									{(file.table[0] ?? []).map((header, index) => (
										<MiniSelect
											key={`${header}-${index}`}
											label={header || `Kolom ${index + 1}`}
											value={mapping[index] ?? "ignore"}
											onChange={(event) => setMapping((current) => current.map((value, position) => (position === index ? (event.target.value as FieldKey) : value)))}
										>
											{(Object.keys(FIELD_LABEL) as FieldKey[]).map((key) => (
												<option key={key} value={key}>
													{FIELD_LABEL[key]}
												</option>
											))}
										</MiniSelect>
									))}
								</div>
								{missingName && <p className="t-body-sm mt-3 text-error-ink">Pilih kolom untuk Nama produk agar data bisa diperiksa.</p>}
							</Card>

							<SectionTitle
								className="mt-9"
								extra={
									<div className="flex gap-2">
										<Badge tone="sage">{num(readyCount)} siap</Badge>
										{rows.length - readyCount > 0 && <Badge tone="caramel">{num(rows.length - readyCount)} perlu dicek</Badge>}
									</div>
								}
							>
								Pratinjau data
							</SectionTitle>

							<Table
								caption="Pratinjau baris file Shopee"
								className="mt-4 hidden lg:block"
								head={
									<>
										<th className={thClass}>
											<span className="sr-only">Pilih</span>
										</th>
										<th className={thClass}>Nama produk (Shopee)</th>
										<th className={thClass}>Kategori</th>
										<th className={thClass}>Harga</th>
										<th className={thClass}>Stok</th>
										<th className={thClass}>Berat</th>
										<th className={thClass}>Status</th>
									</>
								}
							>
								{rows.map((row, index) => {
									const status = statuses[index] ?? "ok";
									return (
										<tr key={row.line}>
											<td className={`${tdClass} w-14`}>
												<Checkbox checked={status === "ok" && !unchecked.has(index)} disabled={status !== "ok"} onChange={(checked) => toggle(index, checked)} srLabel={`Pilih ${row.name || `baris ${row.line}`}`} />
											</td>
											<td className={tdClass}>
												{row.name || <span className="text-muted-ink">Baris {row.line} tanpa nama</span>}
												{row.sku && <span className="t-body-sm block text-muted-ink">{row.sku}</span>}
											</td>
											<td className={`${tdClass} whitespace-nowrap`}>{CATEGORY_ADMIN_LABEL[guessCategory(guessType(row.name))]}</td>
											<td className={`${tdClass} money whitespace-nowrap`}>{row.price ? rp(row.price) : "Kosong"}</td>
											<td className={tdClass}>{num(row.stock)}</td>
											<td className={`${tdClass} whitespace-nowrap`}>{row.weightGram ? kg(row.weightGram / 1000) : "Kosong"}</td>
											<td className={tdClass}>
												<div className="flex items-center gap-2">
													<Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
													{status !== "ok" && (
														<button type="button" onClick={() => setFixing(index)} className="min-h-11 px-1 text-[13px] font-semibold text-sage-dark hover:underline">
															Perbaiki
														</button>
													)}
												</div>
											</td>
										</tr>
									);
								})}
							</Table>

							<ul className="mt-4 flex flex-col gap-3 lg:hidden">
								{rows.map((row, index) => {
									const status = statuses[index] ?? "ok";
									return (
										<li key={row.line} className="flex gap-3 rounded-admin border border-line bg-white p-4">
											<Checkbox checked={status === "ok" && !unchecked.has(index)} disabled={status !== "ok"} onChange={(checked) => toggle(index, checked)} srLabel={`Pilih ${row.name || `baris ${row.line}`}`} className="self-start" />
											<div className="min-w-0 flex-1">
												<p className="font-medium text-ink">{row.name || `Baris ${row.line} tanpa nama`}</p>
												<p className="t-body-sm mt-1 text-muted-ink">
													{CATEGORY_ADMIN_LABEL[guessCategory(guessType(row.name))]} · {row.price ? rp(row.price) : "Harga kosong"} · Stok {num(row.stock)} · {row.weightGram ? kg(row.weightGram / 1000) : "Berat kosong"}
												</p>
												<div className="mt-2 flex flex-wrap items-center gap-2">
													<Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
													{status !== "ok" && (
														<button type="button" onClick={() => setFixing(index)} className="min-h-11 px-1 text-[13px] font-semibold text-sage-dark hover:underline">
															Perbaiki
														</button>
													)}
												</div>
											</div>
										</li>
									);
								})}
							</ul>

							<div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white md:left-[76px] lg:left-[248px]">
								<div className="mx-auto flex max-w-[1520px] flex-col gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex-row md:items-center md:px-6 lg:px-8">
									<p className="t-body flex-1 text-muted-ink">
										{num(selected.length)} dari {num(rows.length)} produk dipilih · foto memakai ilustrasi sesuai jenis part
									</p>
									<div className="flex gap-3">
										<Button variant="outline" size="md" onClick={reset} className="flex-1 md:w-[140px] md:flex-none">
											Kembali
										</Button>
										<Button size="md" onClick={runImport} disabled={busy || selected.length === 0} className="flex-[2] md:flex-none">
											Import {num(selected.length)} produk
										</Button>
									</div>
								</div>
							</div>
						</>
					)}
				</>
			)}

			{fixing !== null && rows[fixing] && (
				<FixDialog
					row={rows[fixing]}
					status={statuses[fixing] ?? "ok"}
					onClose={() => setFixing(null)}
					onSave={(changes) => {
						setEdits((current) => ({ ...current, [fixing]: { ...current[fixing], ...changes } }));
						toggle(fixing, true);
						setFixing(null);
						toast({ title: "Baris diperbarui", description: "Status baris dihitung ulang." });
					}}
				/>
			)}
		</div>
	);
}

function FixDialog({ row, status, onClose, onSave }: { row: ImportRow; status: RowStatus; onClose: () => void; onSave: (changes: Partial<ImportRow>) => void }) {
	const [name, setName] = useState(row.name);
	const [sku, setSku] = useState(row.sku);
	const [price, setPrice] = useState(row.price ? String(row.price) : "");
	const [weight, setWeight] = useState(row.weightGram ? String(row.weightGram) : "");
	return (
		<Dialog
			open
			onClose={onClose}
			title={`Perbaiki baris ${row.line}`}
			description={STATUS_LABEL[status]}
			variant="center"
			width="28rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Batal
					</Button>
					<Button size="md" onClick={() => onSave({ name: name.trim(), sku: sku.trim().toUpperCase(), price: Number(price) || null, weightGram: Number(weight) || null })}>
						Simpan baris
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-4">
				<MiniInput label="Nama produk" value={name} onChange={(event) => setName(event.target.value)} />
				<MiniInput label="SKU" value={sku} onChange={(event) => setSku(event.target.value)} placeholder="Kosongkan untuk SKU otomatis" />
				<div className="grid grid-cols-2 gap-3">
					<MiniInput label="Harga (Rp)" inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value.replace(/\D/g, ""))} />
					<MiniInput label="Berat (gram)" inputMode="numeric" value={weight} onChange={(event) => setWeight(event.target.value.replace(/\D/g, ""))} />
				</div>
				{status === "duplicate" && <p className="t-body-sm text-muted-ink">SKU ini sudah dipakai. Ganti SKU atau kosongkan agar HOLLM membuat SKU baru.</p>}
			</div>
		</Dialog>
	);
}
