import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { USERS } from "../db/catalog";
import type { Role, User } from "../db/types";

interface SessionValue {
	user: User;
	role: Role;
	setRole: (role: Role) => void;
	/**
	 * The signed-in user at the moment of the call. Actions resumed after a role switch read this instead of the
	 * `user` captured when they were created, so documents record who actually posted them.
	 */
	actor: () => User;
	/** Narrows documents to the signed-in salesperson's own customers; everyone else sees everything. */
	visible: <T extends { salespersonId: string }>(items: readonly T[]) => T[];
	isMine: (item: { salespersonId: string }) => boolean;
}

const KEY = "niaga-role";
const SessionContext = createContext<SessionValue | null>(null);

function initialRole(): Role {
	const stored = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
	return USERS.some((user) => user.role === stored) ? (stored as Role) : "director";
}

function userFor(role: Role): User {
	return USERS.find((candidate) => candidate.role === role) ?? (USERS[0] as User);
}

export function SessionProvider({ children }: { children: ReactNode }) {
	const [role, setRoleState] = useState<Role>(initialRole);
	const roleRef = useRef(role);
	const setRole = useCallback((next: Role) => {
		localStorage.setItem(KEY, next);
		roleRef.current = next;
		setRoleState(next);
	}, []);
	const actor = useCallback(() => userFor(roleRef.current), []);
	const value = useMemo<SessionValue>(() => {
		const user = userFor(role);
		const own = user.salespersonId;
		return {
			user,
			role,
			setRole,
			actor,
			visible: (items) => (own ? items.filter((item) => item.salespersonId === own) : items.slice()),
			isMine: (item) => !own || item.salespersonId === own,
		};
	}, [role, setRole, actor]);
	return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
	const value = useContext(SessionContext);
	if (!value) throw new Error("useSession must be used inside SessionProvider");
	return value;
}
