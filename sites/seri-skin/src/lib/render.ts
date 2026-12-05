/** HTML snippets shared by the bag drawer, the cart and checkout. Browser only. */
import { FREE_SHIPPING_THRESHOLD as FREE_SHIPPING } from "../data/site";
import { escapeHtml, MAX_QTY, type ResolvedLine, rupiah } from "./bag";
import { iconSvg } from "./icons";

/** Orders from the threshold, and any order with a routine bundle, ship free. */
export const shipsFree = (lines: ResolvedLine[], subtotal: number): boolean =>
	subtotal >= FREE_SHIPPING || lines.some((line) => line.kind === "bundle");

export function shippingProgressHtml(lines: ResolvedLine[], subtotal: number): string {
	const free = shipsFree(lines, subtotal);
	const remaining = free ? 0 : FREE_SHIPPING - subtotal;
	const percent = free ? 100 : Math.min(100, Math.round((subtotal / FREE_SHIPPING) * 100));
	const doneText = subtotal >= FREE_SHIPPING ? "You have free shipping" : "Your routine bundle ships free";
	const message = free
		? `${iconSvg("check-circle", 18)}<span>${doneText}</span>`
		: `${iconSvg("truck", 18)}<span>Add <strong>${rupiah(remaining)}</strong> more for free shipping</span>`;
	return `<div class="ship-progress${free ? " is-done" : ""}">
		<p class="ship-progress__label">${message}</p>
		<div class="ship-progress__track" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>
	</div>`;
}

export function lineHtml(line: ResolvedLine, options: { editable?: boolean } = {}): string {
	const { editable = true } = options;
	const name = escapeHtml(line.name);
	const compare = line.compareAt ? `<s>${rupiah(line.compareAt)}</s>` : "";
	const controls = editable
		? `<div class="line__controls">
			<div class="stepper" role="group" aria-label="Quantity of ${name}">
				<button type="button" class="stepper__btn" data-qty="${line.qty - 1}" data-key="${line.key}" aria-label="Decrease quantity">${iconSvg(line.qty === 1 ? "trash" : "minus", 16)}</button>
				<span class="stepper__value" aria-live="polite">${line.qty}</span>
				<button type="button" class="stepper__btn" data-qty="${line.qty + 1}" data-key="${line.key}" aria-label="Increase quantity" ${line.qty >= MAX_QTY ? "disabled" : ""}>${iconSvg("plus", 16)}</button>
			</div>
			<button type="button" class="line__remove" data-remove="${line.key}">Remove</button>
		</div>`
		: `<p class="line__qty">Qty ${line.qty}</p>`;
	return `<li class="line">
		<a class="line__img" href="${line.url}" tabindex="-1" aria-hidden="true"><img src="${line.image}" alt="" width="96" height="120" loading="lazy" /></a>
		<div class="line__body">
			<div class="line__head">
				<a class="line__name" href="${line.url}">${name}</a>
				<p class="line__price price">${rupiah(line.total)}${compare}</p>
			</div>
			<p class="line__detail">${escapeHtml(line.detail)}</p>
			${controls}
		</div>
	</li>`;
}
