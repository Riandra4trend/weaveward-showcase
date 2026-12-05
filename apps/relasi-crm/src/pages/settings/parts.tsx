import clsx from "clsx";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { ROLE_LABELS } from "../../db/catalog";
import type { Role } from "../../db/types";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";

/** Explains why a section is read-only and offers the role that can edit it. */
export function ReadOnlyNote({ children, switchTo }: { children: ReactNode; switchTo: Role }) {
	const { setRole } = useSession();
	const toast = useToast();
	return (
		<div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-warning-soft px-4 py-3 sm:flex-row sm:items-center dark:border-amber-500/30">
			<Lock className="hidden size-5 shrink-0 text-warning sm:block" aria-hidden />
			<p className="min-w-0 flex-1 text-sm text-fg">{children}</p>
			<Button
				size="sm"
				onClick={() => {
					setRole(switchTo);
					toast({ title: `Switched to ${ROLE_LABELS[switchTo]}`, description: "You can switch back from the user menu at any time.", tone: "success" });
				}}
			>
				Switch to {ROLE_LABELS[switchTo]}
			</Button>
		</div>
	);
}

/** Card footer with the unsaved-changes state, Discard and Save. */
export function SaveBar({ dirty, saving, onSave, onDiscard, hidden, errorCount }: { dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void; hidden?: boolean; errorCount: number }) {
	if (hidden) return null;
	return (
		<div className={clsx("flex flex-col gap-3 border-t border-line px-4 py-3 transition-colors sm:flex-row sm:items-center md:px-5", dirty ? "bg-accent-soft/60" : "bg-sunken/40")}>
			<p className="min-w-0 flex-1 text-xs text-muted" role="status">
				{errorCount ? (
					<span className="font-medium text-danger">
						Fix {errorCount} {errorCount === 1 ? "field" : "fields"} before saving.
					</span>
				) : dirty ? (
					<span className="font-medium text-fg">You have unsaved changes.</span>
				) : (
					"All changes saved."
				)}
			</p>
			<div className="flex gap-2">
				<Button size="sm" onClick={onDiscard} disabled={!dirty || saving} className="flex-1 sm:flex-none">
					Discard
				</Button>
				<Button size="sm" variant="primary" onClick={onSave} disabled={!dirty || saving || errorCount > 0} className="flex-1 sm:flex-none">
					{saving ? "Saving" : "Save changes"}
				</Button>
			</div>
		</div>
	);
}
