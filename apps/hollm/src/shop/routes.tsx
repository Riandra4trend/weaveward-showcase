import { PackageSearch } from "lucide-react";
import { type ComponentType, lazy, type LazyExoticComponent, Suspense } from "react";
import type { RouteObject } from "react-router";
import { ButtonLink, EmptyState } from "../ui/primitives";
import { Screen, ShopLayout } from "./chrome";

/** Screen chunks load on demand; `pick` chooses the named export that becomes the lazy component. */
function screen<M>(load: () => Promise<M>, pick: (module: M) => ComponentType): LazyExoticComponent<ComponentType> {
	return lazy(async () => ({ default: pick(await load()) }));
}

const auth = () => import("./screens/auth");
const catalog = () => import("./screens/catalog");
const product = () => import("./screens/product");
const cart = () => import("./screens/cart");
const checkout = () => import("./screens/checkout");
const payment = () => import("./screens/payment");
const orders = () => import("./screens/orders");
const account = () => import("./screens/account");

const Splash = screen(auth, (m) => m.Splash);
const Onboarding = screen(auth, (m) => m.Onboarding);
const Login = screen(auth, (m) => m.Login);
const Register = screen(auth, (m) => m.Register);
const ForgotPassword = screen(auth, (m) => m.ForgotPassword);
const Home = lazy(() => import("./screens/home"));
const Categories = screen(catalog, (m) => m.Categories);
const ProductList = screen(catalog, (m) => m.ProductList);
const Search = lazy(() => import("./screens/search"));
const ProductDetail = screen(product, (m) => m.ProductDetail);
const Gallery = screen(product, (m) => m.Gallery);
const Wishlist = screen(cart, (m) => m.Wishlist);
const Cart = screen(cart, (m) => m.Cart);
const Checkout = screen(checkout, (m) => m.Checkout);
const CourierChoice = screen(checkout, (m) => m.CourierChoice);
const PaymentMethod = screen(checkout, (m) => m.PaymentMethodScreen);
const PaymentPage = screen(payment, (m) => m.PaymentPage);
const PaymentSuccess = screen(payment, (m) => m.PaymentSuccess);
const Orders = screen(orders, (m) => m.Orders);
const OrderDetail = screen(orders, (m) => m.OrderDetail);
const Tracking = screen(orders, (m) => m.Tracking);
const History = screen(orders, (m) => m.History);
const Invoice = screen(orders, (m) => m.Invoice);
const Notifications = lazy(() => import("./screens/notifications"));
const Account = screen(account, (m) => m.Account);
const Addresses = screen(account, (m) => m.Addresses);
const AddressForm = screen(account, (m) => m.AddressForm);
const ChangePassword = screen(account, (m) => m.ChangePassword);

function Fallback() {
	return <div role="status" aria-label="Memuat" className="min-h-dvh" />;
}

function page(Component: LazyExoticComponent<ComponentType>) {
	return (
		<Suspense fallback={<Fallback />}>
			<Component />
		</Suspense>
	);
}

function NotFound() {
	return (
		<Screen title="Halaman tidak ada" back="/">
			<EmptyState icon={PackageSearch} title="Halaman tidak ditemukan" action={<ButtonLink to="/">Ke beranda</ButtonLink>}>
				Link ini mungkin sudah berubah. Cari part dari beranda atau kategori.
			</EmptyState>
		</Screen>
	);
}

export const shopRoutes: RouteObject[] = [
	{ path: "/splash", element: page(Splash) },
	{ path: "/onboarding", element: page(Onboarding) },
	{ path: "/masuk", element: page(Login) },
	{ path: "/daftar", element: page(Register) },
	{ path: "/lupa-password", element: page(ForgotPassword) },
	{ path: "/produk/:id/galeri", element: page(Gallery) },
	{
		path: "/",
		element: <ShopLayout />,
		children: [
			{ index: true, element: page(Home) },
			{ path: "kategori", element: page(Categories) },
			{ path: "kategori/:id", element: page(ProductList) },
			{ path: "produk", element: page(ProductList) },
			{ path: "produk/:id", element: page(ProductDetail) },
			{ path: "cari", element: page(Search) },
			{ path: "wishlist", element: page(Wishlist) },
			{ path: "keranjang", element: page(Cart) },
			{ path: "checkout", element: page(Checkout) },
			{ path: "checkout/kurir", element: page(CourierChoice) },
			{ path: "checkout/pembayaran", element: page(PaymentMethod) },
			{ path: "bayar/:id", element: page(PaymentPage) },
			{ path: "bayar/:id/berhasil", element: page(PaymentSuccess) },
			{ path: "pesanan", element: page(Orders) },
			{ path: "pesanan/:id", element: page(OrderDetail) },
			{ path: "pesanan/:id/lacak", element: page(Tracking) },
			{ path: "pesanan/:id/invoice", element: page(Invoice) },
			{ path: "riwayat", element: page(History) },
			{ path: "notifikasi", element: page(Notifications) },
			{ path: "akun", element: page(Account) },
			{ path: "akun/alamat", element: page(Addresses) },
			{ path: "akun/alamat/baru", element: page(AddressForm) },
			{ path: "akun/alamat/:id", element: page(AddressForm) },
			{ path: "akun/password", element: page(ChangePassword) },
			{ path: "*", element: <NotFound /> },
		],
	},
];
