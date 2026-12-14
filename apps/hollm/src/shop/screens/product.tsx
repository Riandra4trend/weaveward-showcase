import { clsx } from "clsx";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Heart, MessageCircle, PackageSearch, Share2, ShoppingBag, X, ZoomIn } from "lucide-react";
import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { addRecentlyViewed, toggleWish } from "../../db/actions";
import { BRAND_NAME, CATEGORY_ADMIN_LABEL, CONDITION_LABEL } from "../../db/catalog";
import { useCatalog, useWishIds } from "../../db/hooks";
import type { ImageKey, Product } from "../../db/schema";
import { modelsDotted } from "../../db/seed";
import { kg, num } from "../../lib/format";
import { useToast } from "../../ui/overlay";
import { Button, EmptyState, PriceLine, ProductImage, Stars } from "../../ui/primitives";
import { DiscountTag, ProductRail, QtyStepper, useAddToCart } from "../cards";
import { BackButton, Screen, SectionHeading, useShopUi } from "../chrome";
import { productCaption, sortProducts } from "../query";

export function galleryOf(product: Product): { image: ImageKey; view: number }[] {
	return [...[0, 1, 2, 3, 4].map((view) => ({ image: product.image, view })), ...(product.gallery ?? []).map((image) => ({ image, view: 0 }))];
}

function useShare() {
	const toast = useToast();
	return async (title: string) => {
		const url = location.href.split("/galeri")[0] ?? location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title, url });
			} catch {
				// The shopper closed the share sheet.
			}
			return;
		}
		await navigator.clipboard?.writeText(url);
		toast({ title: "Link produk disalin", tone: "info" });
	};
}

function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
	const [open, setOpen] = useState(Boolean(defaultOpen));
	const id = `acc-${title.replace(/\W+/g, "-").toLowerCase()}`;
	return (
		<div className="border-b border-line">
			<h2>
				<button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)} className="flex min-h-[52px] w-full items-center justify-between gap-3 text-left text-[16px] font-semibold text-ink">
					{title}
					<ChevronDown aria-hidden size={20} strokeWidth={1.6} className={clsx("text-muted-ink transition-transform", open && "rotate-180")} />
				</button>
			</h2>
			<div id={id} hidden={!open} className="t-body pb-4 text-muted-ink">
				{children}
			</div>
		</div>
	);
}

export function ProductDetail() {
	const { id = "" } = useParams();
	const { productMap, shopProducts } = useCatalog();
	const product = productMap.get(id);
	const navigate = useNavigate();
	const wished = useWishIds().has(id);
	const toast = useToast();
	const share = useShare();
	const addToCart = useAddToCart();
	const { openWhatsApp } = useShopUi();
	const [variantName, setVariantName] = useState<string>();
	const [qty, setQty] = useState(1);
	const [slide, setSlide] = useState(0);
	const track = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (product) void addRecentlyViewed(product.id);
		setVariantName(undefined);
		setQty(1);
		setSlide(0);
		track.current?.scrollTo({ left: 0 });
	}, [product?.id]);

	const related = useMemo(() => (product ? sortProducts(shopProducts.filter((item) => item.id !== product.id && item.series.some((series) => product.series.includes(series))), "terlaris").slice(0, 12) : []), [product, shopProducts]);

	if (!product || !product.visible) {
		return (
			<Screen title="Produk" back="/produk">
				<EmptyState icon={PackageSearch} title="Produk tidak ditemukan" action={<Button onClick={() => navigate("/produk")}>Lihat semua produk</Button>}>
					Produk ini mungkin sudah tidak dijual atau disembunyikan oleh admin.
				</EmptyState>
			</Screen>
		);
	}

	const variant = product.variants.find((item) => item.name === variantName) ?? product.variants[0] ?? { name: "", condition: product.condition, price: product.price, stock: 0 };
	const slides = galleryOf(product);
	const soldOut = variant.stock <= 0;
	const stockLine = soldOut ? "Stok habis" : `Stok tersedia (${num(variant.stock)})`;
	const message = `Halo HOLLM, saya ingin bertanya tentang ${product.name} (${variant.name}, SKU ${product.sku}). Apakah cocok untuk mesin saya?`;

	const wish = async () => {
		const added = await toggleWish(product.id);
		toast({ title: added ? "Disimpan ke wishlist" : "Dihapus dari wishlist", description: product.name, tone: "info" });
	};

	const gallery = (
		<div className="relative">
			<div
				ref={track}
				onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
				className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:rounded-card"
				aria-label={`Foto ${product.name}`}
				role="region"
			>
				{slides.map((item, index) => (
					<Link key={`${item.image}-${item.view}-${index}`} to={`/produk/${product.id}/galeri?foto=${index + 1}`} className="w-full shrink-0 snap-start" aria-label={`Buka foto ${index + 1} dari ${slides.length} dalam ukuran penuh`}>
						<ProductImage image={item.image} view={item.view} eager={index === 0} alt={index === 0 ? `${product.name}, ${CONDITION_LABEL[variant.condition].toLowerCase()}` : ""} className="aspect-[390/410] md:aspect-[4/3] lg:aspect-square" />
					</Link>
				))}
			</div>
			<span className="absolute right-5 bottom-5 rounded-chip bg-[#2b2a26]/60 px-3 py-1 text-[13px] font-medium text-white lg:hidden">
				{slide + 1}/{slides.length}
			</span>
			<div className="absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-3 md:px-6 lg:hidden">
				<span className="grid size-[52px] place-items-center rounded-full bg-white shadow-soft">
					<BackButton />
				</span>
				<span className="flex gap-2.5">
					<button type="button" onClick={() => share(product.name)} aria-label="Bagikan produk" className="grid size-[52px] place-items-center rounded-full bg-white text-ink shadow-soft">
						<Share2 aria-hidden size={22} strokeWidth={1.6} />
					</button>
					<button type="button" onClick={wish} aria-pressed={wished} aria-label={wished ? "Hapus dari wishlist" : "Simpan ke wishlist"} className="grid size-[52px] place-items-center rounded-full bg-white text-ink shadow-soft">
						<Heart aria-hidden size={22} strokeWidth={1.6} className={wished ? "fill-caramel text-caramel" : undefined} />
					</button>
				</span>
			</div>
		</div>
	);

	return (
		<div className="pb-28 lg:pb-16">
			<div className="mx-auto max-w-[1240px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-12 lg:px-8 lg:pt-6">
				<nav aria-label="Breadcrumb" className="t-body-sm col-span-2 hidden text-muted-ink lg:block">
					<ol className="flex flex-wrap items-center gap-1.5">
						<li>
							<Link to="/" className="hover:text-ink hover:underline">
								Beranda
							</Link>
						</li>
						<li className="flex items-center gap-1.5">
							<ChevronRight aria-hidden size={14} />
							<Link to={`/kategori/${product.category}`} className="hover:text-ink hover:underline">
								{CATEGORY_ADMIN_LABEL[product.category]}
							</Link>
						</li>
						<li className="flex items-center gap-1.5">
							<ChevronRight aria-hidden size={14} />
							<span aria-current="page" className="text-ink">
								{product.name}
							</span>
						</li>
					</ol>
				</nav>
				<div className="lg:grid lg:grid-cols-[84px_1fr] lg:gap-4">
					<ul className="hidden flex-col gap-3 lg:flex" aria-label="Pilih foto">
						{slides.map((item, index) => (
							<li key={`${item.image}-${item.view}-${index}`}>
								<button
									type="button"
									aria-label={`Foto ${index + 1}`}
									aria-current={slide === index ? "true" : undefined}
									onClick={() => {
										track.current?.scrollTo({ left: index * (track.current?.clientWidth ?? 0) });
										setSlide(index);
									}}
									className={clsx("block w-full overflow-hidden rounded-card border-2", slide === index ? "border-ink" : "border-transparent")}
								>
									<ProductImage image={item.image} view={item.view} alt="" className="aspect-[3/4]" />
								</button>
							</li>
						))}
					</ul>
					{gallery}
				</div>

				<div className="px-5 pt-5 md:px-8 lg:px-0 lg:pt-0">
					<p className="t-caption text-muted-ink lg:text-[11px]">{productCaption(product, variant.condition)}</p>
					<h1 className="t-h2 mt-2 text-ink lg:text-[34px] lg:leading-10">{product.name}</h1>
					<div className="mt-2 flex flex-wrap items-center gap-3">
						<PriceLine price={variant.price} compareAt={variant.compareAt} size="lg" />
						<DiscountTag price={variant.price} compareAt={variant.compareAt} className="rounded-chip" />
					</div>
					<p className="t-body-sm mt-2 flex items-center gap-2 text-muted-ink">
						<Stars rating={product.rating} /> {product.rating.toLocaleString("id-ID")} · {num(product.reviews)} ulasan · {num(product.sold)} terjual
					</p>

					<div className="mt-5 grid grid-cols-1 gap-5 min-[360px]:grid-cols-[auto_1fr]">
						<fieldset>
							<legend className="t-label text-muted-ink">{product.variants.every((item) => ["Original", "Compatible", "Rekondisi"].includes(item.name)) ? "Kondisi" : "Varian"}</legend>
							<div className="mt-2.5 flex flex-wrap gap-2">
								{product.variants.map((item) => {
									const active = item.name === variant.name;
									return (
										<button key={item.name} type="button" aria-pressed={active} onClick={() => setVariantName(item.name)} className={clsx("inline-flex h-11 items-center rounded-control border px-4 text-[15px] transition-colors", active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink", item.stock <= 0 && "line-through opacity-60")}>
											{item.name}
										</button>
									);
								})}
							</div>
						</fieldset>
						<div>
							<h2 className="t-label text-muted-ink">Kompatibel</h2>
							<p className="mt-2.5 text-[15px] leading-6 text-ink">{modelsDotted(product.compat)}</p>
						</div>
					</div>

					<p className={clsx("t-body mt-5 flex items-start gap-2", soldOut ? "text-error-ink" : "text-ink")}>
						<Check aria-hidden size={18} strokeWidth={1.8} className="mt-0.5 shrink-0" />
						<span>
							{stockLine} · Berat {kg(product.weightKg)} · Garansi {product.warrantyDays >= 30 ? `${product.warrantyDays / 30} bulan` : `${product.warrantyDays} hari`}
						</span>
					</p>

					<div className="mt-6 hidden items-center gap-3 lg:flex">
						<QtyStepper value={qty} max={Math.max(1, variant.stock)} label={product.name} onChange={setQty} />
						<Button className="flex-1" disabled={soldOut} onClick={() => addToCart(product, variant.name, qty)}>
							<ShoppingBag aria-hidden size={20} strokeWidth={1.6} />
							Tambah ke keranjang
						</Button>
						<button type="button" onClick={wish} aria-pressed={wished} aria-label={wished ? "Hapus dari wishlist" : "Simpan ke wishlist"} className="grid size-12 shrink-0 place-items-center rounded-control border border-line bg-white hover:border-ink">
							<Heart aria-hidden size={22} strokeWidth={1.6} className={wished ? "fill-caramel text-caramel" : undefined} />
						</button>
					</div>
					<div className="mt-3 hidden gap-3 lg:flex">
						<Button
							variant="dark"
							className="flex-1"
							disabled={soldOut}
							onClick={async () => {
								if (await addToCart(product, variant.name, qty)) navigate("/keranjang");
							}}
						>
							Beli sekarang
						</Button>
						<Button variant="outline" className="flex-1" onClick={() => openWhatsApp(message)}>
							<MessageCircle aria-hidden size={20} strokeWidth={1.6} />
							Tanya CS
						</Button>
					</div>

					<div className="mt-5 border-t border-line">
						<Accordion title="Deskripsi" defaultOpen>
							<p>{product.description}</p>
						</Accordion>
						<Accordion title="Spesifikasi">
							<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
								<dt>SKU</dt>
								<dd className="text-ink">{product.sku}</dd>
								<dt>Merek mesin</dt>
								<dd className="text-ink">{BRAND_NAME[product.brand]}</dd>
								<dt>Jenis part</dt>
								<dd className="text-ink">{product.type}</dd>
								<dt>Kondisi</dt>
								<dd className="text-ink">{CONDITION_LABEL[variant.condition]}</dd>
								{product.life && (
									<>
										<dt>Umur pakai</dt>
										<dd className="text-ink">{product.life.replace(/^umur /, "")}</dd>
									</>
								)}
								<dt>Berat</dt>
								<dd className="text-ink">{kg(product.weightKg)}</dd>
								<dt>Dimensi paket</dt>
								<dd className="text-ink">{product.dims.join(" × ")} cm</dd>
							</dl>
						</Accordion>
						<Accordion title="Pengiriman & garansi">
							<p>Dikirim dari Jakarta Selatan. Bayar sebelum pukul 15.00 dan paket dijemput kurir hari itu juga. {product.category === "mesin" ? "Mesin dikirim dengan J&T Cargo dan packing kayu, garansi 3 bulan dengan bantuan instalasi di Jabodetabek." : "Garansi 7 hari pemasangan: part yang cacat diganti baru setelah dicek."}</p>
						</Accordion>
					</div>
				</div>
			</div>

			{related.length > 0 && (
				<section aria-labelledby="related-title" className="mx-auto max-w-[1240px] px-5 pt-8 md:px-8 lg:pt-14">
					<SectionHeading id="related-title" title="Satu seri mesin" subtitle={`Part lain untuk ${product.series.join(", ")}`} to={`/produk?seri=${encodeURIComponent(product.series[0] ?? "")}`} />
					<div className="mt-4">
						<ProductRail products={related} label="Part satu seri mesin" />
					</div>
				</section>
			)}

			<div className="print-hide fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:px-8 lg:hidden">
				<div className="mx-auto flex max-w-[760px] gap-3">
					<button type="button" onClick={() => openWhatsApp(message)} aria-label="Tanya CS lewat WhatsApp" className="grid h-12 w-[60px] shrink-0 place-items-center rounded-control border border-ink bg-white text-ink">
						<MessageCircle aria-hidden size={24} strokeWidth={1.6} />
					</button>
					<Button className="flex-1" disabled={soldOut} onClick={() => addToCart(product, variant.name, 1)}>
						<ShoppingBag aria-hidden size={20} strokeWidth={1.6} />
						{soldOut ? "Stok habis" : "Tambah ke keranjang"}
					</Button>
				</div>
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ 2.7 Galeri foto (zoom) */

const ZOOMS = [1, 2, 3];

export function Gallery() {
	const { id = "" } = useParams();
	const { productMap } = useCatalog();
	const product = productMap.get(id);
	const [params, setParams] = useSearchParams();
	const navigate = useNavigate();
	const share = useShare();
	const slides = product ? galleryOf(product) : [];
	const index = Math.min(Math.max(1, Number(params.get("foto")) || 1), Math.max(1, slides.length)) - 1;
	const zoom = ZOOMS.includes(Number(params.get("zoom"))) ? Number(params.get("zoom")) : 1;
	const [pan, setPan] = useState({ x: 0, y: 0 });
	const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

	const update = (next: { foto?: number; zoom?: number }) => {
		const nextParams = new URLSearchParams(params);
		if (next.foto !== undefined) nextParams.set("foto", String(next.foto));
		if (next.zoom !== undefined) {
			if (next.zoom === 1) nextParams.delete("zoom");
			else nextParams.set("zoom", String(next.zoom));
		}
		setPan({ x: 0, y: 0 });
		setParams(nextParams, { replace: true });
	};
	const close = () => navigate(`/produk/${id}`);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") close();
			if (event.key === "ArrowRight") update({ foto: ((index + 1) % slides.length) + 1 });
			if (event.key === "ArrowLeft") update({ foto: ((index - 1 + slides.length) % slides.length) + 1 });
			if (event.key === "+" || event.key === "=") update({ zoom: Math.min(3, zoom + 1) });
			if (event.key === "-") update({ zoom: Math.max(1, zoom - 1) });
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});

	if (!product) {
		return (
			<main className="grid min-h-dvh place-items-center bg-ink text-white">
				<h1 className="t-h3">Foto tidak ditemukan</h1>
			</main>
		);
	}
	const current = slides[index] ?? slides[0];
	const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (zoom === 1) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
	};
	const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (!drag.current) return;
		const limit = 160 * (zoom - 1);
		setPan({ x: Math.max(-limit, Math.min(limit, drag.current.px + event.clientX - drag.current.x)), y: Math.max(-limit, Math.min(limit, drag.current.py + event.clientY - drag.current.y)) });
	};

	return (
		<main className="flex min-h-dvh flex-col bg-ink text-white">
			<header className="flex h-16 shrink-0 items-center justify-between px-3 md:px-6">
				<button type="button" onClick={close} aria-label="Tutup galeri" className="grid size-11 place-items-center rounded-full hover:bg-white/10">
					<X aria-hidden size={26} strokeWidth={1.6} />
				</button>
				<h1 className="text-[17px] font-medium">
					<span className="sr-only">Galeri {product.name}, foto </span>
					{index + 1} / {slides.length}
				</h1>
				<button type="button" onClick={() => share(product.name)} aria-label="Bagikan produk" className="grid size-11 place-items-center rounded-full hover:bg-white/10">
					<Share2 aria-hidden size={22} strokeWidth={1.6} />
				</button>
			</header>
			<div className="relative flex flex-1 items-center justify-center pt-8 pb-6 md:pt-4">
				<div
					className={clsx("relative aspect-[390/500] w-full max-w-[780px] touch-none overflow-hidden bg-tile md:aspect-[4/3] lg:max-h-[68dvh] lg:w-auto lg:aspect-[4/3] lg:h-[68dvh]", zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={() => {
						drag.current = null;
					}}
					onDoubleClick={() => update({ zoom: zoom === 1 ? 2 : 1 })}
				>
					{current && (
						<div className="absolute inset-0 transition-transform duration-200" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
							<ProductImage image={current.image} view={current.view} eager alt={`${product.name}, foto ${index + 1}`} className="size-full" />
						</div>
					)}
					<button type="button" onClick={() => update({ zoom: zoom >= 3 ? 1 : zoom + 1 })} aria-label={`Perbesar, sekarang ${zoom} kali`} className="absolute bottom-5 left-1/2 inline-flex h-10 -translate-x-1/2 items-center gap-2 rounded-chip bg-[#2b2a26]/70 px-5 text-[15px] font-medium text-white backdrop-blur">
						<ZoomIn aria-hidden size={19} strokeWidth={1.7} />
						{zoom.toFixed(1)}×
					</button>
				</div>
				<button type="button" onClick={() => update({ foto: ((index - 1 + slides.length) % slides.length) + 1 })} aria-label="Foto sebelumnya" className="absolute top-1/2 left-4 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:grid">
					<ChevronLeft aria-hidden size={24} strokeWidth={1.6} />
				</button>
				<button type="button" onClick={() => update({ foto: ((index + 1) % slides.length) + 1 })} aria-label="Foto berikutnya" className="absolute top-1/2 right-4 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 md:grid">
					<ChevronRight aria-hidden size={24} strokeWidth={1.6} />
				</button>
			</div>
			<ul className="no-scrollbar flex shrink-0 justify-center gap-3 overflow-x-auto px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]" aria-label="Pilih foto">
				{slides.map((item, slide) => (
					<li key={`${item.image}-${item.view}-${slide}`}>
						<button type="button" aria-label={`Foto ${slide + 1}`} aria-current={slide === index ? "true" : undefined} onClick={() => update({ foto: slide + 1, zoom: 1 })} className={clsx("block overflow-hidden rounded-[3px] border-2", slide === index ? "border-white" : "border-transparent opacity-80")}>
							<ProductImage image={item.image} view={item.view} alt="" className="h-[62px] w-[50px] md:h-20 md:w-[62px]" />
						</button>
					</li>
				))}
			</ul>
		</main>
	);
}
