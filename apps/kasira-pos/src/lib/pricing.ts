import type {
	AppliedPromo,
	Cart,
	CartLine,
	Config,
	Discount,
	Ingredient,
	ItemType,
	ModifierGroup,
	OrderLine,
	OutletId,
	Product,
	Promotion,
} from "../db/schema";

export interface PricingContext {
	products: Map<string, Product>;
	ingredients: Map<string, Ingredient>;
	modifierGroups: Map<string, ModifierGroup>;
	config: Config;
	promotions: Promotion[];
	outletId: OutletId;
	at: number;
}

export interface PricedCart {
	lines: OrderLine[];
	promos: AppliedPromo[];
	gross: number;
	promoTotal: number;
	lineDiscountTotal: number;
	orderDiscount: number;
	redeemValue: number;
	discountTotal: number;
	net: number;
	service: number;
	tax: number;
	total: number;
	cost: number;
	pointsEarned: number;
	itemCount: number;
}

/** Splits an integer amount across weights so the parts always add back up to the total. */
export function allocate(total: number, weights: number[]): number[] {
	const sum = weights.reduce((acc, weight) => acc + weight, 0);
	if (total === 0 || sum <= 0) return weights.map(() => 0);
	const raw = weights.map((weight) => (total * weight) / sum);
	const parts = raw.map(Math.floor);
	let remainder = total - parts.reduce((acc, part) => acc + part, 0);
	const order = raw.map((value, index) => [value - Math.floor(value), index] as const).sort((a, b) => b[0] - a[0]);
	for (const [, index] of order) {
		if (remainder <= 0) break;
		parts[index] = (parts[index] ?? 0) + 1;
		remainder -= 1;
	}
	return parts;
}

export function discountAmount(base: number, discount: Discount | undefined): number {
	if (!discount || base <= 0) return 0;
	if (discount.kind === "pct") return Math.round((base * Math.min(100, Math.max(0, discount.value))) / 100);
	return Math.min(base, Math.max(0, Math.round(discount.value)));
}

/** Discount as a share of its base, for the manager-PIN threshold. */
export function discountPercent(base: number, discount: Discount | undefined): number {
	if (!discount || base <= 0) return 0;
	return discount.kind === "pct" ? discount.value : (discount.value / base) * 100;
}

export function isPromoLive(promo: Promotion, outletId: OutletId, at: number): boolean {
	if (!promo.active || !promo.outlets.includes(outletId)) return false;
	const date = new Date(at);
	if (!promo.days.includes(date.getDay())) return false;
	const minute = date.getHours() * 60 + date.getMinutes();
	return minute >= promo.startMinute && minute < promo.endMinute;
}

export function unitCost(product: Product, line: Pick<CartLine, "modifiers">, ctx: Pick<PricingContext, "ingredients" | "modifierGroups">): number {
	if (product.kind === "retail") return product.cost;
	let cost = product.cost;
	for (const [ingredientId, qty] of consumption(product, line.modifiers, ctx.modifierGroups)) {
		cost += qty * (ctx.ingredients.get(ingredientId)?.cost ?? 0);
	}
	return Math.round(cost);
}

/** Ingredient use for one unit of a menu item with its modifiers. */
export function consumption(product: Product, modifiers: CartLine["modifiers"], groups: Map<string, ModifierGroup>): Map<string, number> {
	const use = new Map<string, number>();
	for (const line of product.recipe) use.set(line.ingredientId, (use.get(line.ingredientId) ?? 0) + line.qty);
	for (const modifier of modifiers) {
		const option = groups.get(modifier.groupId)?.options.find((candidate) => candidate.id === modifier.optionId);
		for (const line of option?.recipe ?? []) {
			if (!product.recipe.some((base) => base.ingredientId === line.ingredientId) && line.qty < 0) continue;
			use.set(line.ingredientId, Math.max(0, (use.get(line.ingredientId) ?? 0) + line.qty));
		}
	}
	return use;
}

/** Stock items a sold line draws down: ingredients for menu items, the item itself for retail. */
export function stockDraw(
	product: Product,
	modifiers: CartLine["modifiers"],
	qty: number,
	groups: Map<string, ModifierGroup>,
): { itemId: string; itemType: ItemType; qty: number }[] {
	if (product.kind === "retail") return [{ itemId: product.id, itemType: "product", qty }];
	return [...consumption(product, modifiers, groups)]
		.filter(([, perUnit]) => perUnit > 0)
		.map(([itemId, perUnit]) => ({ itemId, itemType: "ingredient" as const, qty: Math.round(perUnit * qty * 100) / 100 }));
}

export function priceCart(cart: Cart, ctx: PricingContext): PricedCart {
	const { config } = ctx;
	const lines: OrderLine[] = [];
	for (const cartLine of cart.lines) {
		const product = ctx.products.get(cartLine.productId);
		if (!product) continue;
		const unitPrice = product.price + cartLine.modifiers.reduce((sum, modifier) => sum + modifier.price, 0);
		lines.push({
			id: cartLine.id,
			productId: product.id,
			name: product.name,
			categoryId: product.categoryId,
			qty: cartLine.qty,
			unitPrice,
			modifiers: cartLine.modifiers,
			note: cartLine.note,
			discount: cartLine.discount,
			gross: unitPrice * cartLine.qty,
			promoDiscount: 0,
			lineDiscount: 0,
			orderDiscount: 0,
			redeemDiscount: 0,
			net: 0,
			service: 0,
			tax: 0,
			paid: 0,
			cost: unitCost(product, cartLine, ctx) * cartLine.qty,
			refundedQty: 0,
		});
	}

	const promos: AppliedPromo[] = [];
	const live = ctx.promotions.filter((promo) => isPromoLive(promo, ctx.outletId, ctx.at));
	const promoted = new Set<string>();

	for (const promo of live.filter((candidate) => candidate.type === "happy-hour")) {
		let amount = 0;
		for (const line of lines) {
			if (line.categoryId !== promo.categoryId || line.discount) continue;
			const off = Math.round((line.gross * (promo.percent ?? 0)) / 100);
			line.promoDiscount += off;
			amount += off;
			promoted.add(line.id);
		}
		if (amount > 0) promos.push({ id: promo.id, name: promo.name, amount });
	}

	for (const promo of live.filter((candidate) => candidate.type === "bxgy")) {
		const group = (promo.buyQty ?? 2) + (promo.getQty ?? 1);
		const units: { line: OrderLine; price: number }[] = [];
		for (const line of lines) {
			if (!promo.productIds?.includes(line.productId) || line.discount) continue;
			const perUnit = (line.gross - line.promoDiscount) / line.qty;
			for (let index = 0; index < line.qty; index += 1) units.push({ line, price: perUnit });
		}
		units.sort((a, b) => b.price - a.price);
		let amount = 0;
		const freeCount = Math.floor(units.length / group) * (promo.getQty ?? 1);
		for (const unit of units.slice(units.length - freeCount)) {
			const off = Math.round(unit.price);
			unit.line.promoDiscount += off;
			amount += off;
			promoted.add(unit.line.id);
		}
		if (amount > 0) promos.push({ id: promo.id, name: promo.name, amount });
	}

	for (const promo of live.filter((candidate) => candidate.type === "bundle")) {
		const slots = promo.slots ?? [];
		if (!slots.length) continue;
		const pools = slots.map((slot) => {
			const pool: OrderLine[] = [];
			for (const line of lines) {
				if (promoted.has(line.id) || line.discount) continue;
				const matches = slot.productIds?.includes(line.productId) || (slot.categoryId && slot.categoryId === line.categoryId);
				if (matches) for (let index = 0; index < line.qty; index += 1) pool.push(line);
			}
			return pool;
		});
		const count = Math.min(...pools.map((pool) => pool.length));
		let amount = 0;
		for (let bundle = 0; bundle < count; bundle += 1) {
			const members = pools.map((pool) => pool[bundle]).filter((line): line is OrderLine => Boolean(line));
			const full = members.reduce((sum, line) => sum + line.unitPrice, 0);
			const off = Math.max(0, full - (promo.bundlePrice ?? full));
			allocate(
				off,
				members.map((line) => line.unitPrice),
			).forEach((part, index) => {
				const member = members[index];
				if (member) member.promoDiscount += part;
			});
			amount += off;
		}
		if (amount > 0) promos.push({ id: promo.id, name: promo.name, amount });
	}

	for (const line of lines) line.lineDiscount = discountAmount(line.gross - line.promoDiscount, line.discount);
	const afterLine = lines.map((line) => line.gross - line.promoDiscount - line.lineDiscount);
	const subtotal = afterLine.reduce((sum, value) => sum + value, 0);
	const orderDiscount = discountAmount(subtotal, cart.orderDiscount);
	const redeemValue = Math.min(Math.max(0, cart.redeemPoints) * config.pointValue, subtotal - orderDiscount);
	allocate(orderDiscount, afterLine).forEach((part, index) => {
		const line = lines[index];
		if (line) line.orderDiscount = part;
	});
	allocate(redeemValue, afterLine).forEach((part, index) => {
		const line = lines[index];
		if (line) line.redeemDiscount = part;
	});
	for (const line of lines) line.net = line.gross - line.promoDiscount - line.lineDiscount - line.orderDiscount - line.redeemDiscount;

	const net = lines.reduce((sum, line) => sum + line.net, 0);
	const service = cart.type === "dine-in" && config.serviceOnDineIn && config.serviceRate > 0 ? Math.round((net * config.serviceRate) / 100) : 0;
	allocate(
		service,
		lines.map((line) => line.net),
	).forEach((part, index) => {
		const line = lines[index];
		if (line) line.service = part;
	});
	for (const line of lines) {
		const taxable = ctx.products.get(line.productId)?.taxable ?? true;
		line.tax = config.taxEnabled && taxable ? Math.round(((line.net + line.service) * config.ppnRate) / 100) : 0;
		line.paid = line.net + line.service + line.tax;
	}

	const gross = lines.reduce((sum, line) => sum + line.gross, 0);
	const promoTotal = lines.reduce((sum, line) => sum + line.promoDiscount, 0);
	const lineDiscountTotal = lines.reduce((sum, line) => sum + line.lineDiscount, 0);
	const tax = lines.reduce((sum, line) => sum + line.tax, 0);
	const total = net + service + tax;
	return {
		lines,
		promos,
		gross,
		promoTotal,
		lineDiscountTotal,
		orderDiscount,
		redeemValue,
		discountTotal: promoTotal + lineDiscountTotal + orderDiscount + redeemValue,
		net,
		service,
		tax,
		total,
		cost: lines.reduce((sum, line) => sum + line.cost, 0),
		pointsEarned: cart.customerId ? Math.floor(total / config.pointsEarnPer) : 0,
		itemCount: lines.reduce((sum, line) => sum + line.qty, 0),
	};
}

const DEFAULT_OPTIONS = new Set(["regular", "normal", "fresh", "asis"]);

/** Modifier names worth printing: skips defaults such as Regular size or Normal sugar. */
export function modifierSummary(modifiers: CartLine["modifiers"]): string {
	return modifiers
		.filter((modifier) => !DEFAULT_OPTIONS.has(modifier.optionId))
		.map((modifier) => modifier.name)
		.join(", ");
}
