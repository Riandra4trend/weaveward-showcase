import { ChevronRight, Search as SearchIcon, X } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { addRecentSearch, removeRecentSearch, setMeta } from "../../db/actions";
import { BRAND_NAME } from "../../db/catalog";
import { useCatalog, useMeta } from "../../db/hooks";
import { num } from "../../lib/format";
import { ProductImage } from "../../ui/primitives";
import type { Product } from "../../db/schema";
import { BackButton, BottomTabs } from "../chrome";
import { matchesQuery, sortProducts } from "../query";
import { ProductGrid } from "./catalog";

const POPULAR = ["Toner NPG-28", "Pressure roller", "Developer", "Mesin iR 6570", "Fixing film"];

export default function Search() {
	const [params, setParams] = useSearchParams();
	const navigate = useNavigate();
	const { shopProducts, productMap } = useCatalog();
	const recent = useMeta<string[]>("recentSearches", []);
	const viewed = useMeta<string[]>("recentlyViewed", []);
	const submitted = params.get("hasil") === "1";
	const [q, setQ] = useState(params.get("q") ?? "");
	const input = useRef<HTMLInputElement>(null);

	useEffect(() => {
		setQ(params.get("q") ?? "");
	}, [params]);

	useEffect(() => {
		if (!submitted && window.matchMedia("(hover: hover)").matches) input.current?.focus();
	}, [submitted]);

	const suggestions = useMemo(() => {
		const words = q.trim().toLowerCase();
		if (!words) return [];
		const out = new Set<string>();
		for (const product of sortProducts(shopProducts.filter((item) => matchesQuery(item, words)), "terlaris")) {
			out.add(product.name.toLowerCase());
			for (const model of product.compat) {
				const candidate = `${product.type} ${BRAND_NAME[product.brand]} ${model}`.toLowerCase();
				if (words.split(/\s+/).every((word) => candidate.includes(word))) out.add(candidate);
			}
			if (out.size >= 6) break;
		}
		return [...out].slice(0, 5);
	}, [q, shopProducts]);

	const results = useMemo(() => (submitted ? sortProducts(shopProducts.filter((product) => matchesQuery(product, q)), "terlaris") : []), [submitted, shopProducts, q]);

	const run = (term: string) => {
		const clean = term.trim();
		if (!clean) return;
		void addRecentSearch(clean);
		navigate(`/cari?q=${encodeURIComponent(clean)}&hasil=1`);
	};
	const submit = (event: FormEvent) => {
		event.preventDefault();
		run(q);
	};
	const viewedProducts = viewed.map((id) => productMap.get(id)).filter((product): product is Product => product !== undefined && product.visible);

	return (
		<div className="min-h-dvh pb-24 lg:min-h-0 lg:pb-16">
			<h1 className="sr-only">{submitted ? `Hasil pencarian untuk ${q}` : "Cari sparepart"}</h1>
			<div className="sticky top-0 z-30 bg-ivory/95 px-2 py-2.5 backdrop-blur md:px-6 lg:static lg:mx-auto lg:max-w-[1240px] lg:px-8 lg:pt-8">
				<form role="search" onSubmit={submit} className="flex items-center gap-1.5 lg:max-w-[760px]">
					<span className="lg:hidden">
						<BackButton />
					</span>
					<div className="relative flex-1">
						<label htmlFor="search-input" className="sr-only">
							Cari sparepart atau tipe mesin
						</label>
						<SearchIcon aria-hidden size={20} strokeWidth={1.6} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-ink" />
						<input
							ref={input}
							id="search-input"
							type="search"
							enterKeyHint="search"
							autoComplete="off"
							value={q}
							onChange={(event) => {
								setQ(event.target.value);
								if (submitted) setParams({ q: event.target.value }, { replace: true });
							}}
							placeholder="Cari drum, roller, toner, tipe mesin…"
							className="h-12 w-full rounded-full border border-ink bg-white pr-12 pl-12 text-[16px] text-ink outline-none [&::-webkit-search-cancel-button]:hidden"
						/>
						{q && (
							<button type="button" aria-label="Hapus kata kunci" onClick={() => setParams({}, { replace: true })} className="absolute top-0.5 right-0.5 grid size-11 place-items-center text-muted-ink hover:text-ink">
								<X aria-hidden size={20} strokeWidth={1.6} />
							</button>
						)}
					</div>
				</form>
			</div>

			<div className="mx-auto max-w-[1240px] px-5 md:px-8">
				{submitted ? (
					<section aria-label="Hasil pencarian" className="pt-3">
						<p className="t-body mb-4 text-muted-ink">
							{num(results.length)} produk untuk “{q}” ·{" "}
							<Link to={`/produk?q=${encodeURIComponent(q)}`} className="font-medium text-sage-dark underline">
								Filter hasil
							</Link>
						</p>
						<ProductGrid products={results} fullWidth />
					</section>
				) : (
					<div className="lg:max-w-[760px]">
						{suggestions.length > 0 && (
							<section aria-labelledby="saran-title" className="pt-3">
								<h2 id="saran-title" className="t-label text-muted-ink">
									Saran
								</h2>
								<ul className="mt-2 divide-y divide-line">
									{suggestions.map((item) => (
										<li key={item}>
											<button type="button" onClick={() => run(item)} className="flex min-h-[52px] w-full items-center gap-4 text-left">
												<SearchIcon aria-hidden size={20} strokeWidth={1.6} className="text-muted-ink" />
												<span className="t-body-lg flex-1 text-ink">{item}</span>
												<ChevronRight aria-hidden size={18} strokeWidth={1.6} className="text-muted-ink" />
											</button>
										</li>
									))}
								</ul>
							</section>
						)}
						{recent.length > 0 && (
							<section aria-labelledby="riwayat-title" className="pt-6">
								<div className="flex items-center justify-between">
									<h2 id="riwayat-title" className="t-label text-muted-ink">
										Riwayat pencarian
									</h2>
									<button type="button" onClick={() => setMeta("recentSearches", [])} className="min-h-11 text-[14px] text-sage-dark">
										Hapus
									</button>
								</div>
								<ul className="mt-1 flex flex-wrap gap-2.5">
									{recent.map((term) => (
										<li key={term} className="inline-flex h-11 items-center rounded-full border border-line bg-white pl-4 text-[14.5px] text-ink">
											<button type="button" onClick={() => run(term)} className="h-full">
												{term}
											</button>
											<button type="button" aria-label={`Hapus ${term} dari riwayat`} onClick={() => removeRecentSearch(term)} className="grid h-full w-10 place-items-center text-muted-ink hover:text-ink">
												<X aria-hidden size={15} />
											</button>
										</li>
									))}
								</ul>
							</section>
						)}
						<section aria-labelledby="populer-title" className="pt-6">
							<h2 id="populer-title" className="t-label text-muted-ink">
								Populer
							</h2>
							<ul className="mt-3 flex flex-wrap gap-2.5">
								{POPULAR.map((term) => (
									<li key={term}>
										<button type="button" onClick={() => run(term)} className="inline-flex h-11 items-center rounded-full border border-line bg-white px-4 text-[14.5px] text-ink hover:border-[#cfc7b6]">
											{term}
										</button>
									</li>
								))}
							</ul>
						</section>
						{viewedProducts.length > 0 && (
							<section aria-labelledby="dilihat-title" className="pt-8">
								<h2 id="dilihat-title" className="t-h3 text-ink">
									Terakhir dilihat
								</h2>
								<ul className="mt-4 grid grid-cols-4 gap-2.5 md:gap-4">
									{viewedProducts.slice(0, 8).map((product) => (
										<li key={product.id}>
											<Link to={`/produk/${product.id}`} aria-label={product.name}>
												<ProductImage image={product.image} alt="" className="aspect-[3/4] rounded-card" />
											</Link>
										</li>
									))}
								</ul>
							</section>
						)}
					</div>
				)}
			</div>
			<span className="lg:hidden">{submitted && <BottomTabs />}</span>
		</div>
	);
}
