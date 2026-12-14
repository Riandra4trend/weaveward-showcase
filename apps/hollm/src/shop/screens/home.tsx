import { clsx } from "clsx";
import { ArrowRight, BadgeCheck, Bell, ChevronLeft, ChevronRight, Clock3, Search, ShieldCheck, ShoppingBag, Wrench } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { TESTIMONIALS } from "../../db/catalog";
import { useCartCount, useCatalog, useUnreadNotices } from "../../db/hooks";
import type { Banner } from "../../db/schema";
import { PHOTO, PHOTO_ALT } from "../../lib/images";
import { useToast } from "../../ui/overlay";
import { Button, buttonClass, CountBadge, Ico, ProductImage, Stars, Wordmark } from "../../ui/primitives";
import { ProductRail } from "../cards";
import { BottomTabs, SectionHeading, SiteFooter, WhatsAppFab } from "../chrome";
import { railLink, railProducts } from "../query";

function HeroCarousel({ banners }: { banners: Banner[] }) {
	const track = useRef<HTMLDivElement>(null);
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);

	const go = (next: number) => {
		const element = track.current;
		if (!element || banners.length === 0) return;
		const target = (next + banners.length) % banners.length;
		const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
		element.scrollTo({ left: target * element.clientWidth, behavior: reduce ? "auto" : "smooth" });
		setIndex(target);
	};

	useEffect(() => {
		if (paused || banners.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const timer = setInterval(() => {
			const element = track.current;
			if (!element) return;
			const current = Math.round(element.scrollLeft / element.clientWidth);
			const target = (current + 1) % banners.length;
			element.scrollTo({ left: target * element.clientWidth, behavior: "smooth" });
			setIndex(target);
		}, 6000);
		return () => clearInterval(timer);
	}, [paused, banners.length]);

	if (banners.length === 0) return null;
	return (
		<section aria-roledescription="carousel" aria-label="Promo HOLLM" className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
			<div
				ref={track}
				onScroll={(event) => {
					const element = event.currentTarget;
					setIndex(Math.round(element.scrollLeft / element.clientWidth));
				}}
				className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-card"
			>
				{banners.map((banner, slide) => (
					<div key={banner.id} role="group" aria-roledescription="slide" aria-label={`${slide + 1} dari ${banners.length}`} className="relative w-full shrink-0 snap-start">
						<Link to={banner.link} className="group relative block aspect-[350/230] overflow-hidden md:aspect-[16/7] lg:aspect-[1240/440]" tabIndex={slide === index ? 0 : -1}>
							<img src={PHOTO[banner.photo]} alt={PHOTO_ALT[banner.photo]} width={900} height={600} loading={slide === 0 ? "eager" : "lazy"} fetchPriority={slide === 0 ? "high" : undefined} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
							<span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1d1c19]/80 via-[#1d1c19]/35 to-[#1d1c19]/10 lg:bg-gradient-to-r lg:from-[#1d1c19]/75 lg:via-[#1d1c19]/40 lg:to-transparent" />
							<span className="absolute inset-x-6 bottom-8 block text-white md:inset-x-10 md:bottom-12 lg:top-1/2 lg:bottom-auto lg:left-16 lg:max-w-[520px] lg:-translate-y-1/2">
								<span className="block text-[11px] font-semibold tracking-[0.36em] uppercase md:text-[12.5px]">{banner.kicker}</span>
								<span className="mt-2 block font-serif text-[34px] leading-[38px] font-medium md:text-[46px] md:leading-[50px] lg:mt-4 lg:text-[60px] lg:leading-[64px]">{banner.title}</span>
								<span className="mt-3 inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-[0.16em] uppercase lg:mt-6 lg:h-12 lg:bg-white lg:px-6 lg:text-ink">
									{banner.cta}
									<ArrowRight aria-hidden size={16} strokeWidth={1.8} />
								</span>
							</span>
						</Link>
					</div>
				))}
			</div>
			{banners.length > 1 && (
				<>
					<div className="absolute inset-x-0 bottom-2 flex justify-center gap-0 md:bottom-4">
						{banners.map((banner, dot) => (
							<button key={banner.id} type="button" aria-label={`Tampilkan promo ${dot + 1}: ${banner.title}`} aria-current={dot === index ? "true" : undefined} onClick={() => go(dot)} className="grid h-6 w-6 place-items-center">
								<span className={clsx("block h-[3px] rounded-full transition-all", dot === index ? "w-5 bg-white" : "w-2 bg-white/55")} />
							</button>
						))}
					</div>
					<button type="button" aria-label="Promo sebelumnya" onClick={() => go(index - 1)} className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink hover:bg-white lg:grid">
						<ChevronLeft aria-hidden size={22} strokeWidth={1.6} />
					</button>
					<button type="button" aria-label="Promo berikutnya" onClick={() => go(index + 1)} className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink hover:bg-white lg:grid">
						<ChevronRight aria-hidden size={22} strokeWidth={1.6} />
					</button>
				</>
			)}
		</section>
	);
}

function Newsletter() {
	const toast = useToast();
	const [email, setEmail] = useState("");
	const [error, setError] = useState<string>();
	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			setError("Masukkan alamat email yang valid");
			return;
		}
		setError(undefined);
		setEmail("");
		toast({ title: "Terima kasih, kamu sudah terdaftar", description: "Ini demo: tidak ada email yang benar-benar dikirim." });
	};
	return (
		<section aria-labelledby="newsletter-title" className="bg-cream px-5 py-10 text-center md:px-8 lg:py-14">
			<h2 id="newsletter-title" className="t-h3 text-ink lg:text-[30px] lg:leading-9">
				Kabar stok & promo lebih dulu
			</h2>
			<p className="t-body mx-auto mt-2 max-w-md text-muted-ink">Info restock toner, paket servis dan mesin rekondisi baru, paling banyak dua email sebulan.</p>
			<form onSubmit={submit} noValidate className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row">
				<div className="flex-1 text-left">
					<label htmlFor="newsletter-email" className="sr-only">
						Alamat email
					</label>
					<input id="newsletter-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.example" aria-invalid={error ? true : undefined} aria-describedby={error ? "newsletter-error" : undefined} className={clsx("h-12 w-full rounded-control border bg-white px-4 text-[15px] outline-none focus:border-sage-dark", error ? "border-error" : "border-line")} />
					{error && (
						<p id="newsletter-error" className="t-body-sm mt-1.5 text-error-ink">
							{error}
						</p>
					)}
				</div>
				<Button type="submit">Daftar</Button>
			</form>
		</section>
	);
}

const FEATURES = [
	{ icon: Wrench, title: "Cocok dengan mesinmu", text: "Setiap part mencantumkan tipe mesin yang kompatibel, tinggal pilih seri." },
	{ icon: BadgeCheck, title: "Kondisi tertulis jelas", text: "Original, compatible atau rekondisi, tertulis di kartu sebelum kamu membeli." },
	{ icon: Clock3, title: "Pickup setiap hari", text: "Bayar sebelum 15.00 dan paket dijemput kurir di hari yang sama." },
	{ icon: ShieldCheck, title: "Garansi pemasangan", text: "Part bergaransi 7 hari pemasangan, mesin rekondisi 3 bulan." },
];

export default function Home() {
	const { banners, categories, rails, shopProducts } = useCatalog();
	const cartCount = useCartCount();
	const unread = useUnreadNotices();
	const activeBanners = useMemo(() => banners.filter((banner) => banner.active), [banners]);
	const visibleCategories = categories.filter((category) => category.visible);
	const visibleRails = rails.filter((rail) => rail.visible);

	return (
		<div className="pb-24 lg:pb-0">
			<h1 className="sr-only">HOLLM, toko sparepart mesin fotocopy</h1>
			{/* Phone and iPad header (Figma 2.1) */}
			<div className="print-hide sticky top-0 z-30 bg-ivory/95 backdrop-blur lg:hidden">
				<div className="flex h-14 items-center justify-between px-2 md:px-6">
					<Link to="/notifikasi" aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream">
						<Ico icon={Bell} />
						{unread ? <span aria-hidden className="absolute top-2.5 right-3 size-2 rounded-full bg-caramel" /> : null}
					</Link>
					<Wordmark />
					<Link to="/keranjang" aria-label={`Keranjang, ${cartCount} produk`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream">
						<Ico icon={ShoppingBag} />
						{cartCount ? <CountBadge value={cartCount} /> : null}
					</Link>
				</div>
				<div className="px-5 pb-3 md:px-8">
					<Link to="/cari" className="flex h-12 items-center gap-3 rounded-full bg-cream px-5 text-[15px] text-muted-ink">
						<Search aria-hidden size={20} strokeWidth={1.6} />
						<span className="truncate">Cari drum, roller, toner, tipe mesin…</span>
					</Link>
				</div>
			</div>

			<div className="mx-auto max-w-[1240px] px-5 pt-1 md:px-8 lg:pt-6">
				<HeroCarousel banners={activeBanners} />
			</div>

			<section aria-labelledby="kategori-title" className="mx-auto max-w-[1240px] pt-5 md:px-8 lg:pt-12">
				<h2 id="kategori-title" className="t-h3 sr-only px-5 text-ink md:px-0 lg:not-sr-only lg:text-[30px] lg:leading-9">
					Belanja per kategori
				</h2>
				<ul
					className={clsx("no-scrollbar flex overflow-x-auto px-5 md:px-0 lg:mt-6 lg:grid lg:gap-5 lg:overflow-visible", visibleCategories.length <= 5 ? "justify-between" : "gap-4 md:justify-between")}
					style={{ gridTemplateColumns: `repeat(${Math.max(visibleCategories.length, 4)}, minmax(0, 1fr))` }}
				>
					{visibleCategories.map((category) => (
						<li key={category.id} className="shrink-0">
							<Link to={`/kategori/${category.id}`} className="flex w-16 flex-col items-center gap-2 py-1 md:w-[96px] lg:w-full">
								<ProductImage image={category.image} alt="" className="size-[60px] rounded-full md:size-[76px] lg:aspect-square lg:size-auto lg:w-full lg:rounded-card" />
								<span className="text-center text-[12.5px] leading-4 whitespace-nowrap text-ink md:text-[13.5px] lg:text-[15px] lg:font-medium lg:whitespace-normal">
									<span className="lg:hidden">{category.short}</span>
									<span className="hidden lg:inline">{category.name}</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
			</section>

			{visibleRails.map((rail) => {
				const items = railProducts(rail, shopProducts, 12);
				if (items.length === 0) return null;
				return (
					<section key={rail.id} aria-labelledby={`${rail.id}-title`} className="mx-auto max-w-[1240px] px-5 pt-7 md:px-8 lg:pt-14">
						<SectionHeading id={`${rail.id}-title`} title={rail.title} subtitle={rail.subtitle} to={railLink(rail)} />
						<div className="mt-4 lg:mt-6">
							<ProductRail products={items} label={rail.title} />
						</div>
						<div className="mt-6 hidden justify-center lg:flex">
							<Link to={railLink(rail)} className={buttonClass("primary", "md", "px-8")}>
								Lihat semua
							</Link>
						</div>
					</section>
				);
			})}

			<section aria-labelledby="alasan-title" className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 lg:pt-16">
				<h2 id="alasan-title" className="t-h3 text-ink lg:text-[30px] lg:leading-9">
					Kenapa teknisi belanja di HOLLM
				</h2>
				<ul className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-4">
					{FEATURES.map((feature) => (
						<li key={feature.title} className="flex gap-3">
							<span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-light text-sage-dark">
								<feature.icon aria-hidden size={20} strokeWidth={1.6} />
							</span>
							<div>
								<h3 className="text-[15px] font-semibold text-ink">{feature.title}</h3>
								<p className="t-body-sm mt-1 text-muted-ink">{feature.text}</p>
							</div>
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="ulasan-title" className="mx-auto max-w-[1240px] px-5 pt-10 pb-10 md:px-8 lg:pt-16 lg:pb-16">
				<h2 id="ulasan-title" className="t-h3 text-ink lg:text-[30px] lg:leading-9">
					Kata pelanggan HOLLM
				</h2>
				<p className="t-body-sm mt-1 text-muted-ink">Ulasan contoh dari pelanggan fiktif demo ini</p>
				<ul className="no-scrollbar -mx-5 mt-5 flex snap-x gap-4 overflow-x-auto px-5 md:-mx-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
					{TESTIMONIALS.map((item) => (
						<li key={item.name} className="w-[80%] shrink-0 snap-start rounded-card border border-line bg-white p-5 md:w-[46%] lg:w-auto">
							<div className="flex items-center justify-between">
								<Stars rating={item.rating} />
								<span className="t-body-sm text-muted-ink">{item.at}</span>
							</div>
							<p className="t-body mt-3 text-ink">“{item.text}”</p>
							<p className="mt-4 text-[13.5px] font-semibold text-ink">{item.name}</p>
							<p className="t-body-sm text-muted-ink">{item.role}</p>
						</li>
					))}
				</ul>
			</section>

			<Newsletter />
			<SiteFooter compact className="lg:hidden" />
			<WhatsAppFab />
			<BottomTabs />
		</div>
	);
}
