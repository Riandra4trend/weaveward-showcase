import { Shield } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import { ActionError, adminSignIn, setMeta } from "../../db/actions";
import { PHOTO } from "../../lib/images";
import { useToast } from "../../ui/overlay";
import { Button, Checkbox, InfoBox, TextField, Wordmark } from "../../ui/primitives";

export function LoginPage() {
	const navigate = useNavigate();
	const toast = useToast();
	const [email, setEmail] = useState("dewi@hollm.example");
	const [password, setPassword] = useState("hollmadmin");
	const [remember, setRemember] = useState(true);
	const [error, setError] = useState<string>();
	const [busy, setBusy] = useState(false);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setError(undefined);
		if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
			setError("Masukkan email yang valid");
			return;
		}
		setBusy(true);
		try {
			const user = await adminSignIn(email, password);
			await setMeta("adminRemember", remember);
			toast({ title: `Selamat datang, ${user.name.split(" ")[0]}`, description: user.role === "admin" ? "Masuk sebagai Admin" : "Masuk sebagai Gudang" });
			navigate("/admin", { replace: true });
		} catch (caught) {
			setError(caught instanceof ActionError ? caught.message : "Gagal masuk. Coba lagi.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col bg-ivory md:flex-row">
			<div className="relative h-52 shrink-0 overflow-hidden md:h-auto md:w-1/2">
				<img src={PHOTO.machine} alt="" width={1200} height={1600} className="absolute inset-0 size-full object-cover object-[30%_50%] grayscale" fetchPriority="high" />
				<div aria-hidden className="absolute inset-0 bg-sage mix-blend-multiply" />
				<div aria-hidden className="absolute inset-0 bg-gradient-to-b from-sage-dark/50 via-sage-dark/20 to-sage-dark/70" />
				<div className="relative flex h-full flex-col justify-between p-6 md:p-12 lg:p-[72px]">
					<Wordmark tone="white" size="lg" sub="ADMIN & GUDANG" className="items-start! self-start" />
					<p className="hidden max-w-[30rem] font-serif text-[30px] leading-9 font-medium text-white md:block lg:text-[38px] lg:leading-[44px]">Kelola produk, pesanan, dan pengiriman dalam satu tempat.</p>
					<p className="font-serif text-[20px] leading-6 font-medium text-white md:hidden">Kelola produk, pesanan, dan pengiriman dalam satu tempat.</p>
				</div>
			</div>

			<main className="flex flex-1 items-center justify-center px-5 py-10 md:px-10">
				<div className="w-full max-w-[440px]">
					<h1 className="t-h1 text-ink lg:text-[40px] lg:leading-[44px]">Masuk ke dashboard</h1>
					<p className="t-body mt-2 text-muted-ink">Gunakan akun Admin atau Gudang yang diberikan pemilik toko.</p>

					<form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
						<TextField label="Email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
						<TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
						<div className="-my-1 flex flex-wrap items-center justify-between gap-2">
							<Checkbox checked={remember} onChange={setRemember} label="Ingat saya" />
							<button
								type="button"
								onClick={() => toast({ tone: "info", title: "Password direset oleh pemilik toko", description: "Hubungi pemilik toko atau Admin. Mereka bisa mengatur ulang akunmu dari menu Pengguna & Akses." })}
								className="min-h-11 text-[13.5px] font-medium text-sage-dark hover:underline"
							>
								Lupa password?
							</button>
						</div>
						{error && (
							<p role="alert" className="t-body rounded-card bg-error-light px-4 py-3 text-error-ink">
								{error}
							</p>
						)}
						<Button type="submit" disabled={busy} className="w-full">
							{busy ? "Memeriksa…" : "Masuk"}
						</Button>
					</form>

					<InfoBox icon={Shield} className="mt-7 items-start">
						<span className="t-body-sm block">Akses sesuai peran: Admin (semua menu) · Gudang (pesanan, pengiriman, cetak resi).</span>
					</InfoBox>
					<p className="t-body-sm mt-4 text-muted-ink">
						Akun demo: <span className="font-medium text-ink">dewi@hollm.example</span> (Admin) atau <span className="font-medium text-ink">gudang1@hollm.example</span> (Gudang), dengan password apa saja minimal 8 karakter.
					</p>
				</div>
			</main>
		</div>
	);
}
