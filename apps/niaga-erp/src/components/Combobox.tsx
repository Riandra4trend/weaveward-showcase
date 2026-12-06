import clsx from "clsx";
import { Search } from "lucide-react";
import { type ReactNode, useId, useMemo, useRef, useState } from "react";
import { controlClass } from "../ui/Field";

interface ComboboxProps<T> {
	label: string;
	hideLabel?: boolean;
	items: readonly T[];
	getKey: (item: T) => string;
	getText: (item: T) => string;
	render: (item: T) => ReactNode;
	onSelect: (item: T) => void;
	placeholder: string;
	/** Keep the typed text after choosing (for pickers that add rows) or show the chosen item's text. */
	clearOnSelect?: boolean;
	initialText?: string;
	error?: string;
	limit?: number;
}

/** Type-ahead picker with listbox semantics, arrow keys and Enter. */
export function Combobox<T>({ label, hideLabel, items, getKey, getText, render, onSelect, placeholder, clearOnSelect, initialText = "", error, limit = 8 }: ComboboxProps<T>) {
	const id = useId();
	const [text, setText] = useState(initialText);
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const input = useRef<HTMLInputElement>(null);
	const results = useMemo(() => {
		const q = text.trim().toLowerCase();
		const list = q ? items.filter((item) => getText(item).toLowerCase().includes(q)) : items;
		return list.slice(0, limit);
	}, [items, text, getText, limit]);
	const choose = (item: T | undefined) => {
		if (!item) return;
		onSelect(item);
		setText(clearOnSelect ? "" : getText(item).split(" · ")[0] ?? "");
		setOpen(false);
		if (clearOnSelect) input.current?.focus();
	};
	return (
		<div className="relative">
			<label htmlFor={id} className={clsx(hideLabel ? "sr-only" : "mb-1.5 block text-sm font-medium text-ink-800")}>
				{label}
			</label>
			<div className="relative">
				<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" aria-hidden />
				<input
					ref={input}
					id={id}
					role="combobox"
					aria-expanded={open && results.length > 0}
					aria-controls={`${id}-list`}
					aria-autocomplete="list"
					aria-invalid={error ? true : undefined}
					aria-activedescendant={open && results[active] ? `${id}-${getKey(results[active])}` : undefined}
					value={text}
					placeholder={placeholder}
					onFocus={() => setOpen(true)}
					onBlur={() => window.setTimeout(() => setOpen(false), 120)}
					onChange={(event) => {
						setText(event.target.value);
						setOpen(true);
						setActive(0);
					}}
					onKeyDown={(event) => {
						if (event.key === "ArrowDown") {
							event.preventDefault();
							setOpen(true);
							setActive((i) => Math.min(results.length - 1, i + 1));
						} else if (event.key === "ArrowUp") {
							event.preventDefault();
							setActive((i) => Math.max(0, i - 1));
						} else if (event.key === "Enter" && open) {
							event.preventDefault();
							choose(results[active]);
						} else if (event.key === "Escape") setOpen(false);
					}}
					className={clsx(controlClass, "h-11 pl-9 md:h-9")}
					autoComplete="off"
				/>
			</div>
			{error && <p className="mt-1.5 text-sm text-bad-700">{error}</p>}
			{open && results.length > 0 && (
				<ul id={`${id}-list`} role="listbox" aria-label={label} className="scroll-thin absolute inset-x-0 top-full z-30 mt-1 max-h-80 animate-pop-in overflow-y-auto rounded-lg bg-white p-1 shadow-pop ring-1 ring-ink-200">
					{results.map((item, index) => (
						<li
							key={getKey(item)}
							id={`${id}-${getKey(item)}`}
							role="option"
							aria-selected={index === active}
							onMouseDown={(event) => event.preventDefault()}
							onMouseEnter={() => setActive(index)}
							onClick={() => choose(item)}
							className={clsx("cursor-pointer rounded-md px-3 py-2", index === active ? "bg-primary-50" : "")}
						>
							{render(item)}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
