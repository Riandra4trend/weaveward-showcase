import type { Order, OrderStatus } from "../db/schema";
import type { BadgeTone } from "../ui/primitives";

/** Admin wording (Figma A2, A6): what the shop has to do next. */
export const ADMIN_STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
	unpaid: { label: "Menunggu bayar", tone: "neutral" },
	processing: { label: "Perlu diproses", tone: "caramel" },
	ready: { label: "Perlu dikirim", tone: "sage" },
	shipped: { label: "Dikirim", tone: "dark" },
	completed: { label: "Selesai", tone: "outline" },
	cancelled: { label: "Dibatalkan", tone: "error" },
};

/** Shopper wording (Figma 4.1): where the parcel is. */
export const SHOP_STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
	unpaid: { label: "Menunggu Pembayaran", tone: "caramel" },
	processing: { label: "Dikemas", tone: "neutral" },
	ready: { label: "Dikemas", tone: "neutral" },
	shipped: { label: "Dikirim", tone: "sage" },
	completed: { label: "Selesai", tone: "neutral" },
	cancelled: { label: "Dibatalkan", tone: "error" },
};

/** Shopper order tabs: Belum Bayar, Dikemas, Dikirim, Selesai. */
export const SHOP_TABS: { key: string; label: string; match: (order: Order) => boolean }[] = [
	{ key: "semua", label: "Semua", match: () => true },
	{ key: "belum-bayar", label: "Belum Bayar", match: (order) => order.status === "unpaid" },
	{ key: "dikemas", label: "Dikemas", match: (order) => order.status === "processing" || order.status === "ready" },
	{ key: "dikirim", label: "Dikirim", match: (order) => order.status === "shipped" },
	{ key: "selesai", label: "Selesai", match: (order) => order.status === "completed" },
	{ key: "dibatalkan", label: "Dibatalkan", match: (order) => order.status === "cancelled" },
];
