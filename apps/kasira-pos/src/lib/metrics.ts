import type { Order } from "../db/schema";

/** Net sales of an order after discounts and refunds, before service and PPN. */
export function orderNet(order: Order): number {
	const refunded = order.refunds.reduce((sum, refund) => sum + refund.lines.reduce((acc, line) => acc + line.net, 0), 0);
	return order.lines.reduce((sum, line) => sum + line.net, 0) - refunded;
}

/** Cost of goods sold for an order, net of refunded lines. */
export function orderCost(order: Order): number {
	const refunded = order.refunds.reduce((sum, refund) => sum + refund.lines.reduce((acc, line) => acc + line.cost, 0), 0);
	return order.lines.reduce((sum, line) => sum + line.cost, 0) - refunded;
}

export function refundedAmount(order: Order): number {
	return order.refunds.reduce((sum, refund) => sum + refund.amount, 0);
}

export interface Totals {
	net: number;
	cost: number;
	orders: number;
	items: number;
	tax: number;
	service: number;
	discounts: number;
	refunds: number;
}

export function totals(orders: Order[]): Totals {
	const result: Totals = { net: 0, cost: 0, orders: 0, items: 0, tax: 0, service: 0, discounts: 0, refunds: 0 };
	for (const order of orders) {
		result.net += orderNet(order);
		result.cost += orderCost(order);
		result.refunds += refundedAmount(order);
		result.discounts += order.discountTotal;
		if (order.status !== "refunded") {
			result.orders += 1;
			result.items += order.lines.reduce((sum, line) => sum + line.qty - line.refundedQty, 0);
		}
		result.tax += order.tax - order.refunds.reduce((sum, refund) => sum + refund.lines.reduce((acc, line) => acc + line.tax, 0), 0);
		result.service += order.service - order.refunds.reduce((sum, refund) => sum + refund.lines.reduce((acc, line) => acc + line.service, 0), 0);
	}
	return result;
}

export function change(current: number, previous: number): number {
	return previous ? (current - previous) / previous : 0;
}
