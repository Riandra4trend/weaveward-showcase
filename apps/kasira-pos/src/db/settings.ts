import { DEFAULT_CONFIG } from "./catalog";
import { ALL_PERMISSIONS, type Config, db, type Outlet, type Permission, type Role, type Staff } from "./schema";

export type ConfigPatch = Partial<Omit<Config, "key" | "permissions">>;

/** Merges a patch into the stored config. The register reads config live, so new sales use it at once. */
export async function saveConfig(patch: ConfigPatch): Promise<void> {
	await db.transaction("rw", db.settings, async () => {
		const current = (await db.settings.get("config")) ?? DEFAULT_CONFIG;
		await db.settings.put({ ...current, ...patch, key: "config" });
	});
}

/** Stores manager and cashier permissions in catalogue order; the owner always keeps every permission. */
export async function savePermissions(manager: Permission[], cashier: Permission[]): Promise<void> {
	const ordered = (list: Permission[]) => ALL_PERMISSIONS.map((item) => item.key).filter((key) => list.includes(key));
	const permissions: Record<Role, Permission[]> = {
		owner: ALL_PERMISSIONS.map((item) => item.key),
		manager: ordered(manager),
		cashier: ordered(cashier),
	};
	await db.transaction("rw", db.settings, async () => {
		const current = (await db.settings.get("config")) ?? DEFAULT_CONFIG;
		await db.settings.put({ ...current, permissions, key: "config" });
	});
}

export async function saveOutlet(outlet: Outlet): Promise<void> {
	await db.outlets.put(outlet);
}

export class StaffError extends Error {
	constructor(
		readonly field: "pin" | "role" | "active",
		message: string,
	) {
		super(message);
	}
}

/**
 * Adds or updates a staff member. PINs approve discounts and refunds, so they must be unique,
 * and the business always keeps at least one active owner.
 */
export async function saveStaff(member: Staff): Promise<void> {
	await db.transaction("rw", db.staff, async () => {
		const everyone = await db.staff.toArray();
		const clash = everyone.find((other) => other.id !== member.id && other.pin === member.pin);
		if (clash) throw new StaffError("pin", `${clash.name} already uses this PIN. Choose another one.`);
		const owners = everyone.filter((other) => other.id !== member.id && other.role === "owner" && other.active);
		if (!owners.length && (member.role !== "owner" || !member.active)) {
			throw new StaffError(member.role !== "owner" ? "role" : "active", "Keep at least one active owner on the account.");
		}
		await db.staff.put(member);
	});
}
