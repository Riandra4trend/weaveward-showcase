import { createHashRouter, Outlet, RouterProvider } from "react-router";
import { AppShell } from "./layout/AppShell";
import { Boot, Preparing } from "./layout/Boot";
import { CustomersPage } from "./pages/customers/CustomersPage";
import { StatementPrint } from "./pages/customers/StatementPrint";
import { Dashboard } from "./pages/Dashboard";
import { DeliveriesPage } from "./pages/deliveries/DeliveriesPage";
import { InventoryPage } from "./pages/inventory/InventoryPage";
import { InvoicesPage } from "./pages/invoices/InvoicesPage";
import { NotFound } from "./pages/NotFound";
import { OrdersPage } from "./pages/orders/OrdersPage";
import { NewPaymentPage } from "./pages/payments/NewPaymentPage";
import { PaymentsPage } from "./pages/payments/PaymentsPage";
import { DeliveryPrint, InvoicePrint, PickListPrint, QuotationPrint } from "./pages/print/PrintViews";
import { ProductsPage } from "./pages/products/ProductsPage";
import { DocEditorPage } from "./pages/quotations/DocEditorPage";
import { QuotationsPage } from "./pages/quotations/QuotationsPage";
import { ReportsPage } from "./pages/reports/ReportsPage";
import { NewReturnPage } from "./pages/returns/NewReturnPage";
import { ReturnsPage } from "./pages/returns/ReturnsPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { TargetsPage } from "./pages/targets/TargetsPage";
import { GuardProvider } from "./state/guard";
import { SessionProvider } from "./state/session";
import { StoreProvider } from "./state/store";
import { ToastProvider } from "./ui/Toast";

function Providers() {
	return (
		<Boot>
			<StoreProvider fallback={<Preparing phase="writing" />}>
				<SessionProvider>
					<ToastProvider>
						<GuardProvider>
							<Outlet />
						</GuardProvider>
					</ToastProvider>
				</SessionProvider>
			</StoreProvider>
		</Boot>
	);
}

const router = createHashRouter([
	{
		element: <Providers />,
		children: [
			{ path: "quotations/:id/print", element: <QuotationPrint /> },
			{ path: "deliveries/:id/print", element: <DeliveryPrint /> },
			{ path: "deliveries/:id/pick-list", element: <PickListPrint /> },
			{ path: "invoices/:id/print", element: <InvoicePrint /> },
			{ path: "customers/:id/statement", element: <StatementPrint /> },
			{
				element: <AppShell />,
				children: [
					{ index: true, element: <Dashboard /> },
					{ path: "quotations", element: <QuotationsPage /> },
					{ path: "quotations/new", element: <DocEditorPage mode="quotation" /> },
					{ path: "quotations/:id", element: <QuotationsPage /> },
					{ path: "quotations/:id/edit", element: <DocEditorPage mode="quotation" /> },
					{ path: "orders", element: <OrdersPage /> },
					{ path: "orders/new", element: <DocEditorPage mode="order" /> },
					{ path: "orders/:id", element: <OrdersPage /> },
					{ path: "deliveries", element: <DeliveriesPage /> },
					{ path: "deliveries/:id", element: <DeliveriesPage /> },
					{ path: "invoices", element: <InvoicesPage /> },
					{ path: "invoices/:id", element: <InvoicesPage /> },
					{ path: "payments", element: <PaymentsPage /> },
					{ path: "payments/new", element: <NewPaymentPage /> },
					{ path: "payments/:id", element: <PaymentsPage /> },
					{ path: "returns", element: <ReturnsPage /> },
					{ path: "returns/new", element: <NewReturnPage /> },
					{ path: "returns/:id", element: <ReturnsPage /> },
					{ path: "customers", element: <CustomersPage /> },
					{ path: "customers/:id", element: <CustomersPage /> },
					{ path: "products", element: <ProductsPage /> },
					{ path: "products/:id", element: <ProductsPage /> },
					{ path: "inventory", element: <InventoryPage /> },
					{ path: "inventory/:tab", element: <InventoryPage /> },
					{ path: "targets", element: <TargetsPage /> },
					{ path: "reports", element: <ReportsPage /> },
					{ path: "reports/:tab", element: <ReportsPage /> },
					{ path: "settings", element: <SettingsPage /> },
					{ path: "settings/:tab", element: <SettingsPage /> },
					{ path: "*", element: <NotFound /> },
				],
			},
		],
	},
]);

export function App() {
	return <RouterProvider router={router} />;
}
