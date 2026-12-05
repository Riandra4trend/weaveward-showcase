import { Delete, ShieldCheck } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { ROLE_PERSONA } from "../db/catalog";
import { useCatalog } from "../db/hooks";
import { type OutletId, type Permission, type Role, ROLE_LABEL, type Staff } from "../db/schema";
import { Dialog } from "../ui/overlay";
import { clsx } from "../ui/primitives";

const STORAGE_KEY = "kasira.session";

export interface ApprovalRequest {
	permission: Permission;
	title: string;
	reason: string;
}

export interface Approval {
	staffId: string;
	name: string;
	/** True when the signed-in user already holds the permission and no PIN was asked. */
	self: boolean;
}

export interface Session {
	role: Role;
	outletId: OutletId;
	staff: Staff | undefined;
	staffId: string;
	setRole: (role: Role) => void;
	setOutlet: (outletId: OutletId) => void;
	can: (permission: Permission) => boolean;
	/** Resolves with the approving staff member, or null when the PIN prompt is dismissed. */
	requestApproval: (request: ApprovalRequest) => Promise<Approval | null>;
}

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
	const session = useContext(SessionContext);
	if (!session) throw new Error("useSession outside SessionProvider");
	return session;
}

function readStored(): { role: Role; outletId: OutletId } {
	try {
		const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<{ role: Role; outletId: OutletId }>;
		return {
			role: parsed.role && parsed.role in ROLE_PERSONA ? parsed.role : "owner",
			outletId: parsed.outletId === "riau" ? "riau" : "kemang",
		};
	} catch {
		return { role: "owner", outletId: "kemang" };
	}
}

export function SessionProvider({ children }: { children: ReactNode }) {
	const catalog = useCatalog();
	const [state, setState] = useState(readStored);
	const [pending, setPending] = useState<(ApprovalRequest & { resolve: (value: Approval | null) => void }) | null>(null);

	const persist = useCallback((next: { role: Role; outletId: OutletId }) => {
		setState(next);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	}, []);

	const staffId = ROLE_PERSONA[state.role][state.outletId];
	const staff = catalog.staffMap.get(staffId);
	const permissions = catalog.config.permissions;
	const can = useCallback((permission: Permission) => state.role === "owner" || permissions[state.role].includes(permission), [permissions, state.role]);

	const requestApproval = useCallback(
		(request: ApprovalRequest) => {
			if (can(request.permission)) return Promise.resolve<Approval | null>({ staffId, name: staff?.name ?? "", self: true });
			return new Promise<Approval | null>((resolve) => setPending({ ...request, resolve }));
		},
		[can, staff?.name, staffId],
	);

	const value = useMemo<Session>(
		() => ({
			role: state.role,
			outletId: state.outletId,
			staff,
			staffId,
			setRole: (role) => persist({ ...state, role }),
			setOutlet: (outletId) => persist({ ...state, outletId }),
			can,
			requestApproval,
		}),
		[can, persist, requestApproval, staff, staffId, state],
	);

	const approvers = catalog.staff.filter(
		(member) => member.active && member.role !== "cashier" && (member.role === "owner" || permissions[member.role].includes(pending?.permission ?? "discount.large")),
	);
	const demoApprover = approvers.find((member) => member.role === "manager" && member.outlets.includes(state.outletId));

	return (
		<SessionContext.Provider value={value}>
			{children}
			{pending && (
				<PinDialog
					request={pending}
					approvers={approvers}
					hint={demoApprover ? `Demo PIN for ${demoApprover.name} (${ROLE_LABEL[demoApprover.role]}): ${demoApprover.pin}` : undefined}
					onDone={(approval) => {
						pending.resolve(approval);
						setPending(null);
					}}
				/>
			)}
		</SessionContext.Provider>
	);
}

function PinDialog({ request, approvers, hint, onDone }: { request: ApprovalRequest; approvers: Staff[]; hint?: string; onDone: (approval: Approval | null) => void }) {
	const [pin, setPin] = useState("");
	const [error, setError] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);

	const submit = (value: string) => {
		const approver = approvers.find((member) => member.pin === value);
		if (approver) {
			onDone({ staffId: approver.id, name: approver.name, self: false });
			return;
		}
		setError("That PIN does not belong to a manager or owner. Try again.");
		setPin("");
		inputRef.current?.focus();
	};
	const press = (digit: string) => {
		setError("");
		const next = `${pin}${digit}`.slice(0, 4);
		setPin(next);
		if (next.length === 4) submit(next);
	};

	return (
		<Dialog open onClose={() => onDone(null)} title={request.title} description={request.reason} variant="center" width="24rem">
			<form
				onSubmit={(event) => {
					event.preventDefault();
					if (pin.length === 4) submit(pin);
				}}
				className="flex flex-col items-center"
			>
				<span className="mb-3 grid size-12 place-items-center rounded-full bg-brand-soft text-brand-strong">
					<ShieldCheck aria-hidden className="size-6" />
				</span>
				<label htmlFor="manager-pin" className="text-sm font-medium text-ink-2">
					Manager PIN
				</label>
				<input
					ref={inputRef}
					id="manager-pin"
					autoFocus
					inputMode="numeric"
					autoComplete="off"
					type="password"
					maxLength={4}
					value={pin}
					aria-invalid={Boolean(error) || undefined}
					aria-describedby="pin-help"
					onChange={(event) => {
						setError("");
						const next = event.target.value.replace(/\D/g, "").slice(0, 4);
						setPin(next);
						if (next.length === 4) submit(next);
					}}
					className={clsx(
						"money mt-2 h-14 w-44 rounded-xl border bg-white text-center text-3xl font-bold tracking-[0.6em] text-ink focus:ring-3 focus:outline-none",
						error ? "border-danger focus:ring-danger/20" : "border-line-strong focus:border-brand focus:ring-brand/20",
					)}
				/>
				<p id="pin-help" className={clsx("mt-2 min-h-5 text-center text-[13px]", error ? "font-medium text-danger" : "text-ink-3")} role={error ? "alert" : undefined}>
					{error || hint}
				</p>
				<div className="mt-3 grid w-full max-w-64 grid-cols-3 gap-2">
					{["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
						<button key={digit} type="button" onClick={() => press(digit)} className="money h-14 rounded-xl bg-slate-100 text-xl font-semibold text-ink transition-colors hover:bg-slate-200 active:bg-slate-300">
							{digit}
						</button>
					))}
					<span />
					<button type="button" onClick={() => press("0")} className="money h-14 rounded-xl bg-slate-100 text-xl font-semibold text-ink transition-colors hover:bg-slate-200 active:bg-slate-300">
						0
					</button>
					<button
						type="button"
						aria-label="Delete last digit"
						onClick={() => setPin((current) => current.slice(0, -1))}
						className="grid h-14 place-items-center rounded-xl text-ink-3 transition-colors hover:bg-slate-100 active:bg-slate-200"
					>
						<Delete aria-hidden className="size-6" />
					</button>
				</div>
			</form>
		</Dialog>
	);
}
