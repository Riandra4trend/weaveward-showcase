import { clsx } from "clsx";
import { Bell, Heart, LogOut, MapPin, Package, RefreshCw, User } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router";
import { customerSignOut } from "../db/actions";
import { useCustomer } from "../db/hooks";
import { initials } from "../lib/format";
import { Ico } from "../ui/primitives";

const LINKS = [
	{ to: "/akun", label: "Akun", icon: User, end: true },
	{ to: "/pesanan", label: "Pesanan saya", icon: Package },
	{ to: "/riwayat", label: "Riwayat & beli lagi", icon: RefreshCw },
	{ to: "/wishlist", label: "Wishlist", icon: Heart },
	{ to: "/akun/alamat", label: "Buku alamat", icon: MapPin },
	{ to: "/notifikasi", label: "Notifikasi", icon: Bell },
];

/** Laptop account area: a side menu next to the content. Phones and iPads use the Akun screen as the menu. */
export function AccountShell({ children }: { children: ReactNode }) {
	const { customer } = useCustomer();
	const navigate = useNavigate();
	return (
		<div className="lg:grid lg:grid-cols-[240px_1fr] lg:items-start lg:gap-10">
			<nav aria-label="Menu akun" className="hidden rounded-card border border-line bg-white p-3 lg:sticky lg:top-6 lg:block">
				{customer && (
					<div className="flex items-center gap-3 border-b border-line px-2 pt-1 pb-4">
						<span aria-hidden className="grid size-11 place-items-center rounded-full bg-sage font-serif text-[18px] text-white">
							{initials(customer.name)}
						</span>
						<span className="min-w-0">
							<span className="block truncate text-[14.5px] font-semibold text-ink">{customer.name}</span>
							<span className="t-body-sm block truncate text-muted-ink">{customer.email}</span>
						</span>
					</div>
				)}
				<ul className="mt-2 space-y-0.5">
					{LINKS.map((link) => (
						<li key={link.to}>
							<NavLink to={link.to} end={link.end} className={({ isActive }) => clsx("flex min-h-11 items-center gap-3 rounded-control px-3 text-[14.5px]", isActive ? "bg-sage-light font-semibold text-sage-dark" : "text-ink hover:bg-cream")}>
								{({ isActive }) => (
									<>
										<Ico icon={link.icon} size={20} active={isActive} className={isActive ? "text-sage-dark" : "text-muted-ink"} />
										{link.label}
									</>
								)}
							</NavLink>
						</li>
					))}
					<li>
						<button
							type="button"
							onClick={async () => {
								await customerSignOut();
								navigate("/masuk");
							}}
							className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-[14.5px] text-error-ink hover:bg-error-light"
						>
							<Ico icon={LogOut} size={20} />
							Keluar
						</button>
					</li>
				</ul>
			</nav>
			<div className="min-w-0">{children}</div>
		</div>
	);
}
