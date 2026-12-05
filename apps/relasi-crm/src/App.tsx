import { createHashRouter, RouterProvider } from "react-router";
import { AppShell } from "./layout/AppShell";
import { Boot } from "./layout/Boot";
import { SessionProvider } from "./state/session";
import { ToastProvider } from "./state/toast";

/* Each screen is its own chunk so the first paint only parses the shell and the screen in view. */
const router = createHashRouter([
	{
		path: "/",
		element: <AppShell />,
		children: [
			{ index: true, lazy: async () => ({ Component: (await import("./pages/dashboard/DashboardPage")).DashboardPage }) },
			{ path: "leads", lazy: async () => ({ Component: (await import("./pages/leads/LeadsPage")).LeadsPage }) },
			{ path: "leads/:id", lazy: async () => ({ Component: (await import("./pages/leads/LeadDetailPage")).LeadDetailPage }) },
			{ path: "deals", lazy: async () => ({ Component: (await import("./pages/deals/PipelinePage")).PipelinePage }) },
			{ path: "deals/:id", lazy: async () => ({ Component: (await import("./pages/deals/DealDetailPage")).DealDetailPage }) },
			{ path: "contacts", lazy: async () => ({ Component: (await import("./pages/contacts/ContactsPage")).ContactsPage }) },
			{ path: "contacts/:id", lazy: async () => ({ Component: (await import("./pages/contacts/ContactDetailPage")).ContactDetailPage }) },
			{ path: "companies", lazy: async () => ({ Component: (await import("./pages/companies/CompaniesPage")).CompaniesPage }) },
			{ path: "companies/:id", lazy: async () => ({ Component: (await import("./pages/companies/CompanyDetailPage")).CompanyDetailPage }) },
			{ path: "activities", lazy: async () => ({ Component: (await import("./pages/activities/ActivitiesPage")).ActivitiesPage }) },
			{ path: "reports", lazy: async () => ({ Component: (await import("./pages/reports/ReportsPage")).ReportsPage }) },
			{ path: "settings", lazy: async () => ({ Component: (await import("./pages/settings/SettingsPage")).SettingsPage }) },
			{ path: "*", lazy: async () => ({ Component: (await import("./pages/NotFoundPage")).NotFoundPage }) },
		],
	},
]);

export function App() {
	return (
		<Boot>
			<SessionProvider>
				<ToastProvider>
					<RouterProvider router={router} />
				</ToastProvider>
			</SessionProvider>
		</Boot>
	);
}
