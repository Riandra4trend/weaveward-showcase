import { useLiveQuery } from "dexie-react-hooks";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ROLE_USERS } from "../db/catalog";
import { db } from "../db/db";
import type { Role, User } from "../db/types";

export type Theme = "light" | "dark";

export interface Session {
	role: Role;
	setRole: (role: Role) => void;
	/** The signed-in demo person for the current role; undefined only while Dexie loads. */
	user: User | undefined;
	userId: string;
	/** Reps only see their own deals, leads and activities. */
	isRep: boolean;
	canManageUsers: boolean;
	canEditPipeline: boolean;
	theme: Theme;
	setTheme: (theme: Theme) => void;
	toggleTheme: () => void;
}

const SessionContext = createContext<Session | null>(null);
const ROLE_KEY = "relasi:role";
const THEME_KEY = "relasi:theme";

function readRole(): Role {
	const stored = localStorage.getItem(ROLE_KEY);
	return stored === "admin" || stored === "rep" || stored === "manager" ? stored : "manager";
}

/** Called before React renders so the first paint already has the right theme. */
export function readTheme(): Theme {
	const stored = localStorage.getItem(THEME_KEY);
	if (stored === "light" || stored === "dark") return stored;
	return "light";
}

export function applyTheme(theme: Theme): void {
	document.documentElement.classList.toggle("dark", theme === "dark");
	document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b1120" : "#ffffff");
}

export function SessionProvider({ children }: { children: ReactNode }) {
	const [role, setRoleState] = useState<Role>(readRole);
	const [theme, setThemeState] = useState<Theme>(readTheme);
	const userId = ROLE_USERS[role];
	const user = useLiveQuery(() => db.users.get(userId), [userId]);

	const setRole = useCallback((next: Role) => {
		localStorage.setItem(ROLE_KEY, next);
		setRoleState(next);
	}, []);
	const setTheme = useCallback((next: Theme) => {
		localStorage.setItem(THEME_KEY, next);
		setThemeState(next);
	}, []);

	useEffect(() => applyTheme(theme), [theme]);

	const value = useMemo<Session>(
		() => ({
			role,
			setRole,
			user,
			userId,
			isRep: role === "rep",
			canManageUsers: role === "admin",
			canEditPipeline: role !== "rep",
			theme,
			setTheme,
			toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
		}),
		[role, setRole, user, userId, theme, setTheme],
	);
	return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
	const session = useContext(SessionContext);
	if (!session) throw new Error("useSession must be used inside SessionProvider");
	return session;
}
