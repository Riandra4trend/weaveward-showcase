import { clsx } from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { Bell, Box, Check, Clock3, ShoppingBag, Tag, Truck } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { markNoticesRead } from "../../db/actions";
import { useCustomer } from "../../db/hooks";
import { db, type Notice } from "../../db/schema";
import { fmtNoticeTime } from "../../lib/format";
import { EmptyState } from "../../ui/primitives";
import { AccountShell } from "../account-shell";
import { Screen, SignInPrompt } from "../chrome";

const ICON: Record<Notice["icon"], typeof Truck> = { truck: Truck, check: Check, clock: Clock3, box: Box, bag: ShoppingBag, tag: Tag };

export default function Notifications() {
	const [params, setParams] = useSearchParams();
	const navigate = useNavigate();
	const { signedIn, loading } = useCustomer();
	const kind = params.get("tab") === "promo" ? "promo" : "transaksi";
	const notices = useLiveQuery(() => db.notices.orderBy("at").reverse().toArray(), []);
	const list = (notices ?? []).filter((notice) => notice.kind === kind);
	const unread = (notices ?? []).filter((notice) => !notice.read);
	const tabs = [
		{ key: "transaksi", label: "Transaksi" },
		{ key: "promo", label: "Promo" },
	] as const;

	return (
		<Screen
			title="Notifikasi"
			back="/"
			crumbs={[{ label: "Akun", to: "/akun" }, { label: "Notifikasi" }]}
			tabs
			desktopActions={
				unread.some((notice) => notice.kind === kind) ? (
					<button type="button" onClick={() => markNoticesRead(kind)} className="min-h-11 text-[14px] font-medium text-sage-dark underline">
						Tandai semua dibaca
					</button>
				) : undefined
			}
		>
			{!loading && !signedIn ? (
				<SignInPrompt />
			) : (
				<AccountShell>
					<div role="tablist" aria-label="Jenis notifikasi" className="grid grid-cols-2 border-b border-line lg:max-w-md">
						{tabs.map((tab) => {
							const active = tab.key === kind;
							const count = unread.filter((notice) => notice.kind === tab.key).length;
							return (
								<button
									key={tab.key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setParams(tab.key === "promo" ? { tab: "promo" } : {}, { replace: true })}
									className={clsx("relative h-[58px] text-[14px] font-semibold tracking-[0.14em] uppercase", active ? "text-ink after:absolute after:inset-x-[18%] after:bottom-0 after:h-0.5 after:bg-ink" : "text-muted-ink")}
								>
									{tab.label}
									{count > 0 && <span className="ml-1.5 text-[12px] text-caramel-ink">({count})</span>}
								</button>
							);
						})}
					</div>
					<div role="tabpanel" aria-label={kind === "promo" ? "Promo" : "Transaksi"}>
					{notices && list.length === 0 ? (
						<EmptyState icon={Bell} title="Belum ada notifikasi" />
					) : (
						<ul>
							{list.map((notice) => {
								const Icon = ICON[notice.icon];
								return (
									<li key={notice.id}>
										<button
											type="button"
											onClick={async () => {
												await db.notices.update(notice.id, { read: true });
												if (notice.link) navigate(notice.link);
											}}
											className={clsx("flex w-full gap-4 px-5 py-5 text-left md:px-8 lg:px-4", notice.read ? "bg-transparent hover:bg-cream/60" : "bg-cream")}
										>
											<span className={clsx("grid size-[52px] shrink-0 place-items-center rounded-full", notice.read ? "bg-sage-light text-muted-ink" : "bg-sage text-white")}>
												<Icon aria-hidden size={22} strokeWidth={1.6} />
											</span>
											<span className="min-w-0 flex-1">
												<span className="flex items-baseline justify-between gap-3">
													<span className="text-[16px] font-semibold text-ink">{notice.title}</span>
													<span className="t-body shrink-0 text-muted-ink">{fmtNoticeTime(notice.at)}</span>
												</span>
												<span className="mt-1 flex items-start gap-3">
													<span className="t-body-lg flex-1 text-muted-ink">{notice.body}</span>
													{!notice.read && (
														<span className="mt-2 size-2 shrink-0 rounded-full bg-caramel">
															<span className="sr-only">Belum dibaca</span>
														</span>
													)}
												</span>
											</span>
										</button>
									</li>
								);
							})}
						</ul>
					)}
					</div>
				</AccountShell>
			)}
		</Screen>
	);
}
