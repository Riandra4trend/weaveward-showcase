import { useEffect, useState } from "react";
import { BRAND_NAME, CATEGORY_ADMIN_LABEL, SERIES } from "../db/catalog";
import type { AdminPermission, CourierId, Order, RailRule } from "../db/schema";
import { addDays, startOfDay } from "../lib/format";
import { COURIER_MAP } from "../lib/shipping";

/** Current time, refreshed on an interval so greetings, "today" and payment windows stay true. */
export function useNow(intervalMs = 60_000): number {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), intervalMs);
		return () => clearInterval(timer);
	}, [intervalMs]);
	return now;
}

export function greeting(now: number): string {
	const hour = new Date(now).getHours();
	if (hour < 11) return "Selamat pagi";
	if (hour < 15) return "Selamat siang";
	if (hour < 19) return "Selamat sore";
	return "Selamat malam";
}

/** Revenue counts paid orders that were not cancelled, on the day they were paid. */
export function isRevenue(order: Order): order is Order & { paidAt: number } {
	return order.paidAt !== undefined && order.status !== "cancelled";
}

export function itemCount(order: Order): number {
	return order.items.reduce((sum, item) => sum + item.qty, 0);
}

export function orderWeight(order: Order): number {
	return Math.round(order.items.reduce((sum, item) => sum + item.weightKg * item.qty, 0) * 10) / 10;
}

/** Signed percentage change, "+12%" or "-4%". */
export function pctChange(current: number, previous: number): string {
	if (previous <= 0) return current > 0 ? "+100%" : "0%";
	const pct = Math.round(((current - previous) / previous) * 100);
	return `${pct > 0 ? "+" : ""}${pct}%`;
}

export type PaymentState = "Settlement" | "Pending" | "Expired";

export function paymentState(order: Order, now = Date.now()): PaymentState {
	if (order.paidAt) return "Settlement";
	if (order.status === "unpaid" && order.expiresAt > now) return "Pending";
	return "Expired";
}

/** Daily pickup windows the courier aggregator books for the studio (simulated). */
export const PICKUP_WINDOW: Record<CourierId, { from: number; to: number }> = {
	"jnt-ez": { from: 15, to: 17 },
	"jnt-cargo": { from: 10, to: 12 },
	"jne-reg": { from: 16, to: 18 },
	"jne-yes": { from: 13, to: 15 },
	"sicepat-reg": { from: 14, to: 16 },
	"anteraja-reg": { from: 13, to: 15 },
	gosend: { from: 11, to: 20 },
};

const hh = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export function pickupWindowLabel(courier: CourierId): string {
	const window = PICKUP_WINDOW[courier];
	return `${hh(window.from)}-${hh(window.to)}`;
}

/** "J&T" for the KPI tile, the courier name without "Express". */
export function courierBrand(courier: CourierId): string {
	return (COURIER_MAP.get(courier)?.name ?? courier).replace(/ Express$/, "");
}

/** The next pickup among the given couriers: today if its window has not closed, else tomorrow. */
export function nextPickup(couriers: CourierId[], now: number): { courier: CourierId; at: number } | null {
	let best: { courier: CourierId; at: number } | null = null;
	const today = startOfDay(now);
	for (const courier of new Set(couriers)) {
		const window = PICKUP_WINDOW[courier];
		let at = today + window.from * 3_600_000;
		if (today + window.to * 3_600_000 <= now) at = addDays(today, 1) + window.from * 3_600_000;
		if (!best || at < best.at) best = { courier, at };
	}
	return best;
}

/** wa.me link to a customer's number with a prefilled message. */
export function customerWhatsapp(phone: string, message: string): string {
	let digits = phone.replace(/\D/g, "");
	if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
	return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const PERMISSION_LABEL: Record<AdminPermission, string> = {
	dashboard: "Dashboard",
	orders: "Pesanan (lihat & proses)",
	products: "Produk & import Shopee",
	shipping: "Pengiriman & cetak resi",
	reports: "Laporan penjualan",
	homepage: "Kelola beranda",
	users: "Pengguna & akses",
};

export function railRuleLabel(rule: RailRule): string {
	if (rule === "terlaris") return "Terlaris";
	if (rule === "promo") return "Promo (harga coret)";
	if (rule === "baru") return "Baru masuk";
	if (rule === "unggulan") return "Unggulan";
	const [kind, value = ""] = rule.split(":");
	if (kind === "kategori") return `Kategori: ${CATEGORY_ADMIN_LABEL[value as keyof typeof CATEGORY_ADMIN_LABEL] ?? value}`;
	if (kind === "merek") return `Merek: ${BRAND_NAME[value as keyof typeof BRAND_NAME] ?? value}`;
	if (kind === "seri") return `Seri: ${value}`;
	if (kind === "kondisi") return `Kondisi: ${value.charAt(0).toUpperCase()}${value.slice(1)}`;
	return rule;
}

export const RAIL_RULES: RailRule[] = [
	"terlaris",
	"promo",
	"baru",
	"unggulan",
	...(Object.keys(CATEGORY_ADMIN_LABEL) as (keyof typeof CATEGORY_ADMIN_LABEL)[]).map((id) => `kategori:${id}` as RailRule),
	...(Object.keys(BRAND_NAME) as (keyof typeof BRAND_NAME)[]).map((id) => `merek:${id}` as RailRule),
	...Object.values(SERIES).map((series) => `seri:${series.label}` as RailRule),
	"kondisi:original",
	"kondisi:compatible",
	"kondisi:rekondisi",
];
