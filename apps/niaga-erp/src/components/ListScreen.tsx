import clsx from "clsx";
import { ArrowLeft, Search, SearchX } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Card, Empty, PageHeader, td, th } from "../ui/kit";

export interface Column<T> {
	key: string;
	header: string;
	cell: (item: T) => ReactNode;
	align?: "right" | "left";
	/** Hide below this width: "lg" keeps the column for iPad landscape and laptop only. */
	hideBelow?: "lg" | "xl";
	className?: string;
}

export interface StatusFilter<T> {
	key: string;
	label: string;
	test: (item: T) => boolean;
}

interface ListScreenProps<T> {
	title: string;
	description?: ReactNode;
	actions?: ReactNode;
	items: readonly T[];
	getId: (item: T) => string;
	hrefFor: (item: T) => string;
	filters: StatusFilter<T>[];
	searchText: (item: T) => string;
	searchLabel: string;
	columns: Column<T>[];
	card: (item: T) => ReactNode;
	selectedId?: string;
	detail?: ReactNode;
	emptyIcon: ReactNode;
	summary?: ReactNode;
	basePath: string;
}

const PAGE = 50;

/**
 * Index and split view for one document type. Laptop: a full table, or a narrow list beside the open document.
 * iPad: the table, and the document on its own screen. Phone: cards, and the document as a single column.
 */
export function ListScreen<T>(props: ListScreenProps<T>) {
	const { items, filters, searchText, selectedId, detail, getId, hrefFor, card, columns } = props;
	const [params, setParams] = useSearchParams();
	const status = params.get("status") ?? filters[0]?.key ?? "all";
	const [query, setQuery] = useState(params.get("q") ?? "");
	const [limit, setLimit] = useState(PAGE);
	const selectedRef = useRef<HTMLAnchorElement>(null);

	const counts = useMemo(() => new Map(filters.map((f) => [f.key, items.filter(f.test).length])), [filters, items]);
	const filtered = useMemo(() => {
		const active = filters.find((f) => f.key === status) ?? filters[0];
		const q = query.trim().toLowerCase();
		return items.filter((item) => (!active || active.test(item)) && (!q || searchText(item).toLowerCase().includes(q)));
	}, [filters, items, query, searchText, status]);
	const shown = filtered.slice(0, limit);
	const queryString = params.toString() ? `?${params.toString()}` : "";

	useEffect(() => setLimit(PAGE), [status, query]);
	useEffect(() => {
		selectedRef.current?.scrollIntoView({ block: "nearest" });
	}, [selectedId]);

	const setStatus = (key: string) => {
		const next = new URLSearchParams(params);
		if (key === filters[0]?.key) next.delete("status");
		else next.set("status", key);
		setParams(next, { replace: true });
	};

	const filterBar = (compact: boolean) => (
		<div className={clsx("flex flex-col gap-3", !compact && "lg:flex-row lg:items-center lg:justify-between")}>
			<div className="scroll-thin -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filter by status">
				<div className="flex min-w-max gap-1.5">
					{filters.map((filter) => (
						<button
							key={filter.key}
							type="button"
							aria-pressed={status === filter.key}
							onClick={() => setStatus(filter.key)}
							className={clsx(
								"inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium ring-1 ring-inset transition-colors duration-150 md:h-8",
								status === filter.key ? "bg-primary-800 text-white ring-primary-800" : "bg-white text-ink-700 ring-ink-200 hover:bg-ink-50 hover:text-ink-900",
							)}
						>
							{filter.label}
							<span className={clsx("num text-xs", status === filter.key ? "text-primary-100" : "text-ink-500")}>{counts.get(filter.key) ?? 0}</span>
						</button>
					))}
				</div>
			</div>
			<label className={clsx("relative block", !compact && "lg:w-72")}>
				<span className="sr-only">{props.searchLabel}</span>
				<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" aria-hidden />
				<input
					type="search"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder={props.searchLabel}
					className="h-11 w-full rounded-lg bg-white pl-9 pr-3 text-base ring-1 ring-inset ring-ink-200 placeholder:text-ink-500 hover:ring-ink-300 focus:outline-none focus:ring-2 focus:ring-primary-600 md:h-9 md:text-sm"
				/>
			</label>
		</div>
	);

	const emptyState = (
		<Empty
			icon={query ? <SearchX className="size-5" aria-hidden /> : props.emptyIcon}
			title={query ? "No matches" : "Nothing here"}
			body={query ? `Nothing in this view matches "${query}".` : "No documents have this status right now."}
			action={
				query || status !== filters[0]?.key ? (
					<button type="button" className="font-medium text-primary-700 hover:underline" onClick={() => { setQuery(""); setStatus(filters[0]?.key ?? "all"); }}>
						Clear filters
					</button>
				) : undefined
			}
		/>
	);

	const more = filtered.length > shown.length && (
		<div className="flex justify-center p-3">
			<button type="button" onClick={() => setLimit((n) => n + PAGE)} className="h-11 rounded-lg px-4 font-medium text-primary-700 hover:bg-primary-50 md:h-9">
				Show {Math.min(PAGE, filtered.length - shown.length)} more of {filtered.length - shown.length}
			</button>
		</div>
	);

	const cards = (
		<ul className="divide-y divide-ink-100">
			{shown.map((item) => {
				const id = getId(item);
				const active = id === selectedId;
				return (
					<li key={id}>
						<Link
							ref={active ? selectedRef : undefined}
							to={`${hrefFor(item)}${queryString}`}
							aria-current={active ? "page" : undefined}
							className={clsx("block px-4 py-3 transition-colors duration-150", active ? "bg-primary-50 shadow-[inset_3px_0_0_var(--color-primary-700)]" : "hover:bg-ink-50 active:bg-ink-100")}
						>
							{card(item)}
						</Link>
					</li>
				);
			})}
		</ul>
	);

	const table = (
		<div className="overflow-x-auto">
			<table className="num w-full border-separate border-spacing-0 text-left">
				<thead>
					<tr>
						{columns.map((column) => (
							<th key={column.key} scope="col" className={clsx(th, column.align === "right" && "text-right", column.hideBelow === "lg" && "hidden lg:table-cell", column.hideBelow === "xl" && "hidden xl:table-cell")}>
								{column.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{shown.map((item) => (
						<tr key={getId(item)} className="group relative cursor-pointer transition-colors duration-150 hover:bg-primary-50/50">
							{columns.map((column, index) => (
								<td key={column.key} className={clsx(td, column.align === "right" && "text-right", column.hideBelow === "lg" && "hidden lg:table-cell", column.hideBelow === "xl" && "hidden xl:table-cell", column.className)}>
									{index === 0 ? (
										<Link to={`${hrefFor(item)}${queryString}`} className="font-medium text-primary-800 after:absolute after:inset-0 hover:underline">
											{column.cell(item)}
										</Link>
									) : (
										column.cell(item)
									)}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);

	if (selectedId) {
		return (
			<div className="xl:grid xl:grid-cols-[340px_minmax(0,1fr)] xl:gap-6">
				<aside className="hidden xl:block" aria-label={`${props.title} list`}>
					<Card as="div" className="sticky top-[88px] flex max-h-[calc(100dvh-112px)] flex-col overflow-hidden">
						<div className="border-b border-ink-100 p-4">
							<div className="mb-3 flex items-center justify-between">
								<Link to={`${props.basePath}${queryString}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-ink-900">
									<ArrowLeft className="size-4" aria-hidden />
									All {props.title.toLowerCase()}
								</Link>
								<span className="num text-sm text-ink-600">{filtered.length}</span>
							</div>
							{filterBar(true)}
						</div>
						<div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
							{shown.length ? cards : emptyState}
							{more}
						</div>
					</Card>
				</aside>
				<div className="min-w-0">{detail}</div>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<PageHeader title={props.title} description={props.description} actions={props.actions} />
			{props.summary}
			{filterBar(false)}
			<Card as="div" className="overflow-hidden">
				<div className="md:hidden">{shown.length ? cards : emptyState}</div>
				<div className="hidden md:block">{shown.length ? table : emptyState}</div>
				{more}
			</Card>
		</div>
	);
}
