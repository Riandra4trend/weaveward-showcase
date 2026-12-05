/** Renders a cancellation timeline as HTML; shared by the static pages and the browser scripts. */
import { addDays, formatDay, type CancellationStage } from "./pricing";

const KIND_LABEL: Record<CancellationStage["kind"], string> = { free: "Free", partial: "Partial", none: "No refund" };

function escape(text: string): string {
	return text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!);
}

/**
 * `compact` draws the three-segment bar used in rate rows; the full version
 * adds who pays what at each stage.
 */
export function timelineHtml(stages: CancellationStage[], tz: string, compact = true): string {
	const items = stages
		.map((stage, index) => {
			const previous = stages[index - 1]?.until;
			const when = stage.until ? `until ${formatDay(stage.until)}, 23:59 ${tz}` : previous ? `from ${formatDay(addDays(previous, 1))}` : "from booking";
			return `<li class="tl-step tl-${stage.kind}"><span class="tl-bar" aria-hidden="true"></span><span class="tl-text"><strong>${compact ? KIND_LABEL[stage.kind] : escape(stage.title)}</strong> <span>${escape(when)}</span>${compact ? "" : `<span class="tl-detail">${escape(stage.detail)}</span>`}</span></li>`;
		})
		.join("");
	return `<ol class="tl${compact ? " tl-compact" : ""}" aria-label="Cancellation timeline">${items}</ol>`;
}
