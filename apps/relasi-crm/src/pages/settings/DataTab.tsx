import { useLiveQuery } from "dexie-react-hooks";
import { Database, HardDrive, Keyboard, Moon, RotateCcw, Sun } from "lucide-react";
import { useState } from "react";
import { resetDemoData } from "../../db/actions";
import { TENANT } from "../../db/catalog";
import { db, getMeta } from "../../db/db";
import { formatDateTime, formatNumber } from "../../lib/format";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Card, CardHeader, Skeleton } from "../../ui/display";
import { Segmented } from "../../ui/forms";

const SEEDED = [
	{ key: "companies", label: "Companies", count: 150 },
	{ key: "contacts", label: "Contacts", count: 400 },
	{ key: "deals", label: "Deals", count: 220 },
	{ key: "leads", label: "Leads", count: 120 },
	{ key: "activities", label: "Activities", count: 1500 },
] as const;

export function DataTab() {
	const { theme, setTheme } = useSession();
	const toast = useToast();
	const [confirming, setConfirming] = useState(false);
	const [resetting, setResetting] = useState(false);
	const current = useLiveQuery(async () => {
		const [companies, contacts, deals, leads, activities, seededAt] = await Promise.all([
			db.companies.count(),
			db.contacts.count(),
			db.deals.count(),
			db.leads.count(),
			db.activities.count(),
			getMeta<number | null>("seededAt", null),
		]);
		return { counts: { companies, contacts, deals, leads, activities }, seededAt };
	}, []);
	const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

	const reset = async () => {
		setResetting(true);
		try {
			await resetDemoData();
			setConfirming(false);
			toast({ title: "Demo data reset", description: `${TENANT.name} is back to its starting point.`, tone: "success" });
		} catch {
			toast({ title: "Could not reset the demo data", description: "Your current data is unchanged. Please try again.", tone: "error" });
		} finally {
			setResetting(false);
		}
	};

	return (
		<div className="space-y-5">
			<Card aria-labelledby="data-reset-title">
				<CardHeader
					id="data-reset-title"
					title="Demo data"
					description={`Everything you create or change lives only in this browser (IndexedDB). Nothing is sent to a server.`}
				/>
				<div className="p-4 md:p-5">
					<div className="flex items-start gap-3 rounded-lg border border-line bg-sunken/40 p-3.5">
						<span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-accent shadow-card ring-1 ring-line">
							<Database className="size-4" aria-hidden />
						</span>
						<p className="text-sm text-muted">
							Resetting regenerates the deterministic {TENANT.name} tenant: the same companies, people and deals every time, with dates moved so that today's agenda, overdue tasks and this quarter's forecast always look current.
						</p>
					</div>

					<div className="mt-4 overflow-x-auto scrollbar-thin">
						<table className="w-full min-w-[20rem] text-sm">
							<caption className="sr-only">Record counts after a reset and in this browser now</caption>
							<thead>
								<tr className="border-b border-line text-left text-2xs font-semibold uppercase tracking-wider text-subtle">
									<th scope="col" className="py-2 pr-3">
										Record
									</th>
									<th scope="col" className="px-3 py-2 text-right">
										After reset
									</th>
									<th scope="col" className="py-2 pl-3 text-right">
										In this browser now
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-line">
								{SEEDED.map((row) => {
									const now = current?.counts[row.key];
									return (
										<tr key={row.key}>
											<th scope="row" className="py-2 pr-3 text-left font-medium text-fg">
												{row.label}
											</th>
											<td className="px-3 py-2 text-right tabular-nums text-muted">{formatNumber(row.count)}</td>
											<td className="py-2 pl-3 text-right tabular-nums text-fg">
												{now === undefined ? <Skeleton className="ml-auto h-4 w-12" /> : formatNumber(now)}
												{now !== undefined && now !== row.count ? (
													<span className="ml-1.5 text-xs text-subtle">
														({now > row.count ? "+" : ""}
														{formatNumber(now - row.count)})
													</span>
												) : null}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</div>
				<div className="flex flex-col gap-3 border-t border-line bg-sunken/40 px-4 py-3 sm:flex-row sm:items-center md:px-5">
					<p className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted">
						<HardDrive className="size-3.5 shrink-0" aria-hidden />
						{current?.seededAt ? `Last generated ${formatDateTime(current.seededAt)}` : "Stored in IndexedDB in this browser"}
					</p>
					<Button variant="danger" icon={<RotateCcw aria-hidden />} onClick={() => setConfirming(true)}>
						Reset demo data
					</Button>
				</div>
			</Card>

			<Card aria-labelledby="appearance-title">
				<CardHeader id="appearance-title" title="Appearance" description="Saved in this browser and applied before the first paint." />
				<div className="divide-y divide-line">
					<div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
						<div>
							<p className="text-sm font-medium text-fg">Theme</p>
							<p className="text-xs text-muted">Dark mode keeps every chart and stage colour readable.</p>
						</div>
						<Segmented
							label="Theme"
							value={theme}
							onChange={setTheme}
							options={[
								{ value: "light", label: "Light", icon: <Sun aria-hidden /> },
								{ value: "dark", label: "Dark", icon: <Moon aria-hidden /> },
							]}
						/>
					</div>
					<div className="flex items-start gap-3 px-4 py-4 md:px-5">
						<Keyboard className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden />
						<p className="text-sm text-muted">
							Press{" "}
							<kbd className="rounded border border-line-strong bg-sunken px-1.5 py-0.5 font-sans text-xs font-medium text-fg">{isMac ? "Cmd" : "Ctrl"}</kbd>
							{" + "}
							<kbd className="rounded border border-line-strong bg-sunken px-1.5 py-0.5 font-sans text-xs font-medium text-fg">K</kbd> anywhere to open the command palette: jump to any deal, company or contact, or start a new record.
						</p>
					</div>
				</div>
			</Card>

			<Dialog
				open={confirming}
				onClose={() => {
					if (!resetting) setConfirming(false);
				}}
				title="Reset all demo data?"
				description="This replaces every record in this browser with a fresh copy of the demo tenant."
				size="sm"
				footer={
					<>
						<Button onClick={() => setConfirming(false)} disabled={resetting} data-autofocus>
							Cancel
						</Button>
						<Button variant="danger" icon={<RotateCcw aria-hidden className={resetting ? "animate-spin [animation-direction:reverse]" : undefined} />} onClick={() => void reset()} disabled={resetting}>
							{resetting ? "Resetting" : "Reset demo data"}
						</Button>
					</>
				}
			>
				<p className="text-sm text-muted">Deals you moved, leads you converted, activities you logged and settings you changed (stages, scoring, users) are all lost. Your role and theme stay as they are.</p>
			</Dialog>
		</div>
	);
}
