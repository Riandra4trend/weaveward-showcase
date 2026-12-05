import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { createPortal } from "react-dom";
import { useCatalog } from "../db/hooks";
import { db, type Order, ORDER_TYPE_LABEL, PAYMENT_LABEL } from "../db/schema";
import { fmtDate, fmtTime, num, rp } from "../lib/format";
import { modifierSummary } from "../lib/pricing";
import { qrPath } from "../lib/qris";

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
	return (
		<div className={clsx("flex justify-between gap-3", strong && "text-[15px] font-bold", muted && "text-[#475569]")}>
			<span>{label}</span>
			<span className="money shrink-0">{value}</span>
		</div>
	);
}

function Rule() {
	return <div aria-hidden className="my-2 border-t border-dashed border-[#94a3b8]" />;
}

/** 80 mm thermal receipt. Rendered on screen as a paper card and, through PrintReceipt, for window.print(). */
export function Receipt({ order, className, reprint }: { order: Order; className?: string; reprint?: boolean }) {
	const catalog = useCatalog();
	const customer = useLiveQuery(() => (order.customerId ? db.customers.get(order.customerId) : undefined), [order.customerId]);
	const outlet = catalog.outletMap.get(order.outletId);
	const staff = catalog.staffMap.get(order.staffId);
	const { config } = catalog;
	const header = config.receiptHeader.split("\n");
	const refunded = order.refunds.reduce((sum, refund) => sum + refund.amount, 0);
	const qr = qrPath(`KASIRA:${order.no}`);

	return (
		<div className={clsx("receipt w-[302px] max-w-full bg-white px-5 py-6 text-[13px] leading-[1.45] text-[#0f172a]", className)}>
			<div className="text-center">
				<p className="text-base font-bold tracking-tight">{header[0]}</p>
				{header.slice(1).map((line) => (
					<p key={line} className="text-[12px] text-[#475569]">
						{line}
					</p>
				))}
				<p className="mt-1 text-[12px]">{outlet?.address}</p>
				<p className="text-[12px]">{outlet?.phone}</p>
			</div>
			<Rule />
			<div className="text-[12px]">
				<Row label="Order" value={order.no} />
				<Row label="Date" value={`${fmtDate(order.at)} ${fmtTime(order.at)}`} />
				<Row label="Cashier" value={staff?.name.split(" ")[0] ?? ""} />
				<Row
					label="Type"
					value={`${ORDER_TYPE_LABEL[order.type]}${order.table ? `, table ${order.table}` : ""}${order.deliveryPartner ? `, ${order.deliveryPartner}` : ""}`}
				/>
				{customer && <Row label="Member" value={customer.name} />}
			</div>
			{reprint && <p className="mt-1 text-center text-[12px] font-bold">REPRINT</p>}
			<Rule />
			<ul className="space-y-1.5">
				{order.lines.map((line) => (
					<li key={line.id}>
						<div className="flex justify-between gap-3">
							<span className="font-semibold">{line.name}</span>
							<span className="money shrink-0">{rp(line.gross)}</span>
						</div>
						<div className="text-[12px] text-[#475569]">
							{line.qty} x {rp(line.unitPrice)}
							{modifierSummary(line.modifiers) && `, ${modifierSummary(line.modifiers)}`}
						</div>
						{line.note && <div className="text-[12px] italic text-[#475569]">Note: {line.note}</div>}
						{line.promoDiscount + line.lineDiscount > 0 && <Row label="  Discount" value={`-${rp(line.promoDiscount + line.lineDiscount)}`} muted />}
					</li>
				))}
			</ul>
			<Rule />
			<Row label="Subtotal" value={rp(order.gross)} />
			{order.promos.map((promo) => (
				<Row key={promo.id} label={promo.name} value={`-${rp(promo.amount)}`} muted />
			))}
			{order.lines.some((line) => line.lineDiscount > 0) && <Row label="Item discounts" value={`-${rp(order.lines.reduce((sum, line) => sum + line.lineDiscount, 0))}`} muted />}
			{order.lines.some((line) => line.orderDiscount > 0) && (
				<Row
					label={`Order discount${order.orderDiscount?.kind === "pct" ? ` ${order.orderDiscount.value}%` : ""}`}
					value={`-${rp(order.lines.reduce((sum, line) => sum + line.orderDiscount, 0))}`}
					muted
				/>
			)}
			{order.pointsRedeemed > 0 && <Row label={`Points redeemed (${num(order.pointsRedeemed)})`} value={`-${rp(order.lines.reduce((sum, line) => sum + line.redeemDiscount, 0))}`} muted />}
			{order.service > 0 && <Row label={`Service ${config.serviceRate}%`} value={rp(order.service)} />}
			{order.tax > 0 && <Row label={`PPN ${config.ppnRate}%`} value={rp(order.tax)} />}
			<div className="my-2 border-t-2 border-[#0f172a]" />
			<Row label="TOTAL" value={rp(order.total)} strong />
			<div className="mt-1.5 space-y-0.5 text-[12px]">
				{order.payments.map((payment, index) => (
					<div key={`${payment.method}-${index}`}>
						<Row label={`${PAYMENT_LABEL[payment.method]}${payment.provider ? ` ${payment.provider}` : ""}`} value={rp(payment.tendered ?? payment.amount)} />
						{payment.ref && <Row label="  Ref" value={payment.ref} muted />}
						{(payment.change ?? 0) > 0 && <Row label="Change" value={rp(payment.change ?? 0)} />}
					</div>
				))}
			</div>
			{refunded > 0 && (
				<>
					<Rule />
					<Row label="Refunded" value={`-${rp(refunded)}`} strong />
				</>
			)}
			{customer && (
				<>
					<Rule />
					<Row label="Points earned" value={`+${num(order.pointsEarned)}`} />
					<Row label="Points balance" value={num(customer.points)} />
				</>
			)}
			<Rule />
			<div className="text-center text-[12px]">
				{config.receiptFooter.split("\n").map((line) => (
					<p key={line}>{line}</p>
				))}
				<svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="mx-auto mt-3 size-20" role="img" aria-label={`Receipt code for ${order.no}`} shapeRendering="crispEdges">
					<rect width={qr.size} height={qr.size} fill="#fff" />
					<path d={qr.path} fill="#0f172a" />
				</svg>
				<p className="mt-2 text-[11px] text-[#475569]">Demo receipt from Kasira POS. No payment was processed.</p>
			</div>
		</div>
	);
}

/** Puts a copy of the receipt outside #root so the print stylesheet prints only the paper. */
export function PrintReceipt({ order, reprint }: { order: Order; reprint?: boolean }) {
	return createPortal(
		<div className="print-only">
			<Receipt order={order} reprint={reprint} className="w-[72mm] px-0 py-0" />
		</div>,
		document.body,
	);
}
