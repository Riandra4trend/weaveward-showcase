import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Printer, Truck } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { db, type Order } from "../../db/schema";
import { STORE } from "../../lib/brand";
import { code128Bars } from "../../lib/codes";
import { kg } from "../../lib/format";
import { courierLabel, ORIGIN } from "../../lib/shipping";
import { useToast } from "../../ui/overlay";
import { Button, ButtonLink, Checkbox, EmptyState, Ico, Radio, Skeleton } from "../../ui/primitives";
import { itemCount, orderWeight } from "../data";
import { Card, CardTitle, PageHeader } from "../ui";

type Size = "a6" | "thermal" | "a4";

const SIZE_LABEL: Record<Size, string> = { a6: "A6 (105 × 148 mm)", thermal: "Thermal 100 × 150 mm", a4: "A4 · 4 label/halaman" };

/** Print rules for the chosen paper: one label per page on A6 and thermal, a 2 by 2 grid on A4. */
const PRINT_CSS: Record<Size, string> = {
	a6: "@page { size: 105mm 148mm; margin: 0; } @media print { .label-sheet { display: block !important; background: none !important; padding: 0 !important; } .label-card { width: 105mm !important; height: 148mm !important; max-width: none !important; margin: 0 !important; box-shadow: none !important; break-after: page; padding: 6mm !important; } }",
	thermal: "@page { size: 100mm 150mm; margin: 0; } @media print { .label-sheet { display: block !important; background: none !important; padding: 0 !important; } .label-card { width: 100mm !important; height: 150mm !important; max-width: none !important; margin: 0 !important; box-shadow: none !important; break-after: page; padding: 5mm !important; } }",
	a4: "@page { size: A4; margin: 8mm; } @media print { .label-sheet { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 6mm !important; background: none !important; padding: 0 !important; } .label-card { max-width: none !important; width: auto !important; height: 134mm !important; box-shadow: none !important; border: 1px dashed #999 !important; break-inside: avoid; padding: 5mm !important; } .label-card:nth-child(4n) { break-after: page; } }",
};

function Barcode({ value }: { value: string }) {
	const { bars, width } = code128Bars(value);
	return (
		<svg viewBox={`0 0 ${width} 60`} preserveAspectRatio="none" role="img" aria-label={`Barcode resi ${value}`} className="h-14 w-full">
			{bars.map((bar) => (
				<rect key={bar.x} x={bar.x} y={0} width={bar.w} height={60} fill="#000" />
			))}
		</svg>
	);
}

function Label({ order, showProducts, showLogo, showNote }: { order: Order; showProducts: boolean; showLogo: boolean; showNote: boolean }) {
	const address = [order.address.line, order.address.district, order.address.city, `${order.address.province} ${order.address.postal}`].join(", ");
	return (
		<article className="label-card w-full max-w-[364px] bg-white p-5 text-black shadow-float" aria-label={`Label ${order.id}`}>
			<div className="flex items-center justify-between gap-3 border-b border-black pb-3">
				{showLogo ? <span className="font-serif text-[20px] font-medium tracking-[0.18em]">HOLLM</span> : <span className="text-[12px] font-semibold">{STORE.legalName}</span>}
				<span className="text-right text-[11px] font-semibold tracking-[0.06em] uppercase">{courierLabel(order.courier)}</span>
			</div>
			<div className="border-b border-sand py-3 text-center">
				<Barcode value={order.resi ?? order.id} />
				<p className="mt-1 text-[14px] font-semibold tracking-[0.12em] break-all">{order.resi}</p>
			</div>
			<div className="pt-3">
				<p className="text-[9.5px] font-semibold tracking-[0.1em] uppercase">Penerima</p>
				<p className="mt-0.5 text-[13px] font-semibold break-words">
					{order.address.recipient} · {order.address.phone}
				</p>
				<p className="mt-0.5 text-[12px] leading-4 break-words">{address}</p>
			</div>
			<div className="pt-4">
				<p className="text-[9.5px] font-semibold tracking-[0.1em] uppercase">Pengirim</p>
				<p className="mt-0.5 text-[12px]">
					{STORE.legalName} · {ORIGIN.phone}
				</p>
			</div>
			<div className="mt-4 rounded-control bg-ivory px-3 py-2.5 print:border print:border-black print:bg-white">
				<p className="text-[12px] font-medium">
					{order.id} · {kg(orderWeight(order))} · {itemCount(order)} item
				</p>
				<p className="text-[11px]">{order.insurance > 0 ? "Non-COD · Asuransi" : "Non-COD"}</p>
			</div>
			{showProducts && (
				<ul className="mt-3 text-[11px] leading-4">
					{order.items.map((item) => (
						<li key={`${item.productId}-${item.variant}`}>
							{item.qty}x {item.name} ({item.variant})
						</li>
					))}
				</ul>
			)}
			{showNote && order.note && <p className="mt-2 text-[11px] leading-4 italic">Catatan: {order.note}</p>}
		</article>
	);
}

export function LabelsPage() {
	const toast = useToast();
	const [params] = useSearchParams();
	const ids = (params.get("ids") ?? "").split(",").map((id) => id.trim()).filter(Boolean);
	const [size, setSize] = useState<Size>("a6");
	const [showProducts, setShowProducts] = useState(true);
	const [showLogo, setShowLogo] = useState(true);
	const [showNote, setShowNote] = useState(false);

	const orders = useLiveQuery(async () => {
		const list = ids.length > 0 ? (await db.orders.bulkGet(ids)).filter((order): order is Order => Boolean(order)) : await db.orders.where("status").equals("ready").toArray();
		return list.filter((order) => order.resi);
	}, [ids.join(",")]);

	if (!orders) return <Skeleton className="h-96" />;

	const print = () => {
		toast({ tone: "info", title: `Mencetak ${orders.length} label`, description: SIZE_LABEL[size] });
		window.print();
	};

	return (
		<div>
			<style>{PRINT_CSS[size]}</style>
			<PageHeader title="Cetak Resi" subtitle={`${orders.length} label dipilih`} className="print-hide" />
			{orders.length === 0 ? (
				<div className="print-hide mt-7 rounded-admin border border-line bg-white">
					<EmptyState icon={Truck} title="Belum ada resi untuk dicetak" action={<ButtonLink to="/admin/pengiriman">Ke Pengiriman</ButtonLink>}>
						Resi terbit setelah request pickup atau input resi manual.
					</EmptyState>
				</div>
			) : (
				<div className="mt-7 grid items-start gap-6 print:mt-0 print:block lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_276px]">
					<div className={clsx("label-sheet print-area grid justify-items-center gap-6 rounded-admin bg-sand p-4 sm:p-8", "md:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]")}>
						{orders.map((order) => (
							<Label key={order.id} order={order} showProducts={showProducts} showLogo={showLogo} showNote={showNote} />
						))}
					</div>
					<Card className="print-hide p-5 md:p-6 lg:sticky lg:top-[96px]">
						<CardTitle>Pengaturan cetak</CardTitle>
						<fieldset className="mt-4">
							<legend className="t-label text-muted-ink">Ukuran label</legend>
							<div className="mt-1 flex flex-col">
								{(Object.keys(SIZE_LABEL) as Size[]).map((key) => (
									<Radio key={key} name="label-size" checked={size === key} onChange={() => setSize(key)} label={SIZE_LABEL[key]} />
								))}
							</div>
						</fieldset>
						<fieldset className="mt-4">
							<legend className="t-label text-muted-ink">Tampilkan</legend>
							<div className="mt-1 flex flex-col">
								<Checkbox checked={showProducts} onChange={setShowProducts} label="Daftar produk" />
								<Checkbox checked={showLogo} onChange={setShowLogo} label="Logo toko" />
								<Checkbox checked={showNote} onChange={setShowNote} label="Catatan pembeli" />
							</div>
						</fieldset>
						<Button onClick={print} className="mt-6 w-full">
							<Ico icon={Printer} size={18} />
							Cetak {orders.length} label
						</Button>
					</Card>
				</div>
			)}
		</div>
	);
}
