import clsx from "clsx";

export function LogoMark({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 32 32" className={clsx("shrink-0", className)} aria-hidden>
			<rect width="32" height="32" rx="8" fill="#2B4BB8" />
			<path d="M9.5 23V9.5L22.5 22.5V9" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx="22.5" cy="9" r="2.8" fill="#5EEAD4" />
		</svg>
	);
}

export function Logo({ compact = false, inverted = true }: { compact?: boolean; inverted?: boolean }) {
	return (
		<span className="flex items-center gap-2.5">
			<LogoMark className="size-8" />
			{!compact && (
				<span className="leading-tight">
					<span className={clsx("block text-[15px] font-semibold tracking-tight", inverted ? "text-white" : "text-ink-900")}>Niaga</span>
					<span className={clsx("block text-xs", inverted ? "text-primary-200" : "text-ink-600")}>Sales ERP</span>
				</span>
			)}
		</span>
	);
}
