import { ShieldCheck } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { ROLE_LABEL, USERS } from "../db/catalog";
import type { Role } from "../db/types";
import { can, PERMISSION_LABEL, PERMISSION_OWNER, type Permission, rolesFor } from "../lib/permissions";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { useToast } from "../ui/Toast";
import { useSession } from "./session";
import { useStore } from "./store";

interface GuardApi {
	allowed: (permission: Permission) => boolean;
	/** Runs `action` when the role may; otherwise explains who can and offers to switch role, then runs it. */
	guard: (permission: Permission, action: () => void) => void;
}

const GuardContext = createContext<GuardApi | null>(null);

export function GuardProvider({ children }: { children: ReactNode }) {
	const { role, setRole } = useSession();
	const { settings } = useStore();
	const toast = useToast();
	const [request, setRequest] = useState<{ permission: Permission; action: () => void } | null>(null);
	const allowed = useCallback((permission: Permission) => can(role, permission, settings), [role, settings]);
	const guard = useCallback(
		(permission: Permission, action: () => void) => {
			if (can(role, permission, settings)) action();
			else setRequest({ permission, action });
		},
		[role, settings],
	);
	const api = useMemo(() => ({ allowed, guard }), [allowed, guard]);
	const owners = request ? rolesFor(request.permission, settings) : [];
	const preferred: Role | undefined = request ? (owners.includes(PERMISSION_OWNER[request.permission]) ? PERMISSION_OWNER[request.permission] : owners[0]) : undefined;
	const target = USERS.find((user) => user.role === preferred);
	return (
		<GuardContext.Provider value={api}>
			{children}
			<Dialog
				open={Boolean(request)}
				onClose={() => setRequest(null)}
				size="sm"
				title="This step belongs to another role"
				description={request ? `${PERMISSION_LABEL[request.permission]} is allowed for ${owners.map((r) => ROLE_LABEL[r]).join(" and ")}. You are signed in as ${ROLE_LABEL[role]}.` : undefined}
				footer={
					<>
						<Button variant="ghost" onClick={() => setRequest(null)}>
							Stay as {ROLE_LABEL[role]}
						</Button>
						{target && (
							<Button
								variant="primary"
								icon={<ShieldCheck className="size-4" aria-hidden />}
								onClick={() => {
									const pending = request;
									setRole(target.role);
									setRequest(null);
									toast.info(`Signed in as ${target.name}`, `${target.title}. Continue where you were.`);
									// Run after the role change has rendered so the action sees the new role.
									if (pending) window.setTimeout(pending.action, 50);
								}}
							>
								Switch to {target.name.split(" ")[0]}
							</Button>
						)}
					</>
				}
			>
				<p className="text-ink-700">
					Niaga separates duties the way a distributor does: sales sells, the warehouse ships, finance posts invoices and payments. In this demo you can switch roles from the user menu at any time.
				</p>
			</Dialog>
		</GuardContext.Provider>
	);
}

export function useGuard(): GuardApi {
	const api = useContext(GuardContext);
	if (!api) throw new Error("useGuard must be used inside GuardProvider");
	return api;
}
