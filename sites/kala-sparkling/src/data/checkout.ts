/** Delivery cities, couriers and payment methods for checkout. */
export const CITIES = [
	{ name: "Jakarta", zone: "java" },
	{ name: "Bandung", zone: "java" },
	{ name: "Bekasi", zone: "java" },
	{ name: "Bogor", zone: "java" },
	{ name: "Depok", zone: "java" },
	{ name: "Malang", zone: "java" },
	{ name: "Semarang", zone: "java" },
	{ name: "Surabaya", zone: "java" },
	{ name: "Surakarta", zone: "java" },
	{ name: "Tangerang", zone: "java" },
	{ name: "Yogyakarta", zone: "java" },
	{ name: "Balikpapan", zone: "outer" },
	{ name: "Denpasar", zone: "outer" },
	{ name: "Makassar", zone: "outer" },
	{ name: "Manado", zone: "outer" },
	{ name: "Medan", zone: "outer" },
	{ name: "Palembang", zone: "outer" },
	{ name: "Pekanbaru", zone: "outer" },
] as const;

export const COURIERS = [
	{ id: "jne", name: "JNE REG", eta: "2 to 3 days on Java, 3 to 5 days elsewhere" },
	{ id: "sicepat", name: "SiCepat REG", eta: "2 to 3 days on Java, 3 to 5 days elsewhere" },
	{ id: "gosend", name: "GoSend Same Day", eta: "Today, for orders paid before 13.00 WIB in Jakarta and Bandung" },
] as const;

export const PAYMENTS = [
	{ id: "qris", name: "QRIS", note: "Scan with any banking or e-wallet app" },
	{ id: "bca", name: "BCA virtual account", note: "Pay from BCA mobile, KlikBCA or an ATM" },
	{ id: "mandiri", name: "Mandiri virtual account", note: "Pay from Livin' by Mandiri or an ATM" },
	{ id: "bni", name: "BNI virtual account", note: "Pay from BNI Mobile Banking or an ATM" },
	{ id: "gopay", name: "GoPay", note: "Confirm in the Gojek app" },
	{ id: "ovo", name: "OVO", note: "Confirm in the OVO app" },
	{ id: "shopeepay", name: "ShopeePay", note: "Confirm in the Shopee app" },
] as const;

export interface PlacedOrder {
	number: string;
	placedAt: string;
	name: string;
	email: string;
	city: string;
	courier: string;
	payment: string;
	items: { id: string; name: string; detail: string; qty: number; total: number }[];
	subtotal: number;
	shipping: number;
	total: number;
}

export const ORDER_KEY = "kala-last-order";
