import { useState } from "react";
import { ActionError, cancelOrder, setManualResi } from "../db/actions";
import { Dialog, useToast } from "../ui/overlay";
import { Button, Radio, TextField } from "../ui/primitives";

const REASONS = ["Stok habis", "Permintaan pembeli", "Alamat tidak bisa dijangkau kurir", "Pembayaran tidak selesai"];

/** Asks for a reason, then cancels the orders and returns their stock. */
export function CancelOrdersDialog({ ids, by, onClose, onDone }: { ids: string[]; by: string; onClose: () => void; onDone?: () => void }) {
	const toast = useToast();
	const [reason, setReason] = useState(REASONS[0] ?? "");
	const [other, setOther] = useState("");
	const [error, setError] = useState<string>();
	const custom = !REASONS.includes(reason);

	const submit = async () => {
		const text = custom ? other.trim() : reason;
		if (text.length < 4) {
			setError("Tulis alasan pembatalan");
			return;
		}
		for (const id of ids) await cancelOrder(id, text, by);
		toast({ title: ids.length === 1 ? "Pesanan dibatalkan" : `${ids.length} pesanan dibatalkan`, description: "Stok dikembalikan dan pembeli mendapat notifikasi." });
		onDone?.();
		onClose();
	};

	return (
		<Dialog
			open
			onClose={onClose}
			title={ids.length === 1 ? `Batalkan ${ids[0]}?` : `Batalkan ${ids.length} pesanan?`}
			description="Pesanan yang sudah dikirim atau selesai tidak ikut dibatalkan."
			variant="center"
			width="28rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Kembali
					</Button>
					<Button variant="danger" size="md" onClick={submit}>
						Batalkan pesanan
					</Button>
				</div>
			}
		>
			<fieldset>
				<legend className="t-label mb-1 text-muted-ink">Alasan</legend>
				<div className="flex flex-col">
					{REASONS.map((item) => (
						<Radio key={item} name="cancel-reason" checked={reason === item} onChange={() => setReason(item)} label={item} />
					))}
					<Radio name="cancel-reason" checked={custom} onChange={() => setReason("")} label="Alasan lain" />
				</div>
			</fieldset>
			{custom && <TextField label="Tulis alasan" className="mt-3" value={other} onChange={(event) => setOther(event.target.value)} error={error} autoFocus />}
		</Dialog>
	);
}

/** Manual resi entry for parcels booked outside the courier aggregator. */
export function ManualResiDialog({ orderId, by, onClose }: { orderId: string; by: string; onClose: () => void }) {
	const toast = useToast();
	const [resi, setResi] = useState("");
	const [error, setError] = useState<string>();
	const submit = async () => {
		try {
			await setManualResi(orderId, resi, by);
			toast({ title: "Resi manual tersimpan", description: `${orderId} · ${resi.trim().toUpperCase()}` });
			onClose();
		} catch (caught) {
			setError(caught instanceof ActionError ? caught.message : "Resi gagal disimpan");
		}
	};
	return (
		<Dialog
			open
			onClose={onClose}
			title="Input resi manual"
			description={`Untuk ${orderId}, jika paket dikirim lewat kurir di luar agregator.`}
			variant="center"
			width="26rem"
			footer={
				<div className="flex justify-end gap-3">
					<Button variant="outline" size="md" onClick={onClose}>
						Batal
					</Button>
					<Button size="md" onClick={submit}>
						Simpan resi
					</Button>
				</div>
			}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					void submit();
				}}
			>
				<TextField label="Nomor resi" value={resi} onChange={(event) => setResi(event.target.value)} error={error} autoFocus autoCapitalize="characters" hint="Minimal 8 karakter, sesuai struk kurir" />
			</form>
		</Dialog>
	);
}
