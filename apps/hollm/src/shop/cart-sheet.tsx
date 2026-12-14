import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { removeCartLines, setCartQty } from "../db/actions";
import { useCart } from "../db/hooks";
import { rp } from "../lib/format";
import { Dialog } from "../ui/overlay";
import { Button, EmptyState, InfoBox, ProductImage } from "../ui/primitives";
import { QtyStepper } from "./cards";
import { productCaption } from "./query";

/** iPad and laptop cart: a right side sheet that opens after "Tambah ke keranjang" and from the header bag. */
export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
	const entries = useCart() ?? [];
	const navigate = useNavigate();
	const selected = entries.filter((entry) => entry.line.selected);
	const subtotal = selected.reduce((sum, entry) => sum + entry.variant.price * entry.line.qty, 0);
	return (
		<Dialog
			open={open}
			onClose={onClose}
			variant="right"
			width="27rem"
			title={`Keranjang (${entries.length})`}
			footer={
				entries.length > 0 ? (
					<div>
						<div className="flex items-baseline justify-between">
							<span className="t-body text-muted-ink">Subtotal ({selected.length} produk)</span>
							<span className="money text-[20px] font-semibold text-ink">{rp(subtotal)}</span>
						</div>
						<div className="mt-3 grid grid-cols-2 gap-3">
							<Button
								variant="outline"
								onClick={() => {
									onClose();
									navigate("/keranjang");
								}}
							>
								Lihat keranjang
							</Button>
							<Button
								disabled={selected.length === 0}
								onClick={() => {
									onClose();
									navigate("/checkout");
								}}
							>
								Checkout ({selected.length})
							</Button>
						</div>
					</div>
				) : undefined
			}
		>
			{entries.length === 0 ? (
				<EmptyState icon={ShoppingBag} title="Keranjang masih kosong" action={<Button onClick={onClose}>Lanjut belanja</Button>}>
					Cari part berdasarkan tipe mesin, lalu tambahkan ke keranjang.
				</EmptyState>
			) : (
				<>
					<ul className="divide-y divide-line">
						{entries.map(({ line, product, variant }) => (
							<li key={line.id} className="flex gap-3 py-4">
								<Link to={`/produk/${product.id}`} onClick={onClose} className="shrink-0">
									<ProductImage image={product.image} alt={product.name} className="h-24 w-[72px] rounded-card" />
								</Link>
								<div className="min-w-0 flex-1">
									<p className="t-caption text-muted-ink">{productCaption(product, variant.condition)}</p>
									<p className="mt-1 line-clamp-2 text-[14px] text-ink">{product.name}</p>
									<p className="t-body-sm text-muted-ink">
										{variant.name}
										{line.selected ? "" : " · tidak dipilih"}
									</p>
									<div className="mt-2 flex items-center justify-between gap-2">
										<QtyStepper size="sm" value={line.qty} max={variant.stock} label={product.name} onChange={(qty) => setCartQty(line.id, qty)} />
										<span className="money t-price text-ink">{rp(variant.price * line.qty)}</span>
									</div>
								</div>
								<button type="button" aria-label={`Hapus ${product.name}`} onClick={() => removeCartLines([line.id])} className="-mr-2 grid size-11 shrink-0 place-items-center self-start text-muted-ink hover:text-error-ink">
									<Trash2 aria-hidden size={19} strokeWidth={1.6} />
								</button>
							</li>
						))}
					</ul>
					<InfoBox icon={Truck} className="mt-2">
						Ongkir dihitung di checkout sesuai alamat
					</InfoBox>
				</>
			)}
		</Dialog>
	);
}
