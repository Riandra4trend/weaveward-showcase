import clsx from "clsx";
import { ArrowUpRight, EllipsisVertical, Plus } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { useCreate } from "../../components/create/CreateProvider";
import type { Deal } from "../../db/types";
import { IconButton } from "../../ui/Button";
import { StageDot } from "../../ui/display";
import { usePipeline } from "./pipeline-context";

interface FloatingItem {
	label: string;
	icon?: ReactNode;
	onSelect: () => void;
	checked?: boolean;
	disabled?: boolean;
	hint?: string;
}

interface FloatingSection {
	label?: string;
	items: FloatingItem[];
}

interface Position {
	left: number;
	top?: number;
	bottom?: number;
	maxHeight: number;
}

const PANEL_WIDTH = 232;
const GAP = 6;
const EDGE = 8;

/**
 * Dropdown menu rendered in a fixed-position portal, so it is never clipped by the
 * scrolling Kanban columns. Same keyboard model as ui/Menu: arrows, Home, End, Escape, Tab.
 */
function FloatingMenu({ label, sections, className }: { label: string; sections: FloatingSection[]; className?: string }) {
	const [open, setOpen] = useState(false);
	const [position, setPosition] = useState<Position | null>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const id = useId();

	const place = useCallback(() => {
		const trigger = triggerRef.current;
		if (!trigger) return;
		const rect = trigger.getBoundingClientRect();
		const height = panelRef.current?.scrollHeight ?? 360;
		const below = window.innerHeight - rect.bottom - GAP - EDGE;
		const above = rect.top - GAP - EDGE;
		const left = Math.min(Math.max(EDGE, rect.right - PANEL_WIDTH), window.innerWidth - PANEL_WIDTH - EDGE);
		if (below >= height || below >= above) setPosition({ left, top: rect.bottom + GAP, maxHeight: below });
		else setPosition({ left, bottom: window.innerHeight - rect.top + GAP, maxHeight: above });
	}, []);

	const items = () => Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not([disabled])') ?? []);
	const focusItem = (index: number) => {
		const list = items();
		if (list.length) list[(index + list.length) % list.length]?.focus();
	};
	const close = useCallback((returnFocus: boolean) => {
		setOpen(false);
		setPosition(null);
		if (returnFocus) triggerRef.current?.focus();
	}, []);

	useLayoutEffect(() => {
		if (open) place();
	}, [open, place]);

	useEffect(() => {
		if (!open) return;
		const frame = requestAnimationFrame(() => focusItem(0));
		const onPointer = (event: PointerEvent) => {
			const target = event.target as Node;
			if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
			close(false);
		};
		const onScroll = (event: Event) => {
			if (panelRef.current?.contains(event.target as Node)) return;
			close(false);
		};
		const onResize = () => close(false);
		document.addEventListener("pointerdown", onPointer);
		window.addEventListener("scroll", onScroll, true);
		window.addEventListener("resize", onResize);
		return () => {
			cancelAnimationFrame(frame);
			document.removeEventListener("pointerdown", onPointer);
			window.removeEventListener("scroll", onScroll, true);
			window.removeEventListener("resize", onResize);
		};
	}, [open, close]);

	const onPanelKey = (event: KeyboardEvent<HTMLDivElement>) => {
		const list = items();
		const index = list.indexOf(document.activeElement as HTMLButtonElement);
		if (event.key === "ArrowDown") {
			event.preventDefault();
			focusItem(index + 1);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			focusItem(index - 1);
		} else if (event.key === "Home") {
			event.preventDefault();
			focusItem(0);
		} else if (event.key === "End") {
			event.preventDefault();
			focusItem(list.length - 1);
		} else if (event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			close(true);
		} else if (event.key === "Tab") {
			event.preventDefault();
			close(true);
		}
	};

	return (
		<>
			<IconButton
				ref={triggerRef}
				id={`${id}-trigger`}
				label={label}
				size="sm"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? `${id}-menu` : undefined}
				onClick={() => (open ? close(false) : setOpen(true))}
				onKeyDown={(event) => {
					if (event.key === "ArrowDown" || event.key === "ArrowUp") {
						event.preventDefault();
						setOpen(true);
					}
				}}
				className={clsx(open && "bg-hover text-fg", className)}
			>
				<EllipsisVertical aria-hidden />
			</IconButton>
			{open
				? createPortal(
						<div
							ref={panelRef}
							id={`${id}-menu`}
							role="menu"
							aria-labelledby={`${id}-trigger`}
							onKeyDown={onPanelKey}
							onPointerDown={(event) => event.stopPropagation()}
							onTouchStart={(event) => event.stopPropagation()}
							style={position ? { left: position.left, top: position.top, bottom: position.bottom, maxHeight: position.maxHeight, width: PANEL_WIDTH } : { left: 0, top: 0, width: PANEL_WIDTH, visibility: "hidden" }}
							className="fixed z-50 animate-pop-in overflow-y-auto rounded-lg border border-line bg-surface p-1 text-left shadow-pop scrollbar-thin"
						>
							{sections.map((section, s) => (
								<div key={s} role="group" aria-label={section.label} className={clsx(s > 0 && "mt-1 border-t border-line pt-1")}>
									{section.label ? <p className="px-2.5 pb-1 pt-1.5 text-2xs font-semibold uppercase tracking-wider text-subtle">{section.label}</p> : null}
									{section.items.map((item) => (
										<button
											key={item.label}
											type="button"
											role={item.checked === undefined ? "menuitem" : "menuitemradio"}
											aria-checked={item.checked}
											disabled={item.disabled}
											onClick={() => {
												close(true);
												item.onSelect();
											}}
											className="flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-fg outline-none transition-colors hover:bg-hover focus-visible:bg-hover disabled:cursor-default disabled:hover:bg-transparent pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0"
										>
											{item.icon ? <span className="grid size-4 shrink-0 place-items-center text-subtle">{item.icon}</span> : null}
											<span className={clsx("min-w-0 flex-1 truncate", item.checked && "font-medium")}>{item.label}</span>
											{item.hint ? <span className="text-xs tabular-nums text-subtle">{item.hint}</span> : null}
										</button>
									))}
								</div>
							))}
						</div>,
						document.body,
					)
				: null}
		</>
	);
}

/** Card and row actions: open, log activity and the non-drag way to change stage. */
export function DealActionsMenu({ deal, className }: { deal: Deal; className?: string }) {
	const { stages, requestMove } = usePipeline();
	const navigate = useNavigate();
	const create = useCreate();
	return (
		<FloatingMenu
			label={`Actions for ${deal.name}`}
			className={className}
			sections={[
				{
					items: [
						{ label: "Open deal", icon: <ArrowUpRight aria-hidden />, onSelect: () => navigate(`/deals/${deal.id}`) },
						{ label: "Log activity", icon: <Plus aria-hidden />, onSelect: () => create("activity", { dealId: deal.id, companyId: deal.companyId }) },
					],
				},
				{
					label: "Move to stage",
					items: stages.map((stage) => {
						const current = stage.id === deal.stageId;
						return {
							label: stage.name,
							icon: <StageDot stage={stage} className="size-2.5" />,
							checked: current,
							disabled: current,
							hint: current ? "Current" : `${stage.probability}%`,
							onSelect: () => requestMove(deal, stage.id),
						};
					}),
				},
			]}
		/>
	);
}
