import { clsx } from "clsx";
import { ChevronLeft, Lock, Mail, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ActionError, customerRegister, customerSignIn, DEMO_LOGIN } from "../../db/actions";
import { useCustomer } from "../../db/hooks";
import { STORE } from "../../lib/brand";
import { PHOTO, PHOTO_ALT } from "../../lib/images";
import { useToast } from "../../ui/overlay";
import { Button, Checkbox, InfoBox, TextField, Wordmark } from "../../ui/primitives";

/** Phone: the Figma screen. iPad: centred column. Laptop: photo panel on the left, the form on the right. */
function AuthLayout({ children, photo = "parts", top }: { children: ReactNode; photo?: "parts" | "machine" | "office"; top?: ReactNode }) {
	return (
		<div className="min-h-dvh bg-ivory lg:grid lg:grid-cols-2">
			<aside aria-hidden className="relative hidden overflow-hidden lg:block">
				<img src={PHOTO[photo]} alt="" width={900} height={600} className="absolute inset-0 size-full object-cover" />
				<span className="absolute inset-0 bg-sage/70 mix-blend-multiply" />
				<span className="absolute inset-0 bg-gradient-to-t from-[#2b2a26]/60 to-transparent" />
				<div className="absolute top-12 left-14">
					<Wordmark tone="cream" sub="SPAREPART FOTOCOPY" size="lg" className="items-start" />
				</div>
				<p className="absolute bottom-14 left-14 max-w-md font-serif text-[40px] leading-[46px] text-white italic">{STORE.tagline}</p>
			</aside>
			<main id="main" className="relative mx-auto flex min-h-dvh w-full max-w-[460px] flex-col px-6 pt-2 pb-8 md:pt-10 lg:max-w-[440px] lg:justify-center lg:py-12">
				{top}
				{children}
			</main>
		</div>
	);
}

function SocialButtons({ onPick, compact }: { onPick: (provider: string) => void; compact?: boolean }) {
	return (
		<div className={clsx(compact ? "grid grid-cols-2 gap-4" : "space-y-4")}>
			<Button variant="outline" className="w-full" onClick={() => onPick("Google")}>
				{compact ? "Google" : "Lanjut dengan Google"}
			</Button>
			<Button variant="dark" className="w-full normal-case tracking-normal text-[15px]" onClick={() => onPick("Apple")}>
				{compact ? "Apple" : "Lanjut dengan Apple"}
			</Button>
		</div>
	);
}

/* ------------------------------------------------------------------ 1.1 Splash */

export function Splash() {
	const navigate = useNavigate();
	const { signedIn, loading } = useCustomer();
	const next = signedIn ? "/" : "/onboarding";
	useEffect(() => {
		if (loading) return;
		const timer = setTimeout(() => navigate(next, { replace: true }), 5000);
		return () => clearTimeout(timer);
	}, [loading, navigate, next]);
	return (
		<main className="relative flex min-h-dvh flex-col items-center justify-center bg-sage px-6 text-white">
			<h1 className="sr-only">HOLLM, sparepart fotocopy</h1>
			<Wordmark tone="cream" size="xl" sub="SPAREPART FOTOCOPY" />
			<span aria-hidden className="absolute bottom-[23%] flex gap-2">
				<span className="size-2 rounded-full bg-white" />
				<span className="size-2 rounded-full bg-white/45" />
				<span className="size-2 rounded-full bg-white/45" />
			</span>
			<p className="absolute bottom-[10%] font-serif text-[21px] text-white italic">{STORE.tagline}</p>
			<button type="button" onClick={() => navigate(next, { replace: true })} className="absolute inset-0 cursor-default focus-visible:outline-offset-[-6px]">
				<span className="sr-only">Lanjutkan</span>
			</button>
		</main>
	);
}

/* ------------------------------------------------------------------ 1.2 Onboarding */

const SLIDES = [
	{ photo: "parts" as const, title: "Sparepart tepat, mesin awet.", text: "Drum, roller, toner, hingga mesin rekondisi untuk Canon, Fuji Xerox, Konica Minolta & Ricoh. Bayar dan lacak pesanan langsung dari aplikasi." },
	{ photo: "machine" as const, title: "Cocok dengan tipe mesinmu.", text: "Pilih merek dan seri mesin, lalu lihat part yang kompatibel lengkap dengan kondisi original, compatible atau rekondisi." },
	{ photo: "office" as const, title: "Bayar, lacak, beli lagi.", text: "QRIS, e-wallet atau virtual account, resi otomatis, dan tombol Beli Lagi untuk part yang rutin kamu ganti." },
];

export function Onboarding() {
	const [index, setIndex] = useState(0);
	const slide = SLIDES[index] ?? SLIDES[0];
	if (!slide) return null;
	return (
		<main className="min-h-dvh bg-ivory lg:grid lg:grid-cols-2">
			<div className="relative h-[52dvh] min-h-[340px] overflow-hidden lg:h-auto lg:min-h-dvh">
				<img src={PHOTO[slide.photo]} alt={PHOTO_ALT[slide.photo]} width={900} height={600} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
				<span aria-hidden className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#2b2a26]/35 to-transparent" />
				<div className="absolute inset-x-0 top-12 flex justify-center lg:top-14 lg:left-14 lg:justify-start">
					<Wordmark tone="white" size="lg" />
				</div>
			</div>
			<div className="mx-auto flex max-w-[520px] flex-col px-6 pt-4 pb-8 md:px-10 lg:justify-center lg:px-14">
				<div className="flex gap-1.5" role="tablist" aria-label="Pengenalan">
					{SLIDES.map((item, dot) => (
						<button key={item.title} type="button" role="tab" aria-selected={dot === index} aria-label={`Slide ${dot + 1}`} onClick={() => setIndex(dot)} className="grid h-6 min-w-6 place-items-center">
							<span className={clsx("block h-1 rounded-full transition-all", dot === index ? "w-8 bg-sage" : "w-3 bg-sand")} />
						</button>
					))}
				</div>
				<h1 className="t-display mt-5 text-ink lg:text-[52px] lg:leading-[56px]">{slide.title}</h1>
				<p className="t-body-lg mt-4 text-muted-ink">{slide.text}</p>
				<div className="mt-8">
					<Link to="/" className="t-button flex h-12 w-full items-center justify-center rounded-control bg-sage text-white hover:bg-sage-dark">
						Mulai belanja
					</Link>
					{index < SLIDES.length - 1 && (
						<button type="button" onClick={() => setIndex(index + 1)} className="sr-only focus:not-sr-only">
							Slide berikutnya
						</button>
					)}
					<p className="mt-4 text-center text-[15px] text-ink">
						Sudah punya akun?{" "}
						<Link to="/masuk" className="inline-flex min-h-11 items-center font-medium underline-offset-2 hover:underline">
							Masuk
						</Link>
					</p>
				</div>
			</div>
		</main>
	);
}

/* ------------------------------------------------------------------ 1.3 Login */

export function Login() {
	const navigate = useNavigate();
	const toast = useToast();
	const [email, setEmail] = useState(DEMO_LOGIN.email);
	const [password, setPassword] = useState(DEMO_LOGIN.password);
	const [error, setError] = useState<string>();
	const [busy, setBusy] = useState(false);
	const signIn = async (event?: FormEvent) => {
		event?.preventDefault();
		setBusy(true);
		try {
			await customerSignIn(email, password);
			toast({ title: "Selamat datang kembali" });
			navigate("/", { replace: true });
		} catch (failure) {
			setError(failure instanceof ActionError ? failure.message : "Gagal masuk");
			setBusy(false);
		}
	};
	const social = async (provider: string) => {
		await customerSignIn(DEMO_LOGIN.email, DEMO_LOGIN.password);
		toast({ title: `Masuk dengan ${provider} (disimulasikan)`, description: "Akun demo Rina dipakai, tidak ada data yang dikirim." });
		navigate("/", { replace: true });
	};
	return (
		<AuthLayout
			top={
				<Link to="/" aria-label="Tutup" className="-ml-3 grid size-11 place-items-center rounded-full text-ink hover:bg-cream lg:absolute lg:top-6 lg:right-0 lg:ml-0">
					<X aria-hidden size={26} strokeWidth={1.5} />
				</Link>
			}
		>
			<div className="mt-3 flex justify-center lg:hidden">
				<Wordmark />
			</div>
			<h1 className="mt-10 font-serif text-[36px] leading-[40px] font-medium text-ink lg:mt-0">Selamat datang kembali</h1>
			<p className="t-body-lg mt-3 text-muted-ink">Masuk untuk melanjutkan belanja dan melacak pesananmu.</p>
			<form onSubmit={signIn} noValidate className="mt-6 space-y-5">
				<TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={error && !password ? undefined : error} />
				<div>
					<TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
					<div className="mt-1 flex justify-end">
						<Link to="/lupa-password" className="inline-flex min-h-11 items-center text-[15px] text-muted-ink hover:text-ink">
							Lupa password?
						</Link>
					</div>
				</div>
				<Button type="submit" className="w-full" disabled={busy}>
					{busy ? "Memproses…" : "Masuk"}
				</Button>
			</form>
			<div className="my-6 flex items-center gap-4 text-[14px] text-muted-ink">
				<span className="h-px flex-1 bg-line" />
				atau
				<span className="h-px flex-1 bg-line" />
			</div>
			<SocialButtons onPick={social} />
			<p className="t-body-sm mt-4 text-center text-muted-ink">Akun demo sudah terisi. Password apa pun minimal 8 karakter diterima.</p>
			<p className="mt-auto pt-8 text-center text-[15.5px] text-ink">
				Belum punya akun?{" "}
				<Link to="/daftar" className="inline-flex min-h-11 items-center font-medium hover:underline">
					Daftar
				</Link>
			</p>
		</AuthLayout>
	);
}

/* ------------------------------------------------------------------ 1.4 Daftar */

export function Register() {
	const navigate = useNavigate();
	const toast = useToast();
	const [form, setForm] = useState({ name: "Rina Ayu Lestari", email: DEMO_LOGIN.email, phone: "+62 21 0345 6789", password: DEMO_LOGIN.password, agree: true });
	const [errors, setErrors] = useState<Record<string, string>>({});
	const submit = async (event?: FormEvent) => {
		event?.preventDefault();
		const next: Record<string, string> = {};
		if (form.name.trim().length < 3) next.name = "Nama minimal 3 huruf";
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Email tidak valid";
		if (!/^\+?[\d\s-]{9,16}$/.test(form.phone.trim())) next.phone = "Nomor HP tidak valid";
		if (form.password.length < 8 || !/[a-z]/i.test(form.password) || !/\d/.test(form.password)) next.password = "Minimal 8 karakter, kombinasi huruf & angka";
		if (!form.agree) next.agree = "Setujui Syarat & Ketentuan untuk melanjutkan";
		setErrors(next);
		if (Object.keys(next).length) return;
		await customerRegister(form);
		toast({ title: "Akun HOLLM dibuat", description: "Di demo ini akun hanya tersimpan di browser kamu." });
		navigate("/akun", { replace: true });
	};
	const social = async (provider: string) => {
		await customerSignIn(DEMO_LOGIN.email, DEMO_LOGIN.password);
		toast({ title: `Daftar dengan ${provider} (disimulasikan)` });
		navigate("/", { replace: true });
	};
	return (
		<AuthLayout
			photo="machine"
			top={
				<div className="-mx-6 flex h-14 items-center border-b border-line px-3 lg:mx-0 lg:border-0 lg:px-0">
					<Link to="/masuk" aria-label="Kembali ke halaman masuk" className="grid size-11 place-items-center rounded-full text-ink hover:bg-cream lg:-ml-3">
						<ChevronLeft aria-hidden size={24} strokeWidth={1.6} />
					</Link>
					<p className="t-titlebar flex-1 pr-11 text-center text-ink lg:hidden">Daftar</p>
				</div>
			}
		>
			<h1 className="mt-7 font-serif text-[34px] leading-10 font-medium text-ink lg:mt-4">Buat akun HOLLM</h1>
			<form onSubmit={submit} noValidate className="mt-5 space-y-5">
				<TextField label="Nama lengkap" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={errors.name} />
				<TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} error={errors.email} />
				<TextField label="Nomor HP" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} error={errors.phone} />
				<TextField label="Password" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} error={errors.password} hint="Minimal 8 karakter, kombinasi huruf & angka" inputClassName="border-sage-dark" />
				<div>
					<Checkbox checked={form.agree} onChange={(agree) => setForm({ ...form, agree })} label="Saya setuju dengan Syarat & Ketentuan serta Kebijakan Privasi" labelClassName="text-[15px] leading-5" />
					{errors.agree && <p className="t-body-sm text-error-ink">{errors.agree}</p>}
				</div>
				<Button type="submit" className="w-full">
					Daftar
				</Button>
			</form>
			<div className="mt-4">
				<SocialButtons onPick={social} compact />
			</div>
		</AuthLayout>
	);
}

/* ------------------------------------------------------------------ 1.5 Lupa password */

export function ForgotPassword() {
	const [email, setEmail] = useState(DEMO_LOGIN.email);
	const [error, setError] = useState<string>();
	const [sent, setSent] = useState(false);
	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			setError("Masukkan email yang terdaftar");
			return;
		}
		setError(undefined);
		setSent(true);
	};
	return (
		<AuthLayout
			photo="office"
			top={
				<Link to="/masuk" aria-label="Kembali ke halaman masuk" className="-ml-3 grid size-11 place-items-center rounded-full text-ink hover:bg-cream">
					<ChevronLeft aria-hidden size={24} strokeWidth={1.6} />
				</Link>
			}
		>
			<span aria-hidden className="mt-6 grid size-[84px] place-items-center rounded-full bg-sage-light text-muted-ink">
				<Lock size={34} strokeWidth={1.4} />
			</span>
			<h1 className="mt-6 font-serif text-[36px] leading-10 font-medium text-ink">Lupa password?</h1>
			<p className="t-body-lg mt-2 text-muted-ink">Masukkan email yang terdaftar. Kami akan mengirim link untuk membuat password baru.</p>
			<form onSubmit={submit} noValidate className="mt-7">
				<TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={error} inputClassName="border-sage-dark" />
				<Button type="submit" className="mt-6 w-full">
					Kirim link reset
				</Button>
			</form>
			<InfoBox icon={Mail} className="mt-6">
				{sent ? `Link reset dikirim ke ${email}. Ini demo: tidak ada email yang benar-benar dikirim.` : "Link berlaku 30 menit. Cek juga folder spam bila email belum masuk."}
			</InfoBox>
			{sent && (
				<Link to="/masuk" className="mt-6 inline-flex min-h-11 items-center justify-center text-[15px] font-medium text-sage-dark underline">
					Kembali ke halaman masuk
				</Link>
			)}
		</AuthLayout>
	);
}
