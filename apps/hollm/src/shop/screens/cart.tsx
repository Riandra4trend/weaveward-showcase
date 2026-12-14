import { clsx } from "clsx";
import { Heart, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { removeCartLines, selectAllCart, setCartQty, setCartSelected } from "../../db/actions";
import { type CartEntry, useCart, useCatalog, useWishIds } from "../../db/hooks";
import type { Product } from "../../db/schema";
import { rp } from "../../lib/format";
import { Button, ButtonLink, Checkbox, EmptyState, IconLink, InfoBox, ProductImage } from "../../ui/primitives";
import { ProductCard, ProductRail, QtyStepper, useAddToCart } from "../cards";
import { Screen, SectionHeading } from "../chrome";
import { productCaption, sortProducts } from "../query";

/* ------------------------------------------------------------------ 2.8 Wishlist */

export function Wishlist() {
	const ids = useWishIds();
	const { productMap } = useCatalog();
	const addToCart = useAddToCart();
	const products = [...ids].map((id) => productMap.get(id)).filter((product): product is Product => Boolean(product?.visible));
	return (
		<Screen title={`Wishlist (${products.length})`} desktopTitle="Wishlist" subtitle="Part yang kamu simpan untuk dibeli nanti." crumbs={[{ label: "Wishlist" }]} tabs actions={<IconLink to="/keranjang" label="Keranjang" icon={ShoppingBag} />}>
			<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
				{products.length === 0 ? (
					<EmptyState icon={Heart} title="Wishlist masih kosong" action={<ButtonLink to="/produk">Lihat produk</ButtonLink>}>
						Ketuk ikon hati di kartu produk untuk menyimpannya di sini.
					</EmptyState>
				) : (
					<ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
						{products.map((product) => {
							const inStock = product.variants.find((variant) => variant.stock > 0);
							return (
								<li key={product.id}>
									<ProductCard
										product={product}
										footer={
											<Button variant="outline" size="md" className="mt-3 w-full" disabled={!inStock} onClick={() => inStock && addToCart(product, inStock.name)}>
												{inStock ? "+ Keranjang" : "Stok habis"}
											</Button>
										}
									/>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</Screen>
	);
}

/* ------------------------------------------------------------------ 3.1 Keranjang */

function variantLine({ product, variant }: CartEntry): string {
	const detail = product.type === "Toner" ? "1 botol" : product.series[0];
	return [variant.name, detail].filter(Boolean).join(" · ");
}

function CartLineRow({ entry }: { entry: CartEntry }) {
	const { line, product, variant } = entry;
	const soldOut = variant.stock <= 0;
	const discounted = variant.compareAt !== undefined && variant.compareAt > variant.price;
	return (
		<li className="flex items-center gap-3 py-5 md:gap-4">
			<Checkbox checked={line.selected && !soldOut} disabled={soldOut} onChange={(checked) => setCartSelected(line.id, checked)} srLabel={`Pilih ${product.name}`} className="shrink-0" />
			<Link to={`/produk/${product.id}`} className="shrink-0" tabIndex={-1} aria-hidden>
				<ProductImage image={product.image} alt="" className="h-[103px] w-[79px] rounded-card md:h-[124px] md:w-[95px]" />
			</Link>
			<div className="min-w-0 flex-1">
				<p className="t-caption text-muted-ink">{productCaption(product, variant.condition)}</p>
				<h3 className="mt-1 text-[15px] leading-5 text-ink">
					<Link to={`/produk/${product.id}`} className="line-clamp-2 min-h-6 hover:underline">
						{product.name}
					</Link>
				</h3>
				<p className="t-body-sm mt-0.5 text-muted-ink">{variantLine(entry)}</p>
				{soldOut ? (
					<p className="t-body-sm mt-3 font-semibold text-error-ink">Stok habis, hapus atau simpan ke wishlist</p>
				) : (
					<div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
						<QtyStepper size="sm" value={line.qty} max={variant.stock} label={product.name} onChange={(qty) => setCartQty(line.id, Math.min(qty, variant.stock))} />
						<span className={clsx("money t-price text-[16px]", discounted ? "text-caramel-ink" : "text-ink")}>{rp(variant.price * line.qty)}</span>
					</div>
				)}
			</div>
			<button type="button" aria-label={`Hapus ${product.name} dari keranjang`} onClick={() => removeCartLines([line.id])} className="grid size-11 shrink-0 place-items-center self-end text-muted-ink hover:text-error-ink">
				<Trash2 aria-hidden size={21} strokeWidth={1.6} />
			</button>
		</li>
	);
}

export function Cart() {
	const entries = useCart();
	const navigate = useNavigate();
	const { shopProducts } = useCatalog();
	const list = entries ?? [];
	const selectable = list.filter((entry) => entry.variant.stock > 0);
	const selected = selectable.filter((entry) => entry.line.selected);
	const allSelected = selectable.length > 0 && selected.length === selectable.length;
	const subtotal = selected.reduce((sum, entry) => sum + entry.variant.price * entry.line.qty, 0);
	const recommend = sortProducts(shopProducts.filter((product) => !list.some((entry) => entry.product.id === product.id) && list.some((entry) => entry.product.series.some((series) => product.series.includes(series)))), "terlaris").slice(0, 12);

	const summary = (
		<div className="flex items-center justify-between gap-4">
			<div>
				<p className="t-body-sm text-muted-ink">Subtotal ({selected.length} produk)</p>
				<p className="money text-[22px] leading-7 font-semibold text-ink">{rp(subtotal)}</p>
			</div>
			<Button disabled={selected.length === 0} onClick={() => navigate("/checkout")} className="min-w-[150px]">
				Checkout ({selected.length})
			</Button>
		</div>
	);

	return (
		<Screen
			title={`Keranjang (${list.length})`}
			desktopTitle="Keranjang belanja"
			crumbs={[{ label: "Keranjang" }]}
			tabs
			actions={<IconLink to="/wishlist" label="Wishlist" icon={Heart} />}
			bottomBar={list.length > 0 ? summary : undefined}
		>
			{list.length === 0 ? (
				<EmptyState icon={ShoppingBag} title="Keranjang masih kosong" action={<ButtonLink to="/produk">Mulai belanja</ButtonLink>}>
					Cari part berdasarkan tipe mesin, lalu tambahkan ke keranjang.
				</EmptyState>
			) : (
				<div className="px-5 md:px-8 lg:grid lg:grid-cols-[1fr_360px] lg:items-start lg:gap-10 lg:px-0">
					<div>
						<div className="flex items-center justify-between border-b border-line py-1.5">
							<Checkbox checked={allSelected} onChange={(checked) => selectAllCart(checked)} label="Pilih semua" labelClassName="text-[16px]" />
							<button type="button" disabled={selected.length === 0} onClick={() => removeCartLines(selected.map((entry) => entry.line.id))} className="min-h-11 text-[15px] text-error-ink disabled:text-muted-ink">
								Hapus
							</button>
						</div>
						<ul className="divide-y divide-line border-b border-line">
							{list.map((entry) => (
								<CartLineRow key={entry.line.id} entry={entry} />
							))}
						</ul>
						<InfoBox icon={Truck} className="mt-6 lg:hidden">
							Ongkir dihitung di checkout sesuai alamat
						</InfoBox>
					</div>
					<aside aria-label="Ringkasan belanja" className="hidden rounded-card border border-line bg-white p-6 lg:sticky lg:top-6 lg:block">
						<h2 className="t-h4 text-ink">Ringkasan</h2>
						<dl className="t-body mt-4 space-y-2">
							<div className="flex justify-between">
								<dt className="text-muted-ink">Produk dipilih</dt>
								<dd className="text-ink">{selected.length}</dd>
							</div>
							<div className="flex justify-between">
								<dt className="text-muted-ink">Subtotal</dt>
								<dd className="money font-semibold text-ink">{rp(subtotal)}</dd>
							</div>
						</dl>
						<InfoBox icon={Truck} className="mt-4">
							Ongkir dihitung di checkout sesuai alamat
						</InfoBox>
						<Button className="mt-5 w-full" disabled={selected.length === 0} onClick={() => navigate("/checkout")}>
							Checkout ({selected.length})
						</Button>
						<ButtonLink to="/produk" variant="outline" className="mt-3 w-full">
							Lanjut belanja
						</ButtonLink>
					</aside>
				</div>
			)}
			{recommend.length > 0 && (
				<section aria-labelledby="rekomendasi-title" className="px-5 pt-10 md:px-8 lg:px-0 lg:pt-14">
					<SectionHeading id="rekomendasi-title" title="Sekalian ganti" subtitle="Part lain untuk mesin yang sama" />
					<div className="mt-4">
						<ProductRail products={recommend} label="Rekomendasi" />
					</div>
				</section>
			)}
		</Screen>
	);
}
