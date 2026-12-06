import { ArrowLeft, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { LogoMark } from "../layout/Logo";
import { useStore } from "../state/store";
import { Button } from "../ui/Button";

/**
 * A4 document view: a toolbar on screen, a clean sheet on paper (print CSS hides everything else).
 * On phones the sheet keeps its proportions and scrolls sideways inside its own frame, so the page never overflows.
 */
export function PrintSheet({ title, docType, backTo, children, watermark }: { title: string; docType: string; backTo: string; children: ReactNode; watermark?: string }) {
	const navigate = useNavigate();
	const { settings } = useStore();
	return (
		<div className="print-root min-h-dvh bg-ink-200/70 pb-10">
			<div className="no-print sticky top-0 z-10 border-b border-ink-200 bg-white/95 backdrop-blur">
				<div className="mx-auto flex h-16 max-w-[860px] items-center gap-2 px-3 md:px-4">
					<Button variant="ghost" icon={<ArrowLeft className="size-4" aria-hidden />} onClick={() => navigate(backTo)}>
						Back
					</Button>
					<p className="min-w-0 flex-1 truncate text-center font-medium text-ink-800">
						{docType} <span className="num text-ink-600">{title}</span>
					</p>
					<Button variant="primary" icon={<Printer className="size-4" aria-hidden />} onClick={() => window.print()}>
						Print
					</Button>
				</div>
			</div>
			<main id="main" className="px-3 pt-4 md:px-6 md:pt-8">
				<article className="print-sheet relative mx-auto max-w-[800px] bg-white p-5 text-[13px] leading-relaxed text-ink-900 shadow-pop md:p-12 md:text-sm" aria-label={`${docType} ${title}`}>
					{watermark && (
						<span className="pointer-events-none absolute right-6 top-28 rotate-[-12deg] rounded-md border-2 border-hold-500/60 px-3 py-1 text-lg font-bold uppercase tracking-widest text-hold-700/70 md:right-12" aria-hidden>
							{watermark}
						</span>
					)}
					<header className="flex flex-col gap-4 border-b-2 border-primary-800 pb-5 sm:flex-row sm:items-start sm:justify-between">
						<div className="flex items-start gap-3">
							<LogoMark className="size-11" />
							<div>
								<p className="text-base font-semibold">{settings.company.name}</p>
								<p className="max-w-xs text-xs text-ink-600">{settings.company.address}</p>
								<p className="text-xs text-ink-600">
									{settings.company.phone} · {settings.company.email}
								</p>
								<p className="text-xs text-ink-600">NPWP {settings.company.npwp}</p>
							</div>
						</div>
						<div className="sm:text-right">
							<h1 className="text-xl font-semibold uppercase tracking-wide text-primary-800">{docType}</h1>
							<p className="num text-base font-semibold">{title}</p>
						</div>
					</header>
					{children}
					<footer className="mt-10 border-t border-ink-200 pt-3 text-[11px] text-ink-600">
						Demo document from Niaga Sales ERP, a Weaveward concept app. The company, customers, numbers and amounts are fictional; nothing was ordered, shipped or paid.
					</footer>
				</article>
			</main>
		</div>
	);
}

export function SheetParty({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="min-w-0">
			<p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">{label}</p>
			<div className="mt-1">{children}</div>
		</div>
	);
}

export const sheetTh = "border-b border-ink-300 py-2 pr-2 text-left text-[11px] font-semibold uppercase tracking-wide text-ink-600 last:pr-0";
export const sheetTd = "border-b border-ink-100 py-2 pr-2 align-top last:pr-0";
