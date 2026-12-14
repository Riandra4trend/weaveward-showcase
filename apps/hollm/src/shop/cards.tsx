import { clsx } from "clsx";
import { ChevronLeft, ChevronRight, Heart, Minus, Plus } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router";
import { ActionError, addToCart, toggleWish } from "../db/actions";
import { useWishIds } from "../db/hooks";
import type { Product } from "../db/schema";
import { useToast } from "../ui/overlay";
import { discountPct, PriceLine, ProductImage } from "../ui/primitives";
import { useShopUi } from "./chrome";
import { productCaption } from "./query";

export function WishButton({ product, className }: { product: Product; className?: string }) {
	const wished = useWishIds().has(product.id);
	const toast = useToast();
	return (
		<button
			type="button"
			aria-pressed={wished}
			aria-label={wished ? `Hapus ${product.name} dari wishlist` : `Simpan ${product.name} ke wishlist`}
			onClick={async (event) => {
				event.preventDefault();
				event.stopPropagation();
				const added = await toggleWish(product.id);
				toast({ title: added ? "Disimpan ke wishlist" : "Dihapus dari wishlist", description: product.name, tone: "info" });
			}}
			className={clsx("grid size-11 place-items-center", className)}
		>
			<span className="grid size-9 place-items-center rounded-full bg-white shadow-[0_1px_3px_rgb(43_42_38/0.12)]">
				<Heart aria-hidden size={19} strokeWidth={1.6} className={wished ? "fill-caramel text-caramel" : "text-ink"} />
			</span>
		</button>
	);
}

export function DiscountTag({ price, compareAt, className }: { price: number; compareAt?: number; className?: string }) {
	const pct = discountPct(price, compareAt);
	if (!pct) return null;
	return <span className={clsx("inline-flex h-6 items-center rounded-[3px] bg-caramel-light px-2 text-[11.5px] font-semibold text-caramel-ink", className)}>-{pct}%</span>;
}

/** Card from the Figma component "Kartu produk": cream tile, discount tag, heart, caption, name and price. */
export function ProductCard({ product, className, eager, footer }: { product: Product; className?: string; eager?: boolean; footer?: React.ReactNode }) {
	const soldOut = product.variants.every((variant) => variant.stock <= 0);
	return (
		<article className={clsx("group relative flex flex-col", className)}>
			<div className="relative">
				<Link to={`/produk/${product.id}`} className="block" tabIndex={-1} aria-hidden>
					<ProductImage image={product.image} alt="" eager={eager} className="aspect-[3/4] rounded-card transition-opacity group-hover:opacity-95" />
				</Link>
				<DiscountTag price={product.price} compareAt={product.compareAt} className="absolute top-3 left-3" />
				{soldOut && <span className="absolute bottom-3 left-3 inline-flex h-6 items-center rounded-[3px] bg-error-light px-2 text-[11.5px] font-semibold text-error-ink">Habis</span>}
				<WishButton product={product} className="absolute top-1 right-1" />
			</div>
			<p className="t-caption mt-3 text-muted-ink">{productCaption(product)}</p>
			<h3 className="mt-1.5 text-[14px] leading-[21px] text-ink">
				<Link to={`/produk/${product.id}`} className="line-clamp-2 min-h-[42px] hover:underline">
					{product.name}
				</Link>
			</h3>
			<PriceLine price={product.price} compareAt={product.compareAt} className="mt-0.5" />
			{footer}
		</article>
	);
}

/** Horizontal rail: two cards per phone screen (Figma 2.1), arrows and six cards across on the laptop. */
export function ProductRail({ products, label }: { products: Product[]; label: string }) {
	const track = useRef<HTMLUListElement>(null);
	const scroll = (direction: 1 | -1) => {
		const element = track.current;
		if (!element) return;
		element.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
	};
	return (
		<div className="relative">
			<ul ref={track} aria-label={label} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-5 lg:px-0">
				{products.map((product) => (
					<li key={product.id} className="w-[calc((100%-16px)/2)] shrink-0 snap-start md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-100px)/6)]">
						<ProductCard product={product} />
					</li>
				))}
			</ul>
			{products.length > 6 && (
				<>
					<button type="button" aria-label={`Geser ${label} ke kiri`} onClick={() => scroll(-1)} className="absolute top-[34%] -left-5 hidden size-11 place-items-center rounded-full border border-line bg-white shadow-soft hover:bg-cream lg:grid">
						<ChevronLeft aria-hidden size={20} strokeWidth={1.6} />
					</button>
					<button type="button" aria-label={`Geser ${label} ke kanan`} onClick={() => scroll(1)} className="absolute top-[34%] -right-5 hidden size-11 place-items-center rounded-full border border-line bg-white shadow-soft hover:bg-cream lg:grid">
						<ChevronRight aria-hidden size={20} strokeWidth={1.6} />
					</button>
				</>
			)}
		</div>
	);
}

export function QtyStepper({ value, onChange, max, label, size = "md" }: { value: number; onChange: (value: number) => void; max: number; label: string; size?: "sm" | "md" }) {
	const h = size === "sm" ? "h-10" : "h-11";
	return (
		<div className={clsx("inline-flex items-center rounded-control border border-line bg-white", h)}>
			<button type="button" aria-label={`Kurangi jumlah ${label}`} onClick={() => onChange(value - 1)} disabled={value <= 1} className={clsx("grid w-10 place-items-center text-ink disabled:text-muted", h)}>
				<Minus aria-hidden size={18} strokeWidth={1.6} />
			</button>
			<output aria-live="polite" aria-label={`Jumlah ${label}`} className="money w-7 text-center text-[15px] font-medium text-ink">
				{value}
			</output>
			<button type="button" aria-label={`Tambah jumlah ${label}`} onClick={() => onChange(value + 1)} disabled={value >= max} className={clsx("grid w-10 place-items-center text-ink disabled:text-muted", h)}>
				<Plus aria-hidden size={18} strokeWidth={1.6} />
			</button>
		</div>
	);
}

/** Adds to the cart, then opens the side cart on iPad and laptop or shows a toast on phones. */
export function useAddToCart() {
	const toast = useToast();
	const { openCart } = useShopUi();
	return async (product: Product, variant: string, qty = 1) => {
		try {
			await addToCart(product.id, variant, qty);
			if (window.matchMedia("(min-width: 46.5rem)").matches) openCart();
			else toast({ title: "Masuk keranjang", description: `${product.name} · ${variant}` });
			return true;
		} catch (error) {
			toast({ title: error instanceof ActionError ? error.message : "Gagal menambah ke keranjang", tone: "error" });
			return false;
		}
	};
}
