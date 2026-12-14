/** The honesty line every footer and payment confirmation carries (the app's version of DEMO_NOTICE). */
export const DEMO_NOTICE =
	"Ini aplikasi konsep Weaveward. Merek, orang, produk, harga dan ulasan di sini fiktif, dan tidak ada pesanan atau pembayaran yang diproses.";

export const STORE = {
	name: "HOLLM",
	tagline: "Sparepart tepat, mesin awet.",
	legalName: "HOLLM Studio",
	address: "Jl. Wolter Monginsidi No. 12, Kebayoran Baru, Jakarta Selatan 12160",
	email: "halo@hollm.example",
	site: "hollm.example",
	/** Demo WhatsApp number in the reserved +62 21 0 range: no real line answers it. */
	whatsapp: "+62 21 0800 4655",
	whatsappDigits: "622108004655",
	hours: "Senin sampai Sabtu, 09.00 sampai 21.00",
	csHours: "09.00-21.00",
};

/** wa.me link with a prefilled message. */
export function whatsappLink(message: string): string {
	return `https://wa.me/${STORE.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
