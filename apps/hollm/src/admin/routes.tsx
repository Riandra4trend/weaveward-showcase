import { type ComponentType, lazy, type ReactNode, Suspense } from "react";
import type { RouteObject } from "react-router";
import type { AdminPermission } from "../db/schema";

/** The admin loads as its own chunks (Recharts included), so the shop never downloads it. */
const layout = () => import("./layout");
const AdminLayout = lazy(() => layout().then((module) => ({ default: module.AdminLayout })));
const Guard = lazy(() => layout().then((module) => ({ default: module.Guard })));
const LoginPage = lazy(() => import("./pages/Login").then((module) => ({ default: module.LoginPage })));
const DashboardPage = lazy(() => import("./pages/Dashboard").then((module) => ({ default: module.DashboardPage })));
const ProductsPage = lazy(() => import("./pages/Products").then((module) => ({ default: module.ProductsPage })));
const ProductEditorPage = lazy(() => import("./pages/ProductEditor").then((module) => ({ default: module.ProductEditorPage })));
const ImportPage = lazy(() => import("./pages/Import").then((module) => ({ default: module.ImportPage })));
const OrdersPage = lazy(() => import("./pages/Orders").then((module) => ({ default: module.OrdersPage })));
const OrderDetailPage = lazy(() => import("./pages/OrderDetail").then((module) => ({ default: module.OrderDetailPage })));
const ShippingPage = lazy(() => import("./pages/Shipping").then((module) => ({ default: module.ShippingPage })));
const LabelsPage = lazy(() => import("./pages/Labels").then((module) => ({ default: module.LabelsPage })));
const ReportsPage = lazy(() => import("./pages/Reports").then((module) => ({ default: module.ReportsPage })));
const HomepagePage = lazy(() => import("./pages/Homepage").then((module) => ({ default: module.HomepagePage })));
const UsersPage = lazy(() => import("./pages/Users").then((module) => ({ default: module.UsersPage })));

function Loading({ children }: { children: ReactNode }) {
	return <Suspense fallback={<div role="status" aria-label="Memuat" className="min-h-dvh bg-ivory" />}>{children}</Suspense>;
}

function guarded(permission: AdminPermission, Page: ComponentType) {
	return (
		<Loading>
			<Guard permission={permission}>
				<Page />
			</Guard>
		</Loading>
	);
}

export const adminRoutes: RouteObject[] = [
	{
		path: "/admin/masuk",
		element: (
			<Loading>
				<LoginPage />
			</Loading>
		),
	},
	{
		path: "/admin",
		element: (
			<Loading>
				<AdminLayout />
			</Loading>
		),
		children: [
			{ index: true, element: guarded("dashboard", DashboardPage) },
			{ path: "produk", element: guarded("products", ProductsPage) },
			{ path: "produk/baru", element: guarded("products", ProductEditorPage) },
			{ path: "produk/import", element: guarded("products", ImportPage) },
			{ path: "produk/:id", element: guarded("products", ProductEditorPage) },
			{ path: "pesanan", element: guarded("orders", OrdersPage) },
			{ path: "pesanan/:id", element: guarded("orders", OrderDetailPage) },
			{ path: "pengiriman", element: guarded("shipping", ShippingPage) },
			{ path: "pengiriman/resi", element: guarded("shipping", LabelsPage) },
			{ path: "laporan", element: guarded("reports", ReportsPage) },
			{ path: "beranda", element: guarded("homepage", HomepagePage) },
			{ path: "pengguna", element: guarded("users", UsersPage) },
		],
	},
];
