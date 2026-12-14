import { clsx } from "clsx";
import { PackageX, Plus, Star, Trash2, X } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ActionError, saveProduct } from "../../db/actions";
import { BRANDS, CONDITION_LABEL, SERIES, TYPE_IMAGE } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import type { BrandId, CategoryId, Condition, ImageKey, Product } from "../../db/schema";
import { rp, slugify, uid } from "../../lib/format";
import { IMAGE_ALT, PRODUCT_IMAGE } from "../../lib/images";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, ButtonLink, Chip, EmptyState, Ico, ProductImage, Radio, SelectField, TextArea, TextField, Toggle } from "../../ui/primitives";
import { Card, CardTitle, decimalText, digits, MiniInput, PageHeader, parseDecimal } from "../ui";

const IMAGE_KEYS = Object.keys(PRODUCT_IMAGE) as ImageKey[];
const MAX_PHOTOS = 8;

interface VariantDraft {
	key: string;
	name: string;
	condition: Condition;
	price: string;
	compareAt: string;
	stock: string;
}

interface Draft {
	name: string;
	category: CategoryId;
	type: string;
	brand: BrandId;
	description: string;
	compat: string[];
	photos: ImageKey[];
	variants: VariantDraft[];
	weight: string;
	dims: [string, string, string];
	visible: boolean;
	featured: boolean;
	kondisi: "baru" | "rekondisi";
}

type Errors = Record<string, string>;

function toDraft(product: Product | undefined): Draft {
	if (!product)
		return {
			name: "",
			category: "fuser",
			type: "Heat Roller",
			brand: "canon",
			description: "",
			compat: [],
			photos: ["heat"],
			variants: [{ key: uid("v"), name: "Compatible", condition: "compatible", price: "", compareAt: "", stock: "" }],
			weight: "",
			dims: ["", "", ""],
			visible: true,
			featured: false,
			kondisi: "baru",
		};
	return {
		name: product.name,
		category: product.category,
		type: product.type,
		brand: product.brand,
		description: product.description,
		compat: product.compat,
		photos: [product.image, ...(product.gallery ?? [])],
		variants: product.variants.map((variant) => ({ key: uid("v"), name: variant.name, condition: variant.condition, price: String(variant.price), compareAt: variant.compareAt ? String(variant.compareAt) : "", stock: String(variant.stock) })),
		weight: decimalText(product.weightKg),
		dims: [String(product.dims[0]), String(product.dims[1]), String(product.dims[2])],
		visible: product.visible,
		featured: product.featured,
		kondisi: product.variants.every((variant) => variant.condition === "rekondisi") ? "rekondisi" : "baru",
	};
}

export function ProductEditorPage() {
	const { id } = useParams();
	const { productMap } = useCatalog();
	const product = id ? productMap.get(id) : undefined;
	if (id && !product)
		return (
			<div className="rounded-admin border border-line bg-white">
				<h1 className="sr-only">Produk tidak ditemukan</h1>
				<EmptyState icon={PackageX} title="Produk tidak ditemukan" action={<ButtonLink to="/admin/produk">Kembali ke produk</ButtonLink>}>
					Produk ini mungkin sudah dihapus.
				</EmptyState>
			</div>
		);
	return <Editor key={id ?? "baru"} product={product} />;
}

function Editor({ product }: { product: Product | undefined }) {
	const { products, categories } = useCatalog();
	const navigate = useNavigate();
	const toast = useToast();
	const [draft, setDraft] = useState<Draft>(() => toDraft(product));
	const [errors, setErrors] = useState<Errors>({});
	const [picker, setPicker] = useState(false);
	const [model, setModel] = useState("");
	const [saving, setSaving] = useState(false);

	const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));
	const setVariant = (key: string, changes: Partial<VariantDraft>) => setDraft((current) => ({ ...current, variants: current.variants.map((variant) => (variant.key === key ? { ...variant, ...changes } : variant)) }));

	const category = categories.find((item) => item.id === draft.category);
	const brandSeries = useMemo(() => Object.values(SERIES).filter((series) => series.brand === draft.brand), [draft.brand]);
	const suggested = brandSeries.flatMap((series) => series.models);
	const extraModels = draft.compat.filter((item) => !suggested.includes(item));

	const toggleModel = (name: string) => set("compat", draft.compat.includes(name) ? draft.compat.filter((item) => item !== name) : [...draft.compat, name]);
	const addModel = () => {
		const clean = model.trim();
		if (clean && !draft.compat.includes(clean)) set("compat", [...draft.compat, clean]);
		setModel("");
	};
	const onModelKey = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Enter") {
			event.preventDefault();
			addModel();
		}
	};

	const setKondisi = (kondisi: Draft["kondisi"]) =>
		setDraft((current) => ({
			...current,
			kondisi,
			variants: current.variants.map((variant) => ({ ...variant, condition: kondisi === "rekondisi" ? "rekondisi" : variant.condition === "rekondisi" ? "compatible" : variant.condition })),
		}));

	const validate = (): Errors => {
		const next: Errors = {};
		if (draft.name.trim().length < 5) next.name = "Nama produk minimal 5 karakter";
		else if (!product && products.some((item) => item.name.trim().toLowerCase() === draft.name.trim().toLowerCase())) next.name = "Nama ini sudah dipakai produk lain";
		if (!draft.description.trim()) next.description = "Isi deskripsi produk";
		if (draft.variants.length === 0) next.variants = "Tambahkan minimal satu varian";
		for (const variant of draft.variants) {
			const price = Number(variant.price);
			if (!variant.name.trim()) next[`${variant.key}-name`] = "Isi nama varian";
			if (!variant.price || price <= 0) next[`${variant.key}-price`] = "Harga harus lebih dari 0";
			if (variant.compareAt && Number(variant.compareAt) <= price) next[`${variant.key}-compareAt`] = "Harga coret harus lebih tinggi dari harga";
			if (variant.stock === "" || Number(variant.stock) < 0) next[`${variant.key}-stock`] = "Stok minimal 0";
		}
		const names = draft.variants.map((variant) => variant.name.trim().toLowerCase());
		if (new Set(names).size !== names.length) next.variants = "Nama varian tidak boleh sama";
		const weight = parseDecimal(draft.weight);
		if (!(weight > 0)) next.weight = "Berat harus lebih dari 0";
		if (draft.dims.some((value) => !(parseDecimal(value) > 0))) next.dims = "Panjang, lebar dan tinggi harus lebih dari 0";
		return next;
	};

	const submit = async (event?: FormEvent) => {
		event?.preventDefault();
		const found = validate();
		setErrors(found);
		if (Object.keys(found).length > 0) {
			toast({ tone: "error", title: "Periksa kembali isian yang ditandai", description: Object.values(found)[0] });
			return;
		}
		let id = product?.id ?? slugify(draft.name);
		if (!product) {
			let suffix = 2;
			const base = id;
			while (products.some((item) => item.id === id)) id = `${base}-${suffix++}`;
		}
		const maxSku = Math.max(1000, ...products.map((item) => Number(item.sku.replace(/\D/g, "")) || 0));
		const variants = draft.variants.map((variant) => ({
			name: variant.name.trim(),
			condition: variant.condition,
			price: Number(variant.price),
			compareAt: variant.compareAt ? Number(variant.compareAt) : undefined,
			stock: Number(variant.stock),
		}));
		const series = Object.values(SERIES)
			.filter((item) => item.brand === draft.brand && item.models.some((name) => draft.compat.includes(name)))
			.map((item) => item.label);
		const first = variants[0];
		if (!first) return;
		const next: Product = {
			id,
			sku: product?.sku ?? `HL-${maxSku + 1}`,
			name: draft.name.trim(),
			brand: draft.brand,
			category: draft.category,
			type: draft.type,
			image: draft.photos[0] ?? TYPE_IMAGE[draft.type] ?? "drum",
			gallery: draft.photos.slice(1),
			condition: first.condition,
			price: first.price,
			compareAt: first.compareAt,
			stock: first.stock,
			variants,
			compat: draft.compat,
			series,
			weightKg: parseDecimal(draft.weight),
			dims: [parseDecimal(draft.dims[0]), parseDecimal(draft.dims[1]), parseDecimal(draft.dims[2])],
			description: draft.description.trim(),
			life: product?.life,
			warrantyDays: product?.warrantyDays ?? (draft.category === "mesin" ? 90 : 7),
			visible: draft.visible,
			featured: draft.featured,
			sold: product?.sold ?? 0,
			rating: product?.rating ?? 0,
			reviews: product?.reviews ?? 0,
			createdAt: product?.createdAt ?? Date.now(),
			source: product?.source ?? "admin",
		};
		setSaving(true);
		try {
			await saveProduct(next);
			toast({ title: product ? "Perubahan disimpan" : "Produk ditambahkan", description: next.name });
			navigate("/admin/produk");
		} catch (caught) {
			toast({ tone: "error", title: caught instanceof ActionError ? caught.message : "Produk gagal disimpan" });
		} finally {
			setSaving(false);
		}
	};

	const removePhoto = (index: number) => set("photos", draft.photos.filter((_, position) => position !== index));
	const makeCover = (index: number) => {
		const photo = draft.photos[index];
		if (!photo) return;
		set("photos", [photo, ...draft.photos.filter((_, position) => position !== index)]);
	};

	return (
		<form onSubmit={submit} noValidate>
			<PageHeader
				title={product ? "Edit Produk" : "Tambah Produk"}
				subtitle={
					<nav aria-label="Breadcrumb">
						<Link to="/admin/produk" className="inline-flex min-h-6 items-center hover:text-ink hover:underline">
							Produk
						</Link>{" "}
						› {product ? product.name : "Tambah baru"}
					</nav>
				}
				actions={
					<>
						<ButtonLink to="/admin/produk" variant="outline" size="md" className="flex-1 md:w-[140px] md:flex-none">
							Batal
						</ButtonLink>
						<Button type="submit" size="md" disabled={saving} className="flex-1 md:w-[164px] md:flex-none">
							Simpan
						</Button>
					</>
				}
			/>

			<div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_396px]">
				<Card className="p-5 md:p-6">
					<CardTitle sub="Maks. 8 foto, rasio 3:4. Foto pertama jadi cover.">Foto produk</CardTitle>
					<ul className="mt-4 flex flex-wrap gap-3">
						{draft.photos.map((photo, index) => (
							<li key={`${photo}-${index}`} className="relative">
								<ProductImage image={photo} className="h-[133px] w-[100px] rounded-control" />
								{index === 0 && <span className="absolute top-2 left-2 rounded-chip bg-sage-light px-2 py-0.5 text-[11px] font-semibold text-sage-dark">Cover</span>}
								<div className="absolute right-1 bottom-1 flex gap-1">
									{index > 0 && (
										<button type="button" onClick={() => makeCover(index)} aria-label={`Jadikan cover: ${IMAGE_ALT[photo]}`} className="grid size-11 place-items-center rounded-full bg-white/90 text-ink shadow-soft hover:bg-white">
											<Ico icon={Star} size={16} />
										</button>
									)}
									{draft.photos.length > 1 && (
										<button type="button" onClick={() => removePhoto(index)} aria-label={`Hapus foto: ${IMAGE_ALT[photo]}`} className="grid size-11 place-items-center rounded-full bg-white/90 text-ink shadow-soft hover:bg-white">
											<Ico icon={X} size={16} />
										</button>
									)}
								</div>
							</li>
						))}
						{draft.photos.length < MAX_PHOTOS && (
							<li>
								<button type="button" onClick={() => setPicker(true)} className="flex h-[133px] w-[100px] flex-col items-center justify-center gap-2 rounded-control border border-dashed border-muted text-muted-ink hover:border-sage-dark hover:text-sage-dark">
									<Ico icon={Plus} />
									<span className="text-[13px]">Tambah</span>
								</button>
							</li>
						)}
					</ul>

					<div className="mt-6 flex flex-col gap-5">
						<TextField label="Nama produk" value={draft.name} onChange={(event) => set("name", event.target.value)} error={errors.name} maxLength={90} />
						<div className="grid gap-5 md:grid-cols-2">
							<SelectField
								label="Kategori"
								value={draft.category}
								onChange={(event) => {
									const next = categories.find((item) => item.id === event.target.value);
									setDraft((current) => ({ ...current, category: event.target.value as CategoryId, type: next?.types[0] ?? current.type }));
								}}
							>
								{categories.map((item) => (
									<option key={item.id} value={item.id}>
										{item.name}
									</option>
								))}
							</SelectField>
							<SelectField label="Merek" value={draft.brand} onChange={(event) => set("brand", event.target.value as BrandId)}>
								{BRANDS.map((item) => (
									<option key={item.id} value={item.id}>
										{item.name}
									</option>
								))}
							</SelectField>
						</div>
						<SelectField label="Jenis part" value={draft.type} onChange={(event) => set("type", event.target.value)}>
							{(category?.types ?? [draft.type]).map((type) => (
								<option key={type} value={type}>
									{type}
								</option>
							))}
						</SelectField>
						<TextArea label="Deskripsi" rows={4} value={draft.description} onChange={(event) => set("description", event.target.value)} error={errors.description} />

						<fieldset>
							<legend className="t-label mb-2 block text-muted-ink">Cocok untuk mesin</legend>
							<div className="flex flex-wrap gap-2">
								{[...suggested, ...extraModels].map((name) => (
									<Chip key={name} active={draft.compat.includes(name)} onClick={() => toggleModel(name)} className="min-h-11 md:min-h-9">
										{name}
									</Chip>
								))}
							</div>
							<div className="mt-3 flex gap-2">
								<MiniInput label="Tambah model lain" hideLabel placeholder="Model lain, misalnya iR 7105" value={model} onChange={(event) => setModel(event.target.value)} onKeyDown={onModelKey} className="min-w-0 flex-1" />
								<Button variant="outline" size="md" onClick={addModel} disabled={!model.trim()}>
									Tambah
								</Button>
							</div>
						</fieldset>
					</div>

					<div className="mt-9 flex flex-wrap items-end justify-between gap-3">
						<CardTitle>Varian & harga</CardTitle>
						<Button
							variant="soft"
							size="sm"
							onClick={() => set("variants", [...draft.variants, { key: uid("v"), name: "", condition: draft.kondisi === "rekondisi" ? "rekondisi" : "compatible", price: "", compareAt: "", stock: "" }])}
						>
							<Ico icon={Plus} size={16} />
							Tambah varian
						</Button>
					</div>
					{errors.variants && (
						<p role="alert" className="t-body-sm mt-2 text-error-ink">
							{errors.variants}
						</p>
					)}
					<div className="mt-3 overflow-hidden rounded-admin border border-line">
						<div aria-hidden className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_80px_44px] gap-3 bg-cream px-4 py-3 xl:grid">
							{["Varian", "Kondisi", "Harga", "Harga coret", "Stok", ""].map((label) => (
								<span key={label || "aksi"} className="t-label text-muted-ink">
									{label}
								</span>
							))}
						</div>
						<ul className="divide-y divide-line">
							{draft.variants.map((variant, index) => (
								<li key={variant.key} className="grid grid-cols-2 gap-3 p-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_80px_44px] xl:items-start">
									<MiniInput label={`Nama varian ${index + 1}`} className="col-span-2 xl:col-span-1 xl:[&>label]:sr-only" value={variant.name} onChange={(event) => setVariant(variant.key, { name: event.target.value })} error={errors[`${variant.key}-name`]} />
									<div className="xl:[&>div>label]:sr-only">
										<VariantCondition value={variant.condition} locked={draft.kondisi === "rekondisi"} onChange={(condition) => setVariant(variant.key, { condition })} index={index} />
									</div>
									<MiniInput label="Harga" inputMode="numeric" className="xl:[&>label]:sr-only" placeholder="Rp" value={variant.price} onChange={(event) => setVariant(variant.key, { price: digits(event.target.value) })} error={errors[`${variant.key}-price`]} />
									<MiniInput label="Harga coret" inputMode="numeric" className="xl:[&>label]:sr-only" placeholder="Opsional" value={variant.compareAt} onChange={(event) => setVariant(variant.key, { compareAt: digits(event.target.value) })} error={errors[`${variant.key}-compareAt`]} />
									<MiniInput label="Stok" inputMode="numeric" className="xl:[&>label]:sr-only" value={variant.stock} onChange={(event) => setVariant(variant.key, { stock: digits(event.target.value) })} error={errors[`${variant.key}-stock`]} />
									<div className="flex items-end justify-end xl:items-start">
										<button
											type="button"
											onClick={() => set("variants", draft.variants.filter((item) => item.key !== variant.key))}
											disabled={draft.variants.length === 1}
											aria-label={`Hapus varian ${variant.name || index + 1}`}
											className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-error-light hover:text-error-ink disabled:opacity-30"
										>
											<Ico icon={Trash2} size={18} />
										</button>
									</div>
									{variant.price && <p className="t-body-sm col-span-2 text-muted-ink xl:col-span-6">Tampil di aplikasi: {rp(Number(variant.price))}{variant.compareAt && Number(variant.compareAt) > Number(variant.price) ? `, coret ${rp(Number(variant.compareAt))}` : ""}</p>}
								</li>
							))}
						</ul>
					</div>
				</Card>

				<Card className="p-5 md:p-6 xl:sticky xl:top-[96px]">
					<CardTitle>Berat & dimensi</CardTitle>
					<p className="t-body-sm mt-0.5 text-caramel-ink">Wajib untuk hitung ongkir</p>
					<TextField label="Berat (kg)" inputMode="decimal" className="mt-5" value={draft.weight} onChange={(event) => set("weight", event.target.value.replace(/[^\d,.]/g, ""))} error={errors.weight} />
					<fieldset className="mt-5">
						<legend className="sr-only">Dimensi paket dalam cm</legend>
						<div className="grid grid-cols-3 gap-3">
							{(["P (cm)", "L (cm)", "T (cm)"] as const).map((label, index) => (
								<MiniInput
									key={label}
									label={label}
									inputMode="decimal"
									value={draft.dims[index]}
									error={errors.dims && !(parseDecimal(draft.dims[index] ?? "") > 0) ? " " : undefined}
									onChange={(event) => {
										const dims = [...draft.dims] as Draft["dims"];
										dims[index] = event.target.value.replace(/[^\d,.]/g, "");
										set("dims", dims);
									}}
								/>
							))}
						</div>
						{errors.dims && <p className="t-body-sm mt-1.5 text-error-ink">{errors.dims}</p>}
					</fieldset>
					<div className="mt-6 flex flex-col gap-1">
						<Toggle checked={draft.visible} onChange={(value) => set("visible", value)} label="Tampilkan di aplikasi" className="w-full justify-between" />
						<Toggle checked={draft.featured} onChange={(value) => set("featured", value)} label="Tandai sebagai unggulan" className="w-full justify-between" />
					</div>
					<fieldset className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
						<legend className="sr-only">Kondisi</legend>
						<span aria-hidden className="t-body text-ink">
							Kondisi
						</span>
						<div className="flex gap-5">
							<Radio name="kondisi" checked={draft.kondisi === "baru"} onChange={() => setKondisi("baru")} label="Baru" />
							<Radio name="kondisi" checked={draft.kondisi === "rekondisi"} onChange={() => setKondisi("rekondisi")} label="Rekondisi" />
						</div>
					</fieldset>
				</Card>
			</div>

			<div className="print-hide fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-line bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
				<ButtonLink to="/admin/produk" variant="outline" size="md" className="flex-1">
					Batal
				</ButtonLink>
				<Button type="submit" size="md" disabled={saving} className="flex-1">
					Simpan
				</Button>
			</div>

			<Dialog open={picker} onClose={() => setPicker(false)} title="Tambah foto produk" description="Pilih ilustrasi part. Foto pertama jadi cover." variant="sheet" width="36rem">
				<ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
					{IMAGE_KEYS.map((key) => (
						<li key={key}>
							<button
								type="button"
								onClick={() => {
									if (draft.photos.length < MAX_PHOTOS) set("photos", [...draft.photos, key]);
									setPicker(false);
									toast({ title: "Foto ditambahkan" });
								}}
								className={clsx("block w-full rounded-control border-2 p-0.5 text-left", draft.photos.includes(key) ? "border-sage" : "border-transparent hover:border-line")}
							>
								<ProductImage image={key} className="aspect-[3/4] w-full rounded-control" />
							</button>
						</li>
					))}
				</ul>
			</Dialog>
		</form>
	);
}

function VariantCondition({ value, locked, onChange, index }: { value: Condition; locked: boolean; onChange: (value: Condition) => void; index: number }) {
	return (
		<div>
			<label htmlFor={`variant-condition-${index}`} className="t-label mb-1.5 block text-muted-ink">
				Kondisi
			</label>
			<select
				id={`variant-condition-${index}`}
				value={value}
				disabled={locked}
				onChange={(event) => onChange(event.target.value as Condition)}
				className="h-11 w-full rounded-control border border-line bg-white px-2.5 text-[14px] text-ink outline-none focus:border-sage-dark disabled:bg-cream"
			>
				{(locked ? (["rekondisi"] as Condition[]) : (["original", "compatible"] as Condition[])).map((condition) => (
					<option key={condition} value={condition}>
						{CONDITION_LABEL[condition]}
					</option>
				))}
			</select>
		</div>
	);
}
