import { useLiveQuery } from "dexie-react-hooks";
import { Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { ActionError, inviteAdmin, setAdminActive, setAdminRole } from "../../db/actions";
import { useAdminSession } from "../../db/hooks";
import { type AdminPermission, type AdminRole, type AdminUser, db, ROLE_PERMISSIONS } from "../../db/schema";
import { fmtRelativeDay } from "../../lib/format";
import { ConfirmDialog, Dialog, useToast } from "../../ui/overlay";
import { Badge, Button, Ico, Radio, Skeleton, TextField, Toggle } from "../../ui/primitives";
import { PERMISSION_LABEL, useNow } from "../data";
import { PageHeader, SectionTitle, Table, tdClass, thClass } from "../ui";

const ROLE_LABEL: Record<AdminRole, string> = { admin: "Admin", gudang: "Gudang" };
const PERMISSIONS = Object.keys(PERMISSION_LABEL) as AdminPermission[];

export function UsersPage() {
	const now = useNow();
	const toast = useToast();
	const { user: me } = useAdminSession();
	const admins = useLiveQuery(() => db.admins.toArray(), []);
	const [inviting, setInviting] = useState(false);
	const [deactivate, setDeactivate] = useState<AdminUser | null>(null);

	const setActive = async (user: AdminUser, active: boolean) => {
		await setAdminActive(user.id, active);
		toast({ title: active ? "Akun diaktifkan" : "Akun dinonaktifkan", description: user.name });
	};
	const changeRole = async (user: AdminUser, role: AdminRole) => {
		await setAdminRole(user.id, role);
		toast({ title: `Peran diubah ke ${ROLE_LABEL[role]}`, description: user.name });
	};

	const lastLogin = (user: AdminUser) => (user.lastLogin ? fmtRelativeDay(user.lastLogin, now) : "Belum pernah masuk");
	const roleSelect = (user: AdminUser) => (
		<select
			value={user.role}
			disabled={user.id === me?.id}
			aria-label={`Peran ${user.name}`}
			onChange={(event) => changeRole(user, event.target.value as AdminRole)}
			className="h-11 rounded-control border border-line bg-white px-2.5 text-[13.5px] text-ink outline-none focus:border-sage-dark disabled:bg-cream disabled:text-muted-ink"
		>
			<option value="admin">Admin</option>
			<option value="gudang">Gudang</option>
		</select>
	);
	const statusToggle = (user: AdminUser) => (
		<Toggle checked={user.active} disabled={user.id === me?.id} onChange={(value) => (value ? setActive(user, true) : setDeactivate(user))} label={`${user.active ? "Nonaktifkan" : "Aktifkan"} akun ${user.name}`} srOnlyLabel />
	);

	return (
		<div>
			<PageHeader
				title="Pengguna & Hak Akses"
				subtitle="Atur siapa yang bisa mengakses dashboard"
				actions={
					<Button size="md" onClick={() => setInviting(true)} className="w-full md:w-auto">
						<Ico icon={Plus} size={18} />
						Undang Pengguna
					</Button>
				}
			/>

			{!admins ? (
				<Skeleton className="mt-7 h-64" />
			) : (
				<>
					<Table
						caption="Pengguna dashboard"
						className="mt-7 hidden lg:block"
						head={
							<>
								<th className={thClass}>Nama</th>
								<th className={thClass}>Email</th>
								<th className={thClass}>Peran</th>
								<th className={thClass}>Login terakhir</th>
								<th className={thClass}>Status</th>
							</>
						}
					>
						{admins.map((user) => (
							<tr key={user.id}>
								<td className={`${tdClass} font-semibold`}>
									{user.name}
									{user.id === me?.id && <span className="t-body-sm block font-normal text-muted-ink">Kamu</span>}
								</td>
								<td className={`${tdClass} break-all`}>{user.email}</td>
								<td className={tdClass}>
									<div className="flex items-center gap-2">
										<Badge tone={user.role === "admin" ? "dark" : "caramel"}>{ROLE_LABEL[user.role]}</Badge>
										{roleSelect(user)}
									</div>
								</td>
								<td className={`${tdClass} whitespace-nowrap`}>{lastLogin(user)}</td>
								<td className={tdClass}>
									<div className="flex items-center gap-2">
										<Badge tone={user.active ? "sage" : "neutral"}>{user.active ? "Aktif" : "Nonaktif"}</Badge>
										{statusToggle(user)}
									</div>
								</td>
							</tr>
						))}
					</Table>
					<ul className="mt-7 grid gap-3 md:grid-cols-2 lg:hidden">
						{admins.map((user) => (
							<li key={user.id} className="rounded-admin border border-line bg-white p-4">
								<div className="flex flex-wrap items-start justify-between gap-2">
									<div className="min-w-0">
										<p className="font-semibold text-ink">
											{user.name}
											{user.id === me?.id && <span className="t-body-sm ml-2 font-normal text-muted-ink">Kamu</span>}
										</p>
										<p className="t-body-sm break-all text-muted-ink">{user.email}</p>
									</div>
									<Badge tone={user.role === "admin" ? "dark" : "caramel"}>{ROLE_LABEL[user.role]}</Badge>
								</div>
								<p className="t-body-sm mt-2 text-muted-ink">Login terakhir: {lastLogin(user)}</p>
								<div className="mt-2 flex flex-wrap items-center justify-between gap-2">
									{roleSelect(user)}
									<div className="flex items-center gap-2">
										<Badge tone={user.active ? "sage" : "neutral"}>{user.active ? "Aktif" : "Nonaktif"}</Badge>
										{statusToggle(user)}
									</div>
								</div>
							</li>
						))}
					</ul>
				</>
			)}

			<SectionTitle className="mt-12">Hak akses per peran</SectionTitle>
			<Table
				caption="Menu yang bisa dibuka tiap peran"
				className="mt-4 max-w-[760px]"
				head={
					<>
						<th className={thClass}>Menu</th>
						<th className={`${thClass} text-center`}>Admin</th>
						<th className={`${thClass} text-center`}>Gudang</th>
					</>
				}
			>
				{PERMISSIONS.map((permission) => (
					<tr key={permission}>
						<th scope="row" className={`${tdClass} text-left font-normal`}>
							{PERMISSION_LABEL[permission]}
						</th>
						{(["admin", "gudang"] as AdminRole[]).map((role) => {
							const allowed = ROLE_PERMISSIONS[role].includes(permission);
							return (
								<td key={role} className={`${tdClass} text-center`}>
									<Ico icon={allowed ? Check : X} size={20} className={allowed ? "mx-auto text-sage-dark" : "mx-auto text-muted-ink"} />
									<span className="sr-only">{allowed ? "Boleh" : "Tidak boleh"}</span>
								</td>
							);
						})}
					</tr>
				))}
			</Table>

			{inviting && <InviteDialog onClose={() => setInviting(false)} />}
			<ConfirmDialog
				open={deactivate !== null}
				onClose={() => setDeactivate(null)}
				onConfirm={async () => {
					if (deactivate) await setActive(deactivate, false);
					setDeactivate(null);
				}}
				title="Nonaktifkan akun?"
				confirmLabel="Nonaktifkan"
				danger
			>
				{deactivate?.name} tidak bisa masuk ke dashboard sampai akunnya diaktifkan lagi.
			</ConfirmDialog>
		</div>
	);
}

function InviteDialog({ onClose }: { onClose: () => void }) {
	const toast = useToast();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [role, setRole] = useState<AdminRole>("gudang");
	const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

	const submit = async () => {
		const next: typeof errors = {};
		if (name.trim().length < 3) next.name = "Nama minimal 3 karakter";
		if (!/^[^\s@]+@[^\s@]+\.example$/i.test(email.trim())) next.email = "Gunakan email dengan domain .example, misalnya nama@hollm.example";
		setErrors(next);
		if (next.name || next.email) return;
		try {
			await inviteAdmin({ name, email, role });
			toast({ title: "Undangan terkirim", description: `${name.trim()} bisa masuk sebagai ${ROLE_LABEL[role]}.` });
			onClose();
		} catch (caught) {
			setErrors({ email: caught instanceof ActionError ? caught.message : "Undangan gagal dikirim" });
		}
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title="Undang pengguna"
			description="Pengguna baru masuk dengan email ini dan password minimal 8 karakter."
			variant="sheet"
			width="28rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Batal
					</Button>
					<Button size="md" onClick={submit}>
						Kirim undangan
					</Button>
				</div>
			}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					void submit();
				}}
				className="flex flex-col gap-4"
			>
				<TextField label="Nama" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} autoComplete="off" />
				<TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} placeholder="nama@hollm.example" autoComplete="off" />
				<fieldset>
					<legend className="t-label mb-1 text-muted-ink">Peran</legend>
					<div className="flex flex-col">
						<Radio name="invite-role" checked={role === "admin"} onChange={() => setRole("admin")} label="Admin" description="Semua menu" />
						<Radio name="invite-role" checked={role === "gudang"} onChange={() => setRole("gudang")} label="Gudang" description="Pesanan, pengiriman, cetak resi" />
					</div>
				</fieldset>
			</form>
		</Dialog>
	);
}
