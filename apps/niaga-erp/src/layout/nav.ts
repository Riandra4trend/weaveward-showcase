import {
	BarChart3,
	ClipboardList,
	FileText,
	LayoutDashboard,
	type LucideIcon,
	Package,
	Receipt,
	Settings,
	Store,
	Target,
	Truck,
	Undo2,
	Wallet,
	Warehouse,
} from "lucide-react";
import type { Attention } from "../state/attention";

export interface NavItem {
	to: string;
	label: string;
	icon: LucideIcon;
	badge?: (attention: Attention) => { count: number; tone: "hold" | "info" | "bad" } | null;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
	{ label: "Overview", items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }] },
	{
		label: "Order to cash",
		items: [
			{ to: "/quotations", label: "Quotations", icon: FileText },
			{ to: "/orders", label: "Sales orders", icon: ClipboardList, badge: (a) => (a.approvals.length ? { count: a.approvals.length, tone: "hold" } : null) },
			{ to: "/deliveries", label: "Deliveries", icon: Truck, badge: (a) => (a.toDispatch.length ? { count: a.toDispatch.length, tone: "info" } : null) },
			{ to: "/invoices", label: "Invoices", icon: Receipt, badge: (a) => (a.toInvoice.length ? { count: a.toInvoice.length, tone: "info" } : null) },
			{ to: "/payments", label: "Payments", icon: Wallet },
			{ to: "/returns", label: "Returns", icon: Undo2, badge: (a) => (a.returnsOpen.length ? { count: a.returnsOpen.length, tone: "info" } : null) },
		],
	},
	{
		label: "Master data",
		items: [
			{ to: "/customers", label: "Customers", icon: Store },
			{ to: "/products", label: "Products", icon: Package },
			{ to: "/inventory", label: "Inventory", icon: Warehouse },
		],
	},
	{
		label: "Performance",
		items: [
			{ to: "/targets", label: "Targets", icon: Target },
			{ to: "/reports", label: "Reports", icon: BarChart3 },
		],
	},
	{ label: "Company", items: [{ to: "/settings", label: "Settings", icon: Settings }] },
];

export const BOTTOM_NAV: NavItem[] = [
	{ to: "/", label: "Home", icon: LayoutDashboard },
	{ to: "/orders", label: "Orders", icon: ClipboardList, badge: (a) => (a.approvals.length ? { count: a.approvals.length, tone: "hold" } : null) },
	{ to: "/invoices", label: "Invoices", icon: Receipt },
	{ to: "/customers", label: "Customers", icon: Store },
];
