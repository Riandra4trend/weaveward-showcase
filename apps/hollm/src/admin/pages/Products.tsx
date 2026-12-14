import { Package, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { deleteProduct, setProductVisible } from "../../db/actions";
import { BRAND_NAME, BRANDS, CATEGORY_ADMIN_LABEL, CONDITION_LABEL } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import type { CategoryId, Product } from "../../db/schema";
import { kg, num, rp } from "../../lib/format";
import { ConfirmDialog, useToast } from "../../ui/overlay";
import { Badge, ButtonLink, EmptyState, Ico, ProductImage, Toggle } from "../../ui/primitives";
import { FilterTabs, MiniSelect, PageHeader, Pagination, SearchField, Table, tdClass, thClass } from "../ui";

type TabKey = "semua" | "tampil" | "disembunyikan" | "habis";
const PAGE = 20;

const TAB_MATCH: Record<TabKey, (product: Product) => boolean> = {
	semua: () => true,
	tampil: (product) => product.visible,
	disembunyikan: (product) => !product.visible,
	habis: (product) => product.stock === 0,
};

function skuLine(product: Product): string {
	return `SKU ${product.sku} · ${BRAND_NAME[product.brand].toUpperCase()} · ${CONDITION_LABEL[product.condition].toUpperCase()}`;
}

function sizeLine(product: Product): string {
	return `${kg(product.weightKg)} · ${product.dims.join("×")}`;
}

export function ProductsPage() {
	const { products } = useCatalog();
	const toast = useToast();
	const navigate = useNavigate();
	const [params, setParams] = useSearchParams();
	const tab = (params.get("tab") as TabKey | null) ?? "semua";
	const q = params.get("q") ?? "";
	const brand = params.get("merek") ?? "";
	const category = params.get("kategori") ?? "";
	const page = Math.max(1, Number(params.get("hal")) || 1);
	const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

	const update = (changes: Record<string, string>) => {
		const next = new URLSearchParams(params);
		for (const [key, value] of Object.entries(changes)) {
			if (value) next.set(key, value);
			else next.delete(key);
		}
		if (!("hal" in changes)) next.delete("hal");
		setParams(next, { replace: true });
	};

	const base = useMemo(() => {
		const needle = q.trim().toLowerCase();
		return [...products]
			.filter((product) => (!brand || product.brand === brand) && (!category || product.category === category))
			.filter((product) => !needle || product.name.toLowerCase().includes(needle) || product.sku.toLowerCase().includes(needle))
			.sort((a, b) => b.createdAt - a.createdAt);
	}, [products, q, brand, category]);

	const counts = useMemo(() => {
		const result = { semua: 0, tampil: 0, disembunyikan: 0, habis: 0 } as Record<TabKey, number>;
		for (const product of base) for (const key of Object.keys(TAB_MATCH) as TabKey[]) if (TAB_MATCH[key](product)) result[key] += 1;
		return result;
	}, [base]);

	const rows = base.filter(TAB_MATCH[tab]);
	const pageRows = rows.slice((page - 1) * PAGE, page * PAGE);
	const hidden = products.filter((product) => !product.visible).length;

	const toggleVisible = async (product: Product, visible: boolean) => {
		await setProductVisible(product.id, visible);
		toast({ title: visible ? "Produk ditampilkan" : "Produk disembunyikan", description: product.name });
	};

	const confirmDelete = async () => {
		if (!pendingDelete) return;
		const name = pendingDelete.name;
		await deleteProduct(pendingDelete.id);
		setPendingDelete(null);
		toast({ title: "Produk dihapus", description: name });
	};

	return (
		<div>
			<PageHeader
				title="Produk"
				subtitle={`${num(products.length)} produk · ${num(hidden)} disembunyikan`}
				actions={
					<>
						<ButtonLink to="/admin/produk/import" variant="outline" size="md" className="flex-1 md:flex-none">
							<Ico icon={Upload} size={18} />
							Import Shopee
						</ButtonLink>
						<ButtonLink to="/admin/produk/baru" size="md" className="flex-1 md:flex-none">
							<Ico icon={Plus} size={18} />
							Tambah Produk
						</ButtonLink>
					</>
				}
			/>

			<div className="mt-7 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
				<FilterTabs
					label="Filter produk"
					value={tab}
					onChange={(key) => update({ tab: key === "semua" ? "" : key })}
					items={[
						{ key: "semua", label: "Semua", count: counts.semua },
						{ key: "tampil", label: "Tampil", count: counts.tampil },
						{ key: "disembunyikan", label: "Disembunyikan", count: counts.disembunyikan },
						{ key: "habis", label: "Stok habis", count: counts.habis },
					]}
				/>
				<div className="grid gap-3 sm:grid-cols-[1fr_1fr] md:grid-cols-[minmax(0,1fr)_160px_180px] xl:w-[640px]">
					<SearchField label="Cari nama atau SKU" placeholder="Cari nama / SKU" value={q} onChange={(event) => update({ q: event.target.value })} className="sm:col-span-2 md:col-span-1" />
					<MiniSelect label="Merek" hideLabel value={brand} onChange={(event) => update({ merek: event.target.value })}>
						<option value="">Semua merek</option>
						{BRANDS.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					</MiniSelect>
					<MiniSelect label="Kategori" hideLabel value={category} onChange={(event) => update({ kategori: event.target.value })}>
						<option value="">Semua kategori</option>
						{(Object.keys(CATEGORY_ADMIN_LABEL) as CategoryId[]).map((id) => (
							<option key={id} value={id}>
								{CATEGORY_ADMIN_LABEL[id]}
							</option>
						))}
					</MiniSelect>
				</div>
			</div>

			{rows.length === 0 ? (
				<div className="mt-5 rounded-admin border border-line bg-white">
					<EmptyState icon={Package} title="Tidak ada produk yang cocok">
						Ubah kata kunci atau filter, atau tambahkan produk baru.
					</EmptyState>
				</div>
			) : (
				<>
					<Table
						caption="Daftar produk"
						className="mt-5 hidden xl:block"
						head={
							<>
								<th className={thClass}>
									<span className="sr-only">Foto</span>
								</th>
								<th className={thClass}>Produk</th>
								<th className={thClass}>Kategori</th>
								<th className={thClass}>Harga</th>
								<th className={thClass}>Stok</th>
								<th className={thClass}>Berat & dimensi</th>
								<th className={thClass}>Tampil</th>
								<th className={thClass}>Aksi</th>
							</>
						}
					>
						{pageRows.map((product) => (
							<tr key={product.id} className="hover:bg-ivory">
								<td className={`${tdClass} w-[76px]`}>
									<ProductImage image={product.image} alt="" className="h-14 w-11 rounded-control" />
								</td>
								<td className={tdClass}>
									<Link to={`/admin/produk/${product.id}`} className="inline-flex min-h-6 items-center font-semibold text-ink hover:underline">
										{product.name}
									</Link>
									<p className="mt-0.5 text-[11.5px] tracking-[0.02em] text-muted-ink">{skuLine(product)}</p>
								</td>
								<td className={`${tdClass} whitespace-nowrap`}>{CATEGORY_ADMIN_LABEL[product.category]}</td>
								<td className={`${tdClass} money whitespace-nowrap`}>{rp(product.price)}</td>
								<td className={tdClass}>{product.stock === 0 ? <Badge tone="error">Habis</Badge> : num(product.stock)}</td>
								<td className={`${tdClass} whitespace-nowrap`}>{sizeLine(product)}</td>
								<td className={tdClass}>
									<Toggle checked={product.visible} onChange={(value) => toggleVisible(product, value)} label={`Tampilkan ${product.name} di aplikasi`} srOnlyLabel />
								</td>
								<td className={`${tdClass} whitespace-nowrap`}>
									<RowActions product={product} onEdit={() => navigate(`/admin/produk/${product.id}`)} onDelete={() => setPendingDelete(product)} />
								</td>
							</tr>
						))}
					</Table>

					<ul className="mt-5 grid gap-3 md:grid-cols-2 xl:hidden">
						{pageRows.map((product) => (
							<li key={product.id} className="flex gap-4 rounded-admin border border-line bg-white p-4">
								<ProductImage image={product.image} alt="" className="h-[88px] w-[66px] shrink-0 rounded-control" />
								<div className="min-w-0 flex-1">
									<Link to={`/admin/produk/${product.id}`} className="inline-flex min-h-6 items-center font-semibold text-ink hover:underline">
										{product.name}
									</Link>
									<p className="mt-0.5 text-[11.5px] break-words text-muted-ink">{skuLine(product)}</p>
									<p className="t-body-sm mt-2 text-muted-ink">
										{CATEGORY_ADMIN_LABEL[product.category]} · {sizeLine(product)}
									</p>
									<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
										<span className="money font-semibold text-ink">{rp(product.price)}</span>
										{product.stock === 0 ? <Badge tone="error">Habis</Badge> : <span className="t-body-sm text-muted-ink">Stok {num(product.stock)}</span>}
									</div>
									<div className="mt-2 flex items-center justify-between gap-2">
										<Toggle checked={product.visible} onChange={(value) => toggleVisible(product, value)} label="Tampil" />
										<RowActions product={product} onEdit={() => navigate(`/admin/produk/${product.id}`)} onDelete={() => setPendingDelete(product)} />
									</div>
								</div>
							</li>
						))}
					</ul>
					<Pagination page={page} pageSize={PAGE} total={rows.length} onPage={(next) => update({ hal: String(next) })} />
				</>
			)}

			<ConfirmDialog open={pendingDelete !== null} onClose={() => setPendingDelete(null)} onConfirm={confirmDelete} title="Hapus produk?" confirmLabel="Hapus" danger>
				{pendingDelete?.name} akan dihapus dari katalog, keranjang dan wishlist customer. Riwayat pesanan tetap tersimpan.
			</ConfirmDialog>
		</div>
	);
}

function RowActions({ product, onEdit, onDelete }: { product: Product; onEdit: () => void; onDelete: () => void }) {
	return (
		<div className="flex items-center gap-1">
			<button type="button" onClick={onEdit} aria-label={`Edit ${product.name}`} className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-cream hover:text-ink">
				<Ico icon={Pencil} size={19} />
			</button>
			<button type="button" onClick={onDelete} aria-label={`Hapus ${product.name}`} className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-error-light hover:text-error-ink">
				<Ico icon={Trash2} size={19} />
			</button>
		</div>
	);
}
