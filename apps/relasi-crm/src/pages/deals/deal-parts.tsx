import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { db } from "../../db/db";
import type { Contact } from "../../db/types";
import { Skeleton } from "../../ui/display";

/** True when the media query matches; re-renders when it flips (rotation, window resize). */
export function useMediaQuery(query: string): boolean {
	const subscribe = useCallback(
		(onChange: () => void) => {
			const list = window.matchMedia(query);
			list.addEventListener("change", onChange);
			return () => list.removeEventListener("change", onChange);
		},
		[query],
	);
	return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Matches the md breakpoint (744 px) from index.css. */
export const TABLET_UP = "(min-width: 46.5rem)";
/** Matches the xl breakpoint (1280 px) from index.css. */
export const LAPTOP_UP = "(min-width: 80rem)";

/** Contacts working at the deal's company, sorted by last name. */
export function useCompanyContacts(companyId: string | undefined): Contact[] | undefined {
	return useLiveQuery(
		async () => (companyId ? (await db.contacts.where("companyId").equals(companyId).toArray()).sort((a, b) => a.lastName.localeCompare(b.lastName)) : []),
		[companyId],
	);
}

/** The deal's contacts in the order they were added; ids that no longer exist are skipped. */
export function useContactsById(ids: string[] | undefined): Contact[] | undefined {
	const key = ids ? ids.join(",") : null;
	return useLiveQuery(async () => {
		if (key === null) return undefined;
		const rows = await db.contacts.bulkGet(key ? key.split(",") : []);
		return rows.filter((c): c is Contact => Boolean(c));
	}, [key]);
}

export function contactName(contact: Pick<Contact, "firstName" | "lastName">): string {
	return `${contact.firstName} ${contact.lastName}`;
}

/**
 * Text field for whole numbers that saves while typing once the value is valid,
 * keeps the half-typed draft while focused, and snaps back into range on blur.
 */
export function NumberCell({
	value,
	min,
	max,
	onCommit,
	label,
	suffix,
	className,
}: {
	value: number;
	min: number;
	max: number;
	onCommit: (value: number) => void;
	label: string;
	suffix?: string;
	className?: string;
}) {
	const [draft, setDraft] = useState(String(value));
	const [focused, setFocused] = useState(false);
	useEffect(() => {
		if (!focused) setDraft(String(value));
	}, [value, focused]);
	const parsed = Number(draft);
	const invalid = draft === "" || !Number.isFinite(parsed) || parsed < min || parsed > max;
	return (
		<div className={className}>
			<div className="relative">
				<input
					type="number"
					inputMode="numeric"
					min={min}
					max={max}
					step={1}
					value={draft}
					aria-label={label}
					aria-invalid={invalid ? true : undefined}
					title={invalid ? `Enter a whole number from ${min} to ${max}` : undefined}
					onFocus={() => setFocused(true)}
					onChange={(event) => {
						const next = event.target.value;
						setDraft(next);
						const n = Number(next);
						if (next !== "" && Number.isFinite(n) && n >= min && n <= max && Math.round(n) !== value) onCommit(Math.round(n));
					}}
					onBlur={() => {
						setFocused(false);
						const n = Number(draft);
						const clamped = Math.min(max, Math.max(min, Number.isFinite(n) && draft !== "" ? Math.round(n) : value));
						if (clamped !== value) onCommit(clamped);
						setDraft(String(clamped));
					}}
					className="h-9 w-full rounded-md border border-line bg-surface pl-2.5 pr-7 text-right text-sm tabular-nums text-fg shadow-card transition-[border-color,box-shadow] duration-150 hover:border-line-strong focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/20 aria-invalid:border-rose-500 aria-invalid:ring-rose-500/15 pointer-coarse:h-11"
				/>
				{suffix ? <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-subtle">{suffix}</span> : null}
			</div>
		</div>
	);
}

/** Loading layout that mirrors the real screen so nothing jumps when data arrives. */
export function DealSkeleton() {
	return (
		<div className="space-y-5" role="status" aria-label="Loading deal">
			<div className="space-y-2">
				<Skeleton className="h-3.5 w-48" />
				<Skeleton className="h-8 w-80 max-w-full" />
				<Skeleton className="h-6 w-64 max-w-full" />
			</div>
			<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
				{Array.from({ length: 4 }, (_, i) => (
					<Skeleton key={i} className="h-20 rounded-xl" />
				))}
			</div>
			<Skeleton className="h-28 rounded-xl" />
			<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<div className="space-y-5">
					<Skeleton className="h-72 rounded-xl" />
					<Skeleton className="h-64 rounded-xl" />
				</div>
				<div className="hidden space-y-5 xl:block">
					<Skeleton className="h-80 rounded-xl" />
					<Skeleton className="h-48 rounded-xl" />
				</div>
			</div>
		</div>
	);
}
