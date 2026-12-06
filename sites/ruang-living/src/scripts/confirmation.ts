/** The confirmation page reads the last demo order saved by checkout on this device. */
import { escapeHtml, readOrder, rupiah } from "../lib/cart";

const root = document.querySelector<HTMLElement>("[data-confirm]");

/** Sample payment instructions per method; clearly labelled, no real account numbers. */
function instructions(payment: string, total: number, number: string): string {
	const amount = `<code>${rupiah(total)}</code>`;
	if (payment.startsWith("Bank")) return `Transfer ${amount} to sample virtual account <code>8808 ${number.slice(-4)} 0000 0000</code> within 24 hours. In this demo no account exists.`;
	if (payment === "E-wallet") return `Approve ${amount} in your e-wallet app within 15 minutes. In this demo no request is sent.`;
	if (payment.startsWith("Credit")) return `Your card would be charged ${amount}, or split into 0% instalments. In this demo no card is charged.`;
	return `Scan the QRIS code shown at checkout to pay ${amount} within 15 minutes. In this demo no code is issued.`;
}

function render(): void {
	if (!root) return;
	const order = readOrder();
	const show = (selector: string, visible: boolean) => {
		for (const el of root.querySelectorAll<HTMLElement>(selector)) el.hidden = !visible;
	};
	const set = (selector: string, text: string) => {
		for (const el of root.querySelectorAll<HTMLElement>(selector)) el.textContent = text;
	};
	const title = root.querySelector<HTMLElement>("[data-confirm-title]");

	if (!order) {
		show("[data-order], [data-order-body]", false);
		show("[data-no-order]", true);
		if (title) title.textContent = "No recent order on this device";
		return;
	}

	show("[data-order], [data-order-body]", true);
	show("[data-no-order]", false);
	const firstName = order.name.split(" ")[0] ?? order.name;
	if (title) title.innerHTML = `Terima kasih, ${escapeHtml(firstName)}.`;
	set("[data-order-number]", order.number);
	set("[data-order-email]", order.email);
	set("[data-order-payment]", order.payment);
	set("[data-order-delivery]", order.deliveryLabel);
	set("[data-order-date]", new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${order.deliveryDate}T12:00:00`)));
	set("[data-order-date-big]", new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${order.deliveryDate}T12:00:00`)));
	set("[data-order-delivery-short]", `${order.deliveryLabel} to ${order.city}`);
	set("[data-order-address]", `${order.address}, ${order.city} ${order.postalCode}`);
	set("[data-order-phone]", order.phone);
	set("[data-order-subtotal]", rupiah(order.subtotal));
	set("[data-order-delivery-fee]", order.delivery ? rupiah(order.delivery) : "Free");
	set("[data-order-assembly]", rupiah(order.assembly));
	set("[data-order-total]", rupiah(order.total));
	show("[data-order-assembly-row], [data-assembly-step]", order.assembly > 0);
	const instructionsEl = root.querySelector<HTMLElement>("[data-payment-instructions]");
	if (instructionsEl) instructionsEl.innerHTML = instructions(order.payment, order.total, order.number);
	const list = root.querySelector<HTMLElement>("[data-order-lines]");
	if (list) {
		list.innerHTML = order.lines
			.map(
				(line) => `<li><img src="${escapeHtml(line.image)}" alt="" width="56" height="56" class="${line.photo ? "is-photo" : ""}">
				<span><a href="${escapeHtml(line.url)}">${escapeHtml(line.name)}</a><small>${line.qty} x ${rupiah(line.price)}${line.variant ? `, ${escapeHtml(line.variant)}` : ""}</small></span>
				<span>${rupiah(line.price * line.qty)}</span></li>`,
			)
			.join("");
	}
}

render();
document.addEventListener("order:refresh", render);
