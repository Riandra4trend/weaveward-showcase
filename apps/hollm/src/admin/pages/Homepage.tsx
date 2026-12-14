import { clsx } from "clsx";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { deleteBanner, reorderBanners, reorderCategories, reorderRails, saveBanner, saveRail, setBannerActive, setCategoryVisible, setRailVisible } from "../../db/actions";
import { CATEGORY_ADMIN_LABEL } from "../../db/catalog";
import { useCatalog } from "../../db/hooks";
import type { Banner, CategoryId, Rail, RailRule } from "../../db/schema";
import { fmtDay, fmtRange, isoDay, parseIsoDay, uid } from "../../lib/format";
import { PHOTO, PHOTO_ALT } from "../../lib/images";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Button, Ico, ProductImage, SelectField, TextField, Toggle } from "../../ui/primitives";
import { RAIL_RULES, railRuleLabel, useNow } from "../data";
import { Card, CardTitle, PageHeader, ReorderControls, useReorder } from "../ui";

const PHOTOS: Banner["photo"][] = ["office", "parts", "machine", "inside"];

function bannerStatus(banner: Banner, today: string): string {
	const range = fmtRange(parseIsoDay(banner.start), parseIsoDay(banner.end));
	if (banner.end < today) return `Berakhir · ${fmtDay(parseIsoDay(banner.end))}`;
	if (banner.start > today) return `Terjadwal · ${fmtDay(parseIsoDay(banner.start))}`;
	return banner.active ? `Aktif · ${range}` : `Nonaktif · ${range}`;
}

export function HomepagePage() {
	const now = useNow();
	const today = isoDay(now);
	const toast = useToast();
	const { banners, categories, rails } = useCatalog();
	const [editing, setEditing] = useState<Banner | "new" | null>(null);
	const [editingRail, setEditingRail] = useState<Rail | "new" | null>(null);

	const bannerList = useReorder(banners, async (ids) => {
		await reorderBanners(ids);
		toast({ title: "Urutan banner disimpan" });
	});
	const categoryList = useReorder(categories, async (ids) => {
		await reorderCategories(ids as CategoryId[]);
		toast({ title: "Urutan kategori disimpan" });
	});
	const railList = useReorder(rails, async (ids) => {
		await reorderRails(ids);
		toast({ title: "Urutan rel produk disimpan" });
	});

	return (
		<div>
			<PageHeader
				title="Kelola Beranda"
				subtitle="Banner promo & urutan kategori di aplikasi"
				actions={
					<Button size="md" onClick={() => setEditing("new")} className="w-full md:w-auto">
						<Ico icon={Plus} size={18} />
						Tambah Banner
					</Button>
				}
			/>

			<div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_396px]">
				<div className="flex min-w-0 flex-col gap-6">
					<section aria-labelledby="banner-title">
						<h2 id="banner-title" className="text-[16px] leading-6 font-semibold text-ink">
							Banner promo
						</h2>
						<p className="t-body-sm mt-0.5 text-muted-ink">Seret untuk mengubah urutan · ukuran 1080 × 720</p>
						<ul className="mt-4 flex flex-col gap-4">
							{bannerList.list.map((banner, index) => (
								<li
									key={banner.id}
									ref={bannerList.register(banner.id)}
									className={clsx("flex flex-wrap items-center gap-3 rounded-admin border bg-white p-3 sm:flex-nowrap sm:gap-4", bannerList.dragging === banner.id ? "border-sage shadow-float" : "border-line")}
								>
									<ReorderControls name={banner.title} index={index} count={bannerList.list.length} onMove={(delta) => bannerList.move(banner.id, delta)} handle={bannerList.handleProps(banner.id)} />
									<img src={PHOTO[banner.photo]} alt={PHOTO_ALT[banner.photo]} width={132} height={88} className="h-[66px] w-[99px] shrink-0 rounded-control object-cover sm:h-[88px] sm:w-[132px]" loading="lazy" />
									<div className="min-w-0 flex-1 basis-40">
										<p className="font-serif text-[21px] leading-6 font-medium break-words text-ink">{banner.title}</p>
										<p className="t-body-sm mt-1 text-muted-ink">{bannerStatus(banner, today)}</p>
									</div>
									<div className="ml-auto flex items-center gap-1">
										<Toggle
											checked={banner.active}
											onChange={async (value) => {
												await setBannerActive(banner.id, value);
												toast({ title: value ? "Banner diaktifkan" : "Banner dimatikan", description: banner.title });
											}}
											label={`Aktifkan banner ${banner.title}`}
											srOnlyLabel
										/>
										<button type="button" onClick={() => setEditing(banner)} aria-label={`Edit banner ${banner.title}`} className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-cream hover:text-ink">
											<Ico icon={Pencil} size={19} />
										</button>
									</div>
								</li>
							))}
						</ul>
					</section>

					<Card className="p-5 md:p-6">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<CardTitle sub="Rel produk yang tampil di bawah kategori, dari atas ke bawah">Rel produk di beranda</CardTitle>
							<Button variant="soft" size="sm" onClick={() => setEditingRail("new")}>
								<Ico icon={Plus} size={16} />
								Tambah rel
							</Button>
						</div>
						<ul className="mt-4 divide-y divide-line">
							{railList.list.map((rail, index) => (
								<li key={rail.id} ref={railList.register(rail.id)} className={clsx("flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap", railList.dragging === rail.id && "bg-ivory")}>
									<ReorderControls name={rail.title} index={index} count={railList.list.length} onMove={(delta) => railList.move(rail.id, delta)} handle={railList.handleProps(rail.id)} />
									<div className="min-w-0 flex-1 basis-40">
										<p className="font-medium text-ink">{rail.title}</p>
										<p className="t-body-sm text-muted-ink">
											{railRuleLabel(rail.rule)} · {rail.subtitle}
										</p>
									</div>
									<div className="ml-auto flex items-center gap-1">
										<Toggle
											checked={rail.visible}
											onChange={async (value) => {
												await setRailVisible(rail.id, value);
												toast({ title: value ? "Rel ditampilkan" : "Rel disembunyikan", description: rail.title });
											}}
											label={`Tampilkan rel ${rail.title}`}
											srOnlyLabel
										/>
										<button type="button" onClick={() => setEditingRail(rail)} aria-label={`Edit rel ${rail.title}`} className="grid size-11 place-items-center rounded-full text-muted-ink hover:bg-cream hover:text-ink">
											<Ico icon={Pencil} size={19} />
										</button>
									</div>
								</li>
							))}
						</ul>
					</Card>

					<div className="rounded-admin bg-cream px-5 py-5 md:px-6">
						<h2 className="font-semibold text-ink">Pratinjau di aplikasi</h2>
						<p className="t-body-sm mt-1 text-muted-ink">Perubahan banner & kategori langsung tampil di beranda aplikasi customer.</p>
						<a href="#/" target="_blank" rel="noopener" className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-sage-dark hover:underline">
							Buka beranda aplikasi
							<Ico icon={ExternalLink} size={16} />
							<span className="sr-only">(tab baru)</span>
						</a>
					</div>
				</div>

				<Card className="p-5 md:p-6">
					<CardTitle>Urutan kategori</CardTitle>
					<ul className="mt-3 flex flex-col">
						{categoryList.list.map((category, index) => (
							<li key={category.id} ref={categoryList.register(category.id)} className={clsx("flex items-center gap-3 rounded-admin py-2", categoryList.dragging === category.id && "bg-ivory")}>
								<ReorderControls name={CATEGORY_ADMIN_LABEL[category.id]} index={index} count={categoryList.list.length} onMove={(delta) => categoryList.move(category.id, delta)} handle={categoryList.handleProps(category.id)} />
								<ProductImage image={category.image} alt="" className="size-12 shrink-0 rounded-full" />
								<p className="min-w-0 flex-1 text-[14.5px] font-medium text-ink">{CATEGORY_ADMIN_LABEL[category.id]}</p>
								<Toggle
									checked={category.visible}
									onChange={async (value) => {
										await setCategoryVisible(category.id, value);
										toast({ title: value ? "Kategori ditampilkan" : "Kategori disembunyikan", description: CATEGORY_ADMIN_LABEL[category.id] });
									}}
									label={`Tampilkan kategori ${CATEGORY_ADMIN_LABEL[category.id]}`}
									srOnlyLabel
								/>
							</li>
						))}
					</ul>
				</Card>
			</div>

			{editing && <BannerDialog banner={editing === "new" ? null : editing} nextSort={Math.max(0, ...banners.map((banner) => banner.sort)) + 1} today={today} onClose={() => setEditing(null)} />}
			{editingRail && <RailDialog rail={editingRail === "new" ? null : editingRail} nextSort={Math.max(0, ...rails.map((rail) => rail.sort)) + 1} onClose={() => setEditingRail(null)} />}
		</div>
	);
}

function BannerDialog({ banner, nextSort, today, onClose }: { banner: Banner | null; nextSort: number; today: string; onClose: () => void }) {
	const toast = useToast();
	const { categories } = useCatalog();
	const [kicker, setKicker] = useState(banner?.kicker ?? "");
	const [title, setTitle] = useState(banner?.title ?? "");
	const [cta, setCta] = useState(banner?.cta ?? "Lihat koleksi");
	const [photo, setPhoto] = useState<Banner["photo"]>(banner?.photo ?? "office");
	const [link, setLink] = useState(banner?.link ?? "/kategori/fuser");
	const [start, setStart] = useState(banner?.start ?? today);
	const [end, setEnd] = useState(banner?.end ?? isoDay(parseIsoDay(today) + 30 * 86_400_000));
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [confirmDelete, setConfirmDelete] = useState(false);
	const links = [{ value: "/produk", label: "Semua produk" }, ...categories.map((category) => ({ value: `/kategori/${category.id}`, label: `Kategori: ${CATEGORY_ADMIN_LABEL[category.id]}` }))];
	if (!links.some((item) => item.value === link)) links.push({ value: link, label: `Tautan sekarang: ${link}` });

	const save = async () => {
		const next: Record<string, string> = {};
		if (title.trim().length < 3) next.title = "Judul minimal 3 karakter";
		if (!kicker.trim()) next.kicker = "Isi teks kecil di atas judul";
		if (!cta.trim()) next.cta = "Isi teks tombol";
		if (!start) next.start = "Pilih tanggal mulai";
		if (!end || end < start) next.end = "Tanggal selesai harus sama atau setelah tanggal mulai";
		setErrors(next);
		if (Object.keys(next).length > 0) return;
		await saveBanner({ id: banner?.id ?? uid("bn"), kicker: kicker.trim(), title: title.trim(), cta: cta.trim(), photo, link, start, end, active: banner?.active ?? true, sort: banner?.sort ?? nextSort });
		toast({ title: banner ? "Banner diperbarui" : "Banner ditambahkan", description: title.trim() });
		onClose();
	};

	const remove = async () => {
		if (!banner) return;
		await deleteBanner(banner.id);
		toast({ title: "Banner dihapus", description: banner.title });
		onClose();
	};

	return (
		<>
			<Dialog
				open={!confirmDelete}
				onClose={onClose}
				title={banner ? "Edit banner" : "Tambah banner"}
				variant="sheet"
				width="36rem"
				footer={
					<div className="flex flex-wrap justify-between gap-3">
						{banner ? (
							<Button variant="danger" size="md" onClick={() => setConfirmDelete(true)}>
								Hapus
							</Button>
						) : (
							<span />
						)}
						<div className="flex gap-3">
							<Button variant="outline" size="md" onClick={onClose}>
								Batal
							</Button>
							<Button size="md" onClick={save}>
								Simpan
							</Button>
						</div>
					</div>
				}
			>
				<div className="flex flex-col gap-4">
					<TextField label="Teks kecil (kicker)" value={kicker} onChange={(event) => setKicker(event.target.value)} error={errors.kicker} placeholder="Siap kirim hari ini" maxLength={40} />
					<TextField label="Judul" value={title} onChange={(event) => setTitle(event.target.value)} error={errors.title} placeholder="Paket Servis Fuser" maxLength={48} />
					<TextField label="Teks tombol (CTA)" value={cta} onChange={(event) => setCta(event.target.value)} error={errors.cta} maxLength={28} />
					<fieldset>
						<legend className="t-label mb-2 block text-muted-ink">Foto</legend>
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
							{PHOTOS.map((key) => (
								<label key={key} className={clsx("block cursor-pointer overflow-hidden rounded-control border-2", photo === key ? "border-sage" : "border-transparent")}>
									<input type="radio" name="banner-photo" checked={photo === key} onChange={() => setPhoto(key)} className="sr-only" />
									<img src={PHOTO[key]} alt={PHOTO_ALT[key]} width={150} height={100} className="aspect-[3/2] w-full object-cover" />
								</label>
							))}
						</div>
					</fieldset>
					<SelectField label="Tautan" value={link} onChange={(event) => setLink(event.target.value)}>
						{links.map((item) => (
							<option key={item.value} value={item.value}>
								{item.label}
							</option>
						))}
					</SelectField>
					<div className="grid grid-cols-2 gap-3">
						<TextField label="Mulai" type="date" value={start} onChange={(event) => setStart(event.target.value)} error={errors.start} />
						<TextField label="Selesai" type="date" value={end} min={start} onChange={(event) => setEnd(event.target.value)} error={errors.end} />
					</div>
				</div>
			</Dialog>
			<ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={remove} title="Hapus banner?" confirmLabel="Hapus" danger>
				Banner {banner?.title} hilang dari beranda aplikasi.
			</ConfirmDialog>
		</>
	);
}

function RailDialog({ rail, nextSort, onClose }: { rail: Rail | null; nextSort: number; onClose: () => void }) {
	const toast = useToast();
	const [title, setTitle] = useState(rail?.title ?? "");
	const [subtitle, setSubtitle] = useState(rail?.subtitle ?? "");
	const [rule, setRule] = useState<RailRule>(rail?.rule ?? "terlaris");
	const [error, setError] = useState<string>();
	const rules = RAIL_RULES.includes(rule) ? RAIL_RULES : [...RAIL_RULES, rule];

	const save = async () => {
		if (title.trim().length < 3) {
			setError("Judul minimal 3 karakter");
			return;
		}
		await saveRail({ id: rail?.id ?? uid("rl"), title: title.trim(), subtitle: subtitle.trim(), rule, visible: rail?.visible ?? true, sort: rail?.sort ?? nextSort });
		toast({ title: rail ? "Rel diperbarui" : "Rel ditambahkan", description: title.trim() });
		onClose();
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title={rail ? "Edit rel produk" : "Tambah rel produk"}
			variant="sheet"
			width="32rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Batal
					</Button>
					<Button size="md" onClick={save}>
						Simpan
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-4">
				<TextField label="Judul" value={title} onChange={(event) => setTitle(event.target.value)} error={error} maxLength={48} />
				<TextField label="Subjudul" value={subtitle} onChange={(event) => setSubtitle(event.target.value)} maxLength={80} />
				<SelectField label="Isi rel" value={rule} onChange={(event) => setRule(event.target.value as RailRule)}>
					{rules.map((item) => (
						<option key={item} value={item}>
							{railRuleLabel(item)}
						</option>
					))}
				</SelectField>
			</div>
		</Dialog>
	);
}
