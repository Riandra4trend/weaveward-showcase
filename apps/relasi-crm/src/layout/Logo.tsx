import clsx from "clsx";
import { useId } from "react";

/** Relasi mark: two accounts joined by a relationship line, on an indigo tile. */
export function LogoMark({ className }: { className?: string }) {
	/* Unique per instance: a gradient id inside a hidden sidebar copy would not paint elsewhere. */
	const gradient = useId();
	return (
		<svg viewBox="0 0 32 32" className={clsx("shrink-0", className)} aria-hidden="true">
			<defs>
				<linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#6366f1" />
					<stop offset="1" stopColor="#4338ca" />
				</linearGradient>
			</defs>
			<rect width="32" height="32" rx="8" fill={`url(#${gradient})`} />
			<path d="M10.5 21.5 C 13 14, 19 18, 21.5 10.5" fill="none" stroke="#c7d2fe" strokeWidth="2.25" strokeLinecap="round" />
			<circle cx="10.5" cy="21.5" r="3.5" fill="#fff" />
			<circle cx="21.5" cy="10.5" r="3.5" fill="#fff" />
			<circle cx="21.5" cy="10.5" r="1.4" fill="#4f46e5" />
		</svg>
	);
}

export function Wordmark({ className }: { className?: string }) {
	return <span className={clsx("text-[15px] font-semibold tracking-tight text-fg", className)}>Relasi</span>;
}
