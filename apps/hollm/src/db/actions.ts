import { rp, uid } from "../lib/format";
import { PAYMENT_MAP, paymentLabel } from "../lib/payment";
import { COURIER_MAP, courierShort, insuranceFee, makeResi, shippingCost } from "../lib/shipping";
import { markPaid, orderCode, resetDemoData, trackingEvents } from "./seed";
import {
	type Address,
	type AdminRole,
	type AdminUser,
	type Banner,
	type CartLine,
	type CategoryId,
	type CourierId,
	db,
	DEMO_CUSTOMER_ID,
	type Order,
	type OrderItem,
	type PaymentMethod,
	type Product,
	type Rail,
} from "./schema";

const MINUTE = 60_000;
const HOUR = 3_600_000;

export class ActionError extends Error {}

/* ------------------------------------------------------------------ cart and wishlist */

export async function addToCart(productId: string, variant: string, qty = 1): Promise<void> {
	const product = await db.products.get(productId);
	const stock = product?.variants.find((item) => item.name === variant)?.stock ?? 0;
	if (!product || stock <= 0) throw new ActionError("Stok varian ini sedang habis");
	const id = `${productId}::${variant}`;
	const existing = await db.cart.get(id);
	const next = Math.min(stock, (existing?.qty ?? 0) + qty);
	await db.cart.put({ id, productId, variant, qty: next, selected: true, addedAt: existing?.addedAt ?? Date.now() });
}

export async function setCartQty(id: string, qty: number): Promise<void> {
	if (qty <= 0) {
		await db.cart.delete(id);
		return;
	}
	await db.cart.update(id, { qty });
}

export async function setCartSelected(id: string, selected: boolean): Promise<void> {
	await db.cart.update(id, { selected });
}

export async function selectAllCart(selected: boolean): Promise<void> {
	await db.cart.toCollection().modify({ selected });
}

export async function removeCartLines(ids: string[]): Promise<void> {
	await db.cart.bulkDelete(ids);
}

export async function toggleWish(productId: string): Promise<boolean> {
	const existing = await db.wishlist.get(productId);
	if (existing) {
		await db.wishlist.delete(productId);
		return false;
	}
	await db.wishlist.put({ productId, addedAt: Date.now() });
	return true;
}

/* ------------------------------------------------------------------ meta: searches, recently viewed, sessions */

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
	const row = await db.meta.get(key);
	return (row?.value as T | undefined) ?? fallback;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
	await db.meta.put({ key, value });
}

export async function addRecentSearch(term: string): Promise<void> {
	const clean = term.trim().toLowerCase();
	if (!clean) return;
	const list = await getMeta<string[]>("recentSearches", []);
	await setMeta("recentSearches", [clean, ...list.filter((item) => item !== clean)].slice(0, 8));
}

export async function removeRecentSearch(term: string): Promise<void> {
	const list = await getMeta<string[]>("recentSearches", []);
	await setMeta(
		"recentSearches",
		list.filter((item) => item !== term),
	);
}

export async function addRecentlyViewed(productId: string): Promise<void> {
	const list = await getMeta<string[]>("recentlyViewed", []);
	await setMeta("recentlyViewed", [productId, ...list.filter((item) => item !== productId)].slice(0, 12));
}

/** The demo account. Any password of eight or more characters signs in, because nothing leaves the browser. */
export const DEMO_LOGIN = { email: "rina.ayu@email.example", password: "hollmdemo1" };

export async function customerSignIn(email: string, password: string): Promise<void> {
	const customer = await db.customers.get(DEMO_CUSTOMER_ID);
	if (!customer || email.trim().toLowerCase() !== customer.email) throw new ActionError("Email belum terdaftar. Gunakan akun demo yang sudah terisi.");
	if (password.length < 8) throw new ActionError("Password minimal 8 karakter");
	await setMeta("customerSession", { signedIn: true });
}

export async function customerSignOut(): Promise<void> {
	await setMeta("customerSession", { signedIn: false });
}

/** Registration updates the demo profile, so the rest of the app keeps its orders and addresses. */
export async function customerRegister(input: { name: string; email: string; phone: string }): Promise<void> {
	await db.customers.update(DEMO_CUSTOMER_ID, { name: input.name.trim(), email: input.email.trim().toLowerCase(), phone: input.phone.trim() });
	await setMeta("customerSession", { signedIn: true });
}

export async function adminSignIn(email: string, password: string): Promise<AdminUser> {
	const user = await db.admins.where("email").equals(email.trim().toLowerCase()).first();
	if (!user) throw new ActionError("Email tidak terdaftar sebagai Admin atau Gudang");
	if (!user.active) throw new ActionError("Akun ini dinonaktifkan. Hubungi pemilik toko.");
	if (password.length < 8) throw new ActionError("Password minimal 8 karakter");
	await db.admins.update(user.id, { lastLogin: Date.now() });
	await setMeta("adminSession", { userId: user.id });
	return user;
}

export async function adminSignOut(): Promise<void> {
	await setMeta("adminSession", { userId: null });
}

/* ------------------------------------------------------------------ addresses */

export async function saveAddress(address: Address): Promise<void> {
	await db.transaction("rw", db.addresses, async () => {
		const count = await db.addresses.count();
		const primary = address.primary || count === 0;
		if (primary) await db.addresses.toCollection().modify({ primary: false });
		await db.addresses.put({ ...address, primary });
	});
}

export async function setPrimaryAddress(id: string): Promise<void> {
	await db.transaction("rw", db.addresses, async () => {
		await db.addresses.toCollection().modify({ primary: false });
		await db.addresses.update(id, { primary: true });
	});
}

export async function deleteAddress(id: string): Promise<void> {
	await db.transaction("rw", db.addresses, async () => {
		const address = await db.addresses.get(id);
		await db.addresses.delete(id);
		if (address?.primary) {
			const next = await db.addresses.toCollection().first();
			if (next) await db.addresses.update(next.id, { primary: true });
		}
	});
}

/* ------------------------------------------------------------------ checkout and payment */

export interface CheckoutInput {
	addressId: string;
	courier: CourierId;
	insurance: boolean;
	note: string;
	payment: PaymentMethod;
	/** Defaults to the selected cart lines. */
	lines?: CartLine[];
}

async function nextOrderId(at: number): Promise<string> {
	const prefix = orderCode(at, 0).slice(0, -4);
	const today = await db.orders.where("id").startsWith(prefix).primaryKeys();
	const highest = today.reduce((max, id) => Math.max(max, Number(id.slice(-4)) || 0), 0);
	return orderCode(at, highest + 1);
}

/** Turns the selected cart lines into an unpaid order, reserves stock and clears those lines from the cart. */
export async function placeOrder(input: CheckoutInput): Promise<string> {
	return db.transaction("rw", [db.cart, db.products, db.orders, db.addresses, db.customers, db.notices], async () => {
		const lines = input.lines ?? (await db.cart.toArray()).filter((line) => line.selected);
		if (lines.length === 0) throw new ActionError("Pilih minimal satu produk di keranjang");
		const address = await db.addresses.get(input.addressId);
		if (!address) throw new ActionError("Pilih alamat pengiriman");
		const customer = await db.customers.get(DEMO_CUSTOMER_ID);
		if (!customer) throw new ActionError("Masuk dulu untuk checkout");
		const items: OrderItem[] = [];
		for (const line of lines) {
			const product = await db.products.get(line.productId);
			const variant = product?.variants.find((item) => item.name === line.variant);
			if (!product || !variant) throw new ActionError("Produk di keranjang sudah tidak tersedia");
			if (variant.stock < line.qty) throw new ActionError(`Stok ${product.name} tinggal ${variant.stock}`);
			items.push({ productId: product.id, name: product.name, variant: variant.name, image: product.image, brand: product.brand, condition: variant.condition, qty: line.qty, price: variant.price, weightKg: product.weightKg });
			const variants = product.variants.map((item) => (item.name === variant.name ? { ...item, stock: item.stock - line.qty } : item));
			await db.products.update(product.id, { variants, stock: variants[0]?.stock ?? 0 });
		}
		const now = Date.now();
		const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
		const weight = items.reduce((sum, item) => sum + item.weightKg * item.qty, 0);
		const shipping = shippingCost(input.courier, address.city, weight);
		if (shipping === null) throw new ActionError("Kurir ini tidak melayani alamat atau berat paket tersebut");
		const insurance = input.insurance ? insuranceFee(subtotal) : 0;
		const id = await nextOrderId(now);
		const option = PAYMENT_MAP.get(input.payment);
		const order: Order = {
			id,
			createdAt: now,
			customerId: customer.id,
			customerName: customer.name,
			customerPhone: customer.phone,
			customerEmail: customer.email,
			address: { label: address.label, recipient: address.recipient, phone: address.phone, line: address.line, district: address.district, city: address.city, province: address.province, postal: address.postal },
			items,
			subtotal,
			shipping,
			insurance,
			total: subtotal + shipping + insurance,
			courier: input.courier,
			payment: input.payment,
			expiresAt: now + (option?.windowMin ?? 15) * MINUTE,
			status: "unpaid",
			note: input.note.trim() || undefined,
			channel: "web",
			events: [
				{ at: now, text: `Menunggu pembayaran ${option?.label ?? ""}`.trim(), by: "sistem", kind: "payment" },
				{ at: now, text: "Pesanan dibuat", by: "web", kind: "status" },
			],
		};
		await db.orders.add(order);
		await db.cart.bulkDelete(lines.map((line) => line.id));
		await db.notices.add({ id: uid("nt"), kind: "transaksi", icon: "clock", title: "Menunggu pembayaran", body: `Selesaikan pembayaran ${id} sebesar ${rp(order.total)}.`, at: now, read: false, link: `/bayar/${id}` });
		return id;
	});
}

/** The demo "simulate payment" action: marks the order paid exactly as a gateway webhook would. */
export async function payOrder(id: string): Promise<void> {
	await db.transaction("rw", [db.orders, db.notices], async () => {
		const order = await db.orders.get(id);
		if (!order) throw new ActionError("Pesanan tidak ditemukan");
		if (order.status !== "unpaid") return;
		if (order.expiresAt < Date.now()) throw new ActionError("Batas waktu pembayaran sudah habis");
		markPaid(order, Date.now());
		await db.orders.put(order);
		await db.notices.add({ id: uid("nt"), kind: "transaksi", icon: "check", title: "Pembayaran berhasil", body: `Pembayaran ${rp(order.total)} via ${paymentLabel(order.payment)} sudah kami terima.`, at: Date.now(), read: false, link: `/pesanan/${id}` });
	});
}

async function restock(order: Order): Promise<void> {
	for (const item of order.items) {
		const product = await db.products.get(item.productId);
		if (!product) continue;
		const variants = product.variants.map((variant) => (variant.name === item.variant ? { ...variant, stock: variant.stock + item.qty } : variant));
		await db.products.update(product.id, { variants, stock: variants[0]?.stock ?? 0 });
	}
}

/** Called when a payment countdown reaches zero: cancels the order and returns the reserved stock. */
export async function expireOrder(id: string): Promise<void> {
	await db.transaction("rw", [db.orders, db.products], async () => {
		const order = await db.orders.get(id);
		if (!order || order.status !== "unpaid") return;
		await restock(order);
		await db.orders.update(id, {
			status: "cancelled",
			cancelledAt: Date.now(),
			cancelReason: "Batas waktu pembayaran habis",
			events: [{ at: Date.now(), text: "Dibatalkan otomatis: batas waktu pembayaran habis", by: "sistem", kind: "status" }, ...order.events],
		});
	});
}

/** Switches an unpaid order to another payment method and restarts its payment window. */
export async function changePaymentMethod(id: string, payment: PaymentMethod): Promise<void> {
	const order = await db.orders.get(id);
	if (!order || order.status !== "unpaid") return;
	const option = PAYMENT_MAP.get(payment);
	await db.orders.update(id, {
		payment,
		expiresAt: Date.now() + (option?.windowMin ?? 15) * MINUTE,
		events: [{ at: Date.now(), text: `Metode pembayaran diganti ke ${option?.label ?? payment}`, by: "aplikasi", kind: "payment" }, ...order.events],
	});
}

export async function cancelOrder(id: string, reason: string, by: string): Promise<void> {
	await db.transaction("rw", [db.orders, db.products], async () => {
		const order = await db.orders.get(id);
		if (!order || order.status === "cancelled" || order.status === "completed" || order.status === "shipped") return;
		await restock(order);
		await db.orders.update(id, { status: "cancelled", cancelledAt: Date.now(), cancelReason: reason, events: [{ at: Date.now(), text: `Pesanan dibatalkan: ${reason}`, by, kind: "status" }, ...order.events] });
	});
}

export async function confirmReceived(id: string): Promise<void> {
	const order = await db.orders.get(id);
	if (!order || order.status !== "shipped") return;
	const now = Date.now();
	await db.orders.update(id, {
		status: "completed",
		deliveredAt: order.deliveredAt ?? now,
		completedAt: now,
		events: [{ at: now, text: "Pesanan diterima pembeli", by: order.customerName, kind: "status" }, ...order.events],
	});
}

/** Puts the order's items back in the cart, for "Beli Lagi". Returns how many lines were added. */
export async function buyAgain(items: { productId: string; variant: string; qty: number }[]): Promise<number> {
	let added = 0;
	for (const item of items) {
		try {
			await addToCart(item.productId, item.variant, item.qty);
			added += 1;
		} catch {
			// Out-of-stock lines are skipped; the caller reports how many made it.
		}
	}
	return added;
}

export async function markNoticesRead(kind: "transaksi" | "promo"): Promise<void> {
	await db.notices.filter((notice) => notice.kind === kind && !notice.read).modify({ read: true });
}

/* ------------------------------------------------------------------ admin: orders and shipping */

export async function processOrders(ids: string[], by: string): Promise<number> {
	let done = 0;
	await db.transaction("rw", db.orders, async () => {
		for (const id of ids) {
			const order = await db.orders.get(id);
			if (!order || order.status !== "processing") continue;
			await db.orders.update(id, { status: "ready", events: [{ at: Date.now(), text: "Pesanan dikemas, siap dikirim", by, kind: "status" }, ...order.events] });
			done += 1;
		}
	});
	return done;
}

/** Books a courier pickup and issues the resi, the way a shipping aggregator would. */
export async function requestPickup(ids: string[], by: string): Promise<number> {
	let done = 0;
	await db.transaction("rw", db.orders, async () => {
		for (const id of ids) {
			const order = await db.orders.get(id);
			if (!order || (order.status !== "ready" && order.status !== "processing") || order.pickupRequested) continue;
			const resi = order.resi ?? makeResi(order.courier, Number(order.id.replace(/\D/g, "").slice(-7)));
			const events = [...order.events];
			if (order.status === "processing") events.unshift({ at: Date.now(), text: "Pesanan dikemas, siap dikirim", by, kind: "status" });
			events.unshift({ at: Date.now(), text: `Resi terbit, pickup ${COURIER_MAP.get(order.courier)?.name ?? "kurir"} diminta`, by, kind: "status" });
			await db.orders.update(id, { status: "ready", resi, pickupRequested: true, events });
			done += 1;
		}
	});
	return done;
}

export async function setManualResi(id: string, resi: string, by: string): Promise<void> {
	const clean = resi.trim().toUpperCase();
	if (clean.length < 8) throw new ActionError("Nomor resi minimal 8 karakter");
	const order = await db.orders.get(id);
	if (!order) return;
	await db.orders.update(id, {
		status: order.status === "processing" ? "ready" : order.status,
		resi: clean,
		resiManual: true,
		pickupRequested: true,
		events: [{ at: Date.now(), text: `Resi manual diinput: ${clean}`, by, kind: "status" }, ...order.events],
	});
}

/** The courier collected the parcels: they move to "Dalam perjalanan" and the first scan appears for the shopper. */
export async function markPickedUp(ids: string[], by: string): Promise<number> {
	let done = 0;
	await db.transaction("rw", db.orders, async () => {
		for (const id of ids) {
			const order = await db.orders.get(id);
			if (!order || order.status !== "ready" || !order.resi) continue;
			const now = Date.now();
			const scan = trackingEvents(order, now, now + 48 * HOUR, now);
			await db.orders.update(id, { status: "shipped", shippedAt: now, events: [...scan.reverse(), { at: now, text: `Diserahkan ke ${courierShort(order.courier)}`, by, kind: "status" }, ...order.events] });
			done += 1;
		}
	});
	return done;
}

export async function markDelivered(ids: string[], by: string): Promise<number> {
	let done = 0;
	await db.transaction("rw", db.orders, async () => {
		for (const id of ids) {
			const order = await db.orders.get(id);
			if (!order || order.status !== "shipped") continue;
			const now = Date.now();
			await db.orders.update(id, {
				status: "completed",
				deliveredAt: now,
				completedAt: now,
				events: [{ at: now, text: "Paket diterima", by, place: order.address.city, kind: "tracking" }, ...order.events],
			});
			done += 1;
		}
	});
	return done;
}

export async function addOrderNote(id: string, text: string, by: string): Promise<void> {
	const order = await db.orders.get(id);
	if (!order || !text.trim()) return;
	await db.orders.update(id, { events: [{ at: Date.now(), text: text.trim(), by, kind: "note" }, ...order.events] });
}

/* ------------------------------------------------------------------ admin: catalogue */

export async function saveProduct(product: Product): Promise<void> {
	const first = product.variants[0];
	if (!first) throw new ActionError("Tambahkan minimal satu varian");
	await db.products.put({ ...product, condition: first.condition, price: first.price, compareAt: first.compareAt, stock: first.stock });
}

export async function deleteProduct(id: string): Promise<void> {
	await db.transaction("rw", [db.products, db.cart, db.wishlist], async () => {
		await db.products.delete(id);
		await db.cart.where("id").startsWith(`${id}::`).delete();
		await db.wishlist.delete(id);
	});
}

export async function setProductVisible(id: string, visible: boolean): Promise<void> {
	await db.products.update(id, { visible });
}

export async function importProducts(products: Product[]): Promise<number> {
	await db.products.bulkPut(products);
	return products.length;
}

/* ------------------------------------------------------------------ admin: homepage */

export async function saveBanner(banner: Banner): Promise<void> {
	await db.banners.put(banner);
}

export async function deleteBanner(id: string): Promise<void> {
	await db.banners.delete(id);
}

export async function setBannerActive(id: string, active: boolean): Promise<void> {
	await db.banners.update(id, { active });
}

export async function reorderBanners(ids: string[]): Promise<void> {
	await db.transaction("rw", db.banners, async () => {
		for (const [index, id] of ids.entries()) await db.banners.update(id, { sort: index + 1 });
	});
}

export async function setCategoryVisible(id: CategoryId, visible: boolean): Promise<void> {
	await db.categories.update(id, { visible });
}

export async function reorderCategories(ids: CategoryId[]): Promise<void> {
	await db.transaction("rw", db.categories, async () => {
		for (const [index, id] of ids.entries()) await db.categories.update(id, { sort: index + 1 });
	});
}

export async function saveRail(rail: Rail): Promise<void> {
	await db.rails.put(rail);
}

export async function setRailVisible(id: string, visible: boolean): Promise<void> {
	await db.rails.update(id, { visible });
}

export async function reorderRails(ids: string[]): Promise<void> {
	await db.transaction("rw", db.rails, async () => {
		for (const [index, id] of ids.entries()) await db.rails.update(id, { sort: index + 1 });
	});
}

/* ------------------------------------------------------------------ admin: users */

export async function inviteAdmin(input: { name: string; email: string; role: AdminRole }): Promise<void> {
	const email = input.email.trim().toLowerCase();
	if (await db.admins.where("email").equals(email).first()) throw new ActionError("Email ini sudah terdaftar");
	await db.admins.add({ id: uid("adm"), name: input.name.trim(), email, role: input.role, lastLogin: 0, active: true });
}

export async function setAdminActive(id: string, active: boolean): Promise<void> {
	await db.admins.update(id, { active });
}

export async function setAdminRole(id: string, role: AdminRole): Promise<void> {
	await db.admins.update(id, { role });
}

export { resetDemoData };
