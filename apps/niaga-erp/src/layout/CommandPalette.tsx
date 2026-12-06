import clsx from "clsx";
import { ClipboardList, CornerDownLeft, FileText, Package, Receipt, Search, Store, Truck, Undo2, Wallet } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { fmtDate } from "../lib/dates";
import { rp } from "../lib/format";
import { useSession } from "../state/session";
import { useStore } from "../state/store";
import { useFocusTrap } from "../ui/Dialog";

interface Result {
	key: string;
	group: string;
	title: string;
	meta: string;
	to: string;
	icon: ReactNode;
}

const icon = (Icon: typeof Search) => <Icon className="size-4" aria-hidden />;

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
	const store = useStore();
	const { visible } = useSession();
	const navigate = useNavigate();
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const panel = useRef<HTMLDivElement>(null);
	useFocusTrap(open, panel, onClose);

	useEffect(() => {
		if (open) {
			setQuery("");
			setActive(0);
		}
	}, [open]);

	const results = useMemo<Result[]>(() => {
		const q = query.trim().toLowerCase();
		if (q.length < 2) return [];
		const name = (id: string) => store.customerById.get(id)?.name ?? "";
		const hit = (...fields: string[]) => fields.some((field) => field.toLowerCase().includes(q));
		const out: Result[] = [];
		const add = (list: Result[]) => out.push(...list.slice(0, 5));
		add(
			visible(store.customers)
				.filter((c) => hit(c.name, c.code, c.city))
				.map((c) => ({ key: c.id, group: "Customers", title: c.name, meta: `${c.code} · ${c.segment} · ${c.city}`, to: `/customers/${c.id}`, icon: icon(Store) })),
		);
		add(
			store.products
				.filter((p) => hit(p.name, p.sku, p.brand))
				.map((p) => ({ key: p.id, group: "Products", title: p.name, meta: `${p.sku} · ${p.category} · ${p.caseQty} pcs per carton`, to: `/products/${p.id}`, icon: icon(Package) })),
		);
		const docs: Result[] = [
			...visible(store.orders).filter((o) => hit(o.number, name(o.customerId), o.poNumber)).map((o) => ({ key: o.id, group: "Sales orders", title: o.number, meta: `${name(o.customerId)} · ${fmtDate(o.date)}`, to: `/orders/${o.id}`, icon: icon(ClipboardList) })),
			...visible(store.quotations).filter((d) => hit(d.number, name(d.customerId))).map((d) => ({ key: d.id, group: "Quotations", title: d.number, meta: `${name(d.customerId)} · ${fmtDate(d.date)}`, to: `/quotations/${d.id}`, icon: icon(FileText) })),
			...visible(store.invoices).filter((d) => hit(d.number, d.taxNumber, name(d.customerId))).map((d) => ({ key: d.id, group: "Invoices", title: d.number, meta: `${name(d.customerId)} · ${rp(d.total)}`, to: `/invoices/${d.id}`, icon: icon(Receipt) })),
			...visible(store.deliveries).filter((d) => hit(d.number, name(d.customerId))).map((d) => ({ key: d.id, group: "Deliveries", title: d.number, meta: `${name(d.customerId)} · ${fmtDate(d.date)}`, to: `/deliveries/${d.id}`, icon: icon(Truck) })),
			...visible(store.payments).filter((d) => hit(d.number, d.reference, name(d.customerId))).map((d) => ({ key: d.id, group: "Payments", title: d.number, meta: `${name(d.customerId)} · ${rp(d.amount)}`, to: `/payments/${d.id}`, icon: icon(Wallet) })),
			...visible(store.returns).filter((d) => hit(d.number, name(d.customerId))).map((d) => ({ key: d.id, group: "Returns", title: d.number, meta: `${name(d.customerId)} · ${d.reason}`, to: `/returns/${d.id}`, icon: icon(Undo2) })),
		];
		add(docs);
		return out;
	}, [query, store, visible]);

	useEffect(() => setActive(0), [query]);

	if (!open) return null;
	const go = (result: Result | undefined) => {
		if (!result) return;
		onClose();
		navigate(result.to);
	};
	let lastGroup = "";
	return createPortal(
		<div className="fixed inset-0 z-50 flex items-start justify-center md:p-6 md:pt-[12vh]">
			<div className="absolute inset-0 animate-fade-in bg-ink-950/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
			<div ref={panel} role="dialog" aria-modal="true" aria-label="Search" className="relative flex h-full w-full animate-pop-in flex-col bg-white shadow-overlay md:h-auto md:max-h-[70vh] md:max-w-2xl md:rounded-xl">
				<div className="flex items-center gap-3 border-b border-ink-100 px-4">
					<Search className="size-5 text-ink-500" aria-hidden />
					<input
						data-autofocus
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "ArrowDown") {
								event.preventDefault();
								setActive((i) => Math.min(results.length - 1, i + 1));
							} else if (event.key === "ArrowUp") {
								event.preventDefault();
								setActive((i) => Math.max(0, i - 1));
							} else if (event.key === "Enter") go(results[active]);
						}}
						placeholder="Search orders, invoices, customers, SKUs"
						aria-label="Search orders, invoices, customers and products"
						role="combobox"
						aria-expanded={results.length > 0}
						aria-controls="palette-results"
						aria-activedescendant={results[active] ? `palette-${results[active].key}` : undefined}
						className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink-900 placeholder:text-ink-500 focus:outline-none"
					/>
					<button type="button" onClick={onClose} className="h-11 rounded-md px-3 text-sm font-medium text-ink-600 hover:bg-ink-100 md:h-8">
						Close
					</button>
				</div>
				<div id="palette-results" role="listbox" aria-label="Results" className="scroll-thin min-h-0 flex-1 overflow-y-auto p-2">
					{query.trim().length < 2 ? (
						<div className="px-3 py-6 text-ink-600">
							<p className="font-medium text-ink-800">Jump to anything</p>
							<p className="mt-1 text-sm">Type a document number such as SO-2612-0005, a customer, a city or a SKU. Press Ctrl K anywhere to open this.</p>
						</div>
					) : results.length === 0 ? (
						<p className="px-3 py-6 text-ink-600">Nothing matches "{query}". Try a document number, customer code or SKU.</p>
					) : (
						results.map((result, index) => {
							const header = result.group !== lastGroup ? result.group : null;
							lastGroup = result.group;
							return (
								<div key={`${result.group}-${result.key}`}>
									{header && <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-ink-600">{header}</p>}
									<div
										id={`palette-${result.key}`}
										role="option"
										aria-selected={index === active}
										tabIndex={-1}
										onMouseEnter={() => setActive(index)}
										onClick={() => go(result)}
										className={clsx("flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 py-2", index === active ? "bg-primary-50 text-primary-900" : "text-ink-800")}
									>
										<span className="grid size-8 place-items-center rounded-md bg-ink-100 text-ink-700">{result.icon}</span>
										<span className="min-w-0 flex-1">
											<span className="block truncate font-medium">{result.title}</span>
											<span className="block truncate text-sm text-ink-600">{result.meta}</span>
										</span>
										{index === active && <CornerDownLeft className="size-4 text-primary-700" aria-hidden />}
									</div>
								</div>
							);
						})
					)}
				</div>
			</div>
		</div>,
		document.body,
	);
}
