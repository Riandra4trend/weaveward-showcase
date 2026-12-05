import { Building, CalendarDays, ChartColumn, LayoutDashboard, Magnet, Settings, SquareKanban, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
	to: string;
	label: string;
	icon: LucideIcon;
	/** Badge source shown next to the label. */
	badge?: "leads" | "today";
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
	{
		label: "Sell",
		items: [
			{ to: "/", label: "Dashboard", icon: LayoutDashboard },
			{ to: "/deals", label: "Pipeline", icon: SquareKanban },
			{ to: "/leads", label: "Leads", icon: Magnet, badge: "leads" },
			{ to: "/activities", label: "Activities", icon: CalendarDays, badge: "today" },
		],
	},
	{
		label: "Records",
		items: [
			{ to: "/contacts", label: "Contacts", icon: Users },
			{ to: "/companies", label: "Companies", icon: Building },
		],
	},
	{
		label: "Insights",
		items: [{ to: "/reports", label: "Reports", icon: ChartColumn }],
	},
];

export const SETTINGS_ITEM: NavItem = { to: "/settings", label: "Settings", icon: Settings };

/** The four destinations on the phone bottom bar; everything else lives in the More drawer. */
export const MOBILE_TABS: NavItem[] = [
	{ to: "/", label: "Home", icon: LayoutDashboard },
	{ to: "/deals", label: "Pipeline", icon: SquareKanban },
	{ to: "/leads", label: "Leads", icon: Magnet, badge: "leads" },
	{ to: "/activities", label: "Agenda", icon: CalendarDays, badge: "today" },
];
