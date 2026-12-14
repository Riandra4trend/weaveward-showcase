import { clsx } from "clsx";
import { ArrowUpDown, ChevronRight, PackageSearch, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { BRAND_NAME, BRANDS, CONDITION_LABEL, SERIES } from "../../db/catalog";
import { useCartCount, useCatalog } from "../../db/hooks";
import type { BrandId, CategoryId, Condition, Product } from "../../db/schema";
import { num, rp } from "../../lib/format";
import { PHOTO } from "../../lib/images";
import { Dialog } from "../../ui/overlay";
import { Button, Chip, CountBadge, EmptyState, IconLink, ProductImage, Radio, Toggle } from "../../ui/primitives";
import { ProductCard } from "../cards";
import { Screen, useShopUi } from "../chrome";
import { activeFilterCount, applyFilters, type Filters, readFilters, SORT_LABEL, type SortKey, writeFilters } from "../query";

/* ------------------------------------------------------------------ 2.2 Kategori */

export function Categories() {
	const { categories, shopProducts } = useCatalog();
	const [params, setParams] = useSearchParams();
	const brand = (BRANDS.find((item) => item.id === params.get("merek"))?.id ?? "canon") as BrandId;
	const series = Object.values(SERIES).filter((item) => item.brand === brand);
	const counts = useMemo(() => {
		const map = new Map<CategoryId, number>();
		for (const product of shopProducts) if (product.brand === brand) map.set(product.category, (map.get(product.category) ?? 0) + 1);
		return map;
	}, [shopProducts, brand]);

	return (
		<Screen title="Kategori" desktopTitle="Kategori sparepart" subtitle="Pilih merek mesin, lalu kategori atau seri mesinnya." crumbs={[{ label: "Kategori" }]} tabs actions={<IconLink to="/cari" label="Cari sparepart" icon={Search} />}>
			<div role="tablist" aria-label="Merek mesin" className="flex border-b border-line md:px-4 lg:px-0">
				{BRANDS.map((item) => {
					const active = item.id === brand;
					return (
						<button
							key={item.id}
							type="button"
							role="tab"
							aria-selected={active}
							onClick={() => setParams({ merek: item.id }, { replace: true })}
							className={clsx("relative h-[52px] flex-1 text-[13.5px] font-semibold tracking-[0.12em] uppercase transition-colors lg:flex-none lg:px-8", active ? "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-ink" : "text-muted-ink hover:text-ink")}
						>
							{item.tab}
						</button>
					);
				})}
			</div>
			<div role="tabpanel" aria-label={BRAND_NAME[brand]} className="px-5 pt-5 md:px-8 lg:grid lg:grid-cols-[420px_1fr] lg:gap-10 lg:px-0 lg:pt-8">
				<div>
					<div className="relative overflow-hidden rounded-card">
						<img src={PHOTO.inside} alt="" width={900} height={1200} className="absolute inset-0 size-full object-cover" />
						<span aria-hidden className="absolute inset-0 bg-[#1d1c19]/55" />
						<div className="relative px-5 py-6 text-white lg:px-7 lg:py-9">
							<h2 className="font-serif text-[28px] leading-8 font-medium lg:text-[32px] lg:leading-9">Cari berdasarkan tipe mesin</h2>
							<p className="t-body mt-1 text-white">{series.flatMap((item) => item.models.slice(0, 1)).join(" · ")}</p>
							<ul className="mt-4 flex flex-wrap gap-2">
								{series.map((item) => (
									<li key={item.label}>
										<Link to={`/produk?merek=${brand}&seri=${encodeURIComponent(item.label)}`} className="inline-flex h-9 items-center rounded-chip border border-white/60 bg-white/10 px-3.5 text-[13px] font-medium text-white backdrop-blur hover:bg-white/25">
											{item.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					</div>
					<p className="t-body-sm mt-4 hidden text-muted-ink lg:block">Tidak menemukan tipe mesinmu? Ketik nomor tipe di pencarian, misalnya “iR 6570” atau “MP 2014”, atau tanya CS lewat WhatsApp.</p>
				</div>
				<ul className="mt-4 divide-y divide-line md:grid md:grid-cols-2 md:gap-x-8 md:divide-y-0 lg:mt-0">
					{categories.map((category) => (
							<li key={category.id} className="md:border-b md:border-line">
								<Link to={`/kategori/${category.id}?merek=${brand}`} className="flex items-center gap-4 py-2.5 hover:bg-cream/60 lg:py-3.5">
									<ProductImage image={category.image} alt="" className="h-[66px] w-[66px] shrink-0 rounded-card" />
									<span className="min-w-0 flex-1">
										<span className="block text-[16px] leading-6 text-ink">{category.name}</span>
										<span className="t-body block text-muted-ink">{num(counts.get(category.id) ?? 0)} produk</span>
									</span>
									<ChevronRight aria-hidden size={20} strokeWidth={1.6} className="mr-1 text-muted-ink" />
								</Link>
							</li>
						))}
				</ul>
			</div>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 2.5 Filter & Urutkan */

const PRICE_STEP = 5000;

function FilterFields({ filters, onChange, scope, showSort }: { filters: Filters; onChange: (next: Filters) => void; scope: Product[]; showSort?: boolean }) {
	const { categoryMap, categories } = useCatalog();
	const category = filters.category ? categoryMap.get(filters.category) : undefined;
	const prices = scope.map((product) => product.price);
	const floor = prices.length ? Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP : 0;
	const ceiling = prices.length ? Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP : 1_000_000;
	const min = filters.min ?? floor;
	const max = filters.max ?? ceiling;
	const seriesOptions = Object.values(SERIES).filter((item) => (filters.brands.length ? filters.brands.includes(item.brand) : true) && scope.some((product) => product.series.includes(item.label)));
	const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
	const pct = (value: number) => (ceiling > floor ? ((value - floor) / (ceiling - floor)) * 100 : 0);

	return (
		<div className="space-y-6">
			{showSort && (
				<fieldset>
					<legend className="t-label text-muted-ink">Urutkan</legend>
					<div className="mt-2 grid grid-cols-2 gap-x-4">
						{(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
							<Radio key={key} name="urut" checked={filters.sort === key} onChange={() => onChange({ ...filters, sort: key })} label={SORT_LABEL[key]} />
						))}
					</div>
					<hr className="mt-4 border-line" />
				</fieldset>
			)}
			<fieldset>
				<legend className="t-label text-muted-ink">Kategori</legend>
				<div className="mt-3 flex flex-wrap gap-2.5">
					{category
						? category.types.map((type) => (
								<Chip key={type} active={filters.types.includes(type)} onClick={() => onChange({ ...filters, types: toggle(filters.types, type) })}>
									{type}
								</Chip>
							))
						: categories.map((item) => (
								<Chip key={item.id} active={filters.categories.includes(item.id)} onClick={() => onChange({ ...filters, categories: toggle(filters.categories, item.id) })}>
									{item.short}
								</Chip>
							))}
				</div>
			</fieldset>
			<fieldset>
				<legend className="t-label text-muted-ink">Merek</legend>
				<div className="mt-3 flex flex-wrap gap-2.5">
					{BRANDS.map((brand) => (
						<Chip key={brand.id} active={filters.brands.includes(brand.id)} onClick={() => onChange({ ...filters, brands: toggle(filters.brands, brand.id), series: [] })}>
							{brand.tab}
						</Chip>
					))}
				</div>
			</fieldset>
			{seriesOptions.length > 0 && (
				<fieldset>
					<legend className="t-label text-muted-ink">Seri mesin (kompatibel)</legend>
					<div className="mt-3 flex flex-wrap gap-2.5">
						{seriesOptions.map((item) => (
							<Chip key={item.label} active={filters.series.includes(item.label)} onClick={() => onChange({ ...filters, series: toggle(filters.series, item.label) })}>
								{item.label}
							</Chip>
						))}
					</div>
				</fieldset>
			)}
			<fieldset>
				<legend className="t-label text-muted-ink">Rentang harga</legend>
				<div className="relative mt-5 h-6">
					<span aria-hidden className="absolute top-1/2 right-2 left-2 h-[3px] -translate-y-1/2 rounded-full bg-sand" />
					<span aria-hidden className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-sage" style={{ left: `calc(${pct(min)}% * 0.96 + 2%)`, right: `calc(${100 - pct(max)}% * 0.96 + 2%)` }} />
					<input type="range" aria-label="Harga minimum" min={floor} max={ceiling} step={PRICE_STEP} value={min} onChange={(event) => onChange({ ...filters, min: Math.min(Number(event.target.value), max) })} className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent" />
					<input type="range" aria-label="Harga maksimum" min={floor} max={ceiling} step={PRICE_STEP} value={max} onChange={(event) => onChange({ ...filters, max: Math.max(Number(event.target.value), min) })} className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent" />
				</div>
				<div className="mt-4 grid grid-cols-2 gap-4">
					<label className="block">
						<span className="sr-only">Harga minimum dalam rupiah</span>
						<input inputMode="numeric" value={rp(min)} onChange={(event) => onChange({ ...filters, min: Number(event.target.value.replace(/\D/g, "")) || floor })} className="h-12 w-full rounded-control border border-line bg-white px-4 text-[15px] outline-none focus:border-sage-dark" />
					</label>
					<label className="block">
						<span className="sr-only">Harga maksimum dalam rupiah</span>
						<input inputMode="numeric" value={rp(max)} onChange={(event) => onChange({ ...filters, max: Number(event.target.value.replace(/\D/g, "")) || ceiling })} className="h-12 w-full rounded-control border border-line bg-white px-4 text-[15px] outline-none focus:border-sage-dark" />
					</label>
				</div>
			</fieldset>
			<fieldset>
				<legend className="t-label text-muted-ink">Kondisi</legend>
				<div className="mt-3 flex flex-wrap gap-2.5">
					{(Object.keys(CONDITION_LABEL) as Condition[]).map((condition) => (
						<Chip key={condition} active={filters.conditions.includes(condition)} onClick={() => onChange({ ...filters, conditions: toggle(filters.conditions, condition) })}>
							{CONDITION_LABEL[condition]}
						</Chip>
					))}
				</div>
			</fieldset>
			<fieldset>
				<legend className="t-label text-muted-ink">Stok & promo</legend>
				<div className="mt-1 flex flex-col">
					<Toggle label="Hanya yang ready stok" checked={filters.inStock} onChange={(inStock) => onChange({ ...filters, inStock })} className="justify-between" />
					<Toggle label="Sedang diskon" checked={filters.promo} onChange={(promo) => onChange({ ...filters, promo })} className="justify-between" />
				</div>
			</fieldset>
		</div>
	);
}

function clearFilters(filters: Filters): Filters {
	return { ...filters, categories: [], types: [], brands: [], series: [], conditions: [], min: undefined, max: undefined, inStock: false, promo: false, sort: "terbaru" };
}

function FilterSheet({ open, onClose, filters, scope, onApply }: { open: boolean; onClose: () => void; filters: Filters; scope: Product[]; onApply: (next: Filters) => void }) {
	const [draft, setDraft] = useState(filters);
	const [openedWith, setOpenedWith] = useState(filters);
	if (openedWith !== filters) {
		setOpenedWith(filters);
		setDraft(filters);
	}
	const count = applyFilters(scope, draft).length;
	return (
		<Dialog
			open={open}
			onClose={onClose}
			title="Filter & Urutkan"
			width="34rem"
			footer={
				<div className="grid grid-cols-[1fr_1.8fr] gap-3">
					<Button variant="outline" onClick={() => setDraft(clearFilters(draft))}>
						Reset
					</Button>
					<Button
						onClick={() => {
							onApply(draft);
							onClose();
						}}
					>
						Terapkan ({num(count)})
					</Button>
				</div>
			}
		>
			<FilterFields filters={draft} onChange={setDraft} scope={scope} showSort />
		</Dialog>
	);
}

function SortSheet({ open, onClose, sort, onPick }: { open: boolean; onClose: () => void; sort: SortKey; onPick: (sort: SortKey) => void }) {
	return (
		<Dialog open={open} onClose={onClose} title="Urutkan" width="24rem">
			<fieldset>
				<legend className="sr-only">Urutkan produk</legend>
				<div className="flex flex-col">
					{(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
						<Radio
							key={key}
							name="urut-cepat"
							checked={sort === key}
							onChange={() => {
								onPick(key);
								onClose();
							}}
							label={SORT_LABEL[key]}
							className="min-h-12 border-b border-line last:border-0"
						/>
					))}
				</div>
			</fieldset>
		</Dialog>
	);
}

/* ------------------------------------------------------------------ 2.3 Daftar Produk (also the all-products list and search results) */

/** `fullWidth` grids have no filter sidebar beside them, so iPad fits three columns. */
export function ProductGrid({ products, empty, fullWidth }: { products: Product[]; empty?: React.ReactNode; fullWidth?: boolean }) {
	const [limit, setLimit] = useState(24);
	if (products.length === 0)
		return (
			<>
				{empty ?? (
					<EmptyState icon={PackageSearch} title="Belum ada part yang cocok">
						Coba hapus beberapa filter atau cari dengan nomor tipe mesin.
					</EmptyState>
				)}
			</>
		);
	return (
		<>
			<ul className={clsx("grid grid-cols-2 gap-x-4 gap-y-6 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8", fullWidth ? "md:grid-cols-3" : "md:grid-cols-2")}>
				{products.slice(0, limit).map((product, index) => (
					<li key={product.id}>
						<ProductCard product={product} eager={index < 2} />
					</li>
				))}
			</ul>
			{products.length > limit && (
				<div className="mt-8 flex justify-center">
					<Button variant="outline" onClick={() => setLimit((value) => value + 24)}>
						Tampilkan lagi ({num(products.length - limit)})
					</Button>
				</div>
			)}
		</>
	);
}

export function ProductList() {
	const { id } = useParams();
	const { categoryMap, shopProducts } = useCatalog();
	const [params, setParams] = useSearchParams();
	const navigate = useNavigate();
	const cartCount = useCartCount();
	const { openCart } = useShopUi();
	const category = id ? categoryMap.get(id) : undefined;
	const filters = useMemo(() => readFilters(params, category?.id), [params, category?.id]);
	const scope = useMemo(() => (category ? shopProducts.filter((product) => product.category === category.id) : shopProducts), [shopProducts, category]);
	const results = useMemo(() => applyFilters(scope, filters), [scope, filters]);
	const panel = params.get("panel");
	const title = category?.name ?? (filters.promo ? "Promo hemat" : filters.series.length ? `Sparepart ${filters.series.join(", ")}` : "Semua produk");
	const active = activeFilterCount(filters);

	const apply = (next: Filters) => {
		const nextParams = writeFilters(next, params);
		nextParams.delete("panel");
		setParams(nextParams, { replace: true });
	};
	const setPanel = (value: string | null) => {
		const nextParams = new URLSearchParams(params);
		if (value) nextParams.set("panel", value);
		else nextParams.delete("panel");
		setParams(nextParams, { replace: value === null });
	};

	if (id && !category) {
		return (
			<Screen title="Kategori" back="/kategori" tabs>
				<EmptyState icon={PackageSearch} title="Kategori tidak ditemukan" action={<Button onClick={() => navigate("/kategori")}>Lihat semua kategori</Button>} />
			</Screen>
		);
	}

	const typeChips = category ? category.types : [];
	return (
		<Screen
			title={title}
			back={category ? "/kategori" : true}
			crumbs={category ? [{ label: "Kategori", to: "/kategori" }, { label: category.name }] : [{ label: title }]}
			subtitle={`${num(results.length)} produk${filters.brands.length ? ` untuk ${filters.brands.map((brand) => BRAND_NAME[brand]).join(", ")}` : ""}`}
			tabs
			actions={
				<>
					<IconLink to="/cari" label="Cari sparepart" icon={Search} className="-mr-1" />
					<IconLink to="/keranjang" label={`Keranjang, ${cartCount} produk`} icon={ShoppingBag} badge={cartCount} className="md:hidden" />
					<button type="button" onClick={openCart} aria-label={`Keranjang, ${cartCount} produk`} className="relative hidden size-11 place-items-center rounded-full hover:bg-cream md:grid">
						<ShoppingBag aria-hidden size={22} strokeWidth={1.6} />
						{cartCount ? <CountBadge value={cartCount} /> : null}
					</button>
				</>
			}
		>
			<div className="md:grid md:grid-cols-[232px_1fr] md:gap-8 md:px-8 lg:grid-cols-[260px_1fr] lg:gap-10 lg:px-0">
				<aside aria-label="Filter produk" className="hidden md:block md:pt-5 lg:pt-0">
					<div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-1 pb-8 thin-scrollbar">
						<div className="mb-4 flex items-center justify-between">
							<h2 className="t-h4 text-ink">Filter</h2>
							{active > 0 && (
								<button type="button" onClick={() => apply(clearFilters(filters))} className="min-h-11 text-[13px] font-medium text-sage-dark underline">
									Reset ({active})
								</button>
							)}
						</div>
						<FilterFields filters={filters} onChange={apply} scope={scope} />
					</div>
				</aside>
				<div className="min-w-0">
					<div className="flex items-center justify-between gap-3 px-5 pt-3 md:px-0 md:pt-5 lg:pt-0">
						<p className="t-body text-muted-ink lg:invisible">{num(results.length)} produk</p>
						<div className="flex gap-2">
							<button type="button" onClick={() => setPanel("filter")} className="inline-flex h-11 items-center gap-2 rounded-chip border border-line bg-white px-4 text-[15px] text-ink md:hidden">
								<SlidersHorizontal aria-hidden size={18} strokeWidth={1.6} />
								Filter
								{active > 0 && <span className="grid size-5 place-items-center rounded-full bg-sage text-[11px] font-semibold text-white">{active}</span>}
							</button>
							<button type="button" onClick={() => setPanel("urut")} className="inline-flex h-11 items-center gap-2 rounded-chip border border-line bg-white px-4 text-[15px] text-ink md:hidden">
								Urutkan
							</button>
							<label className="hidden items-center gap-2 md:flex">
								<ArrowUpDown aria-hidden size={18} strokeWidth={1.6} className="text-muted-ink" />
								<span className="sr-only">Urutkan</span>
								<select value={filters.sort} onChange={(event) => apply({ ...filters, sort: event.target.value as SortKey })} className="h-11 rounded-control border border-line bg-white px-3 text-[14px] text-ink outline-none focus:border-sage-dark">
									{(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
										<option key={key} value={key}>
											{SORT_LABEL[key]}
										</option>
									))}
								</select>
							</label>
						</div>
					</div>
					{typeChips.length > 0 && (
						<div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-5 pb-1 md:px-0">
							<Chip active={filters.types.length === 0} onClick={() => apply({ ...filters, types: [] })}>
								Semua
							</Chip>
							{typeChips.map((type) => (
								<Chip key={type} active={filters.types.length === 1 && filters.types[0] === type} onClick={() => apply({ ...filters, types: filters.types.length === 1 && filters.types[0] === type ? [] : [type] })}>
									{type}
								</Chip>
							))}
						</div>
					)}
					{active > 0 && (
						<div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5 md:hidden">
							{[...filters.brands.map((brand) => ({ key: `merek-${brand}`, label: BRAND_NAME[brand], clear: () => apply({ ...filters, brands: filters.brands.filter((item) => item !== brand) }) })), ...filters.series.map((series) => ({ key: `seri-${series}`, label: series, clear: () => apply({ ...filters, series: filters.series.filter((item) => item !== series) }) })), ...filters.conditions.map((condition) => ({ key: `kondisi-${condition}`, label: CONDITION_LABEL[condition], clear: () => apply({ ...filters, conditions: filters.conditions.filter((item) => item !== condition) }) }))].map((chip) => (
								<button key={chip.key} type="button" onClick={chip.clear} aria-label={`Hapus filter ${chip.label}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-chip border border-line bg-cream px-3 text-[13px] text-ink">
									{chip.label}
									<X aria-hidden size={14} />
								</button>
							))}
						</div>
					)}
					<div className="mt-4 px-5 md:px-0">
						<ProductGrid products={results} />
					</div>
				</div>
			</div>
			<FilterSheet open={panel === "filter"} onClose={() => setPanel(null)} filters={filters} scope={scope} onApply={apply} />
			<SortSheet open={panel === "urut"} onClose={() => setPanel(null)} sort={filters.sort} onPick={(sort) => apply({ ...filters, sort })} />
		</Screen>
	);
}
