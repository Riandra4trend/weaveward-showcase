import { UserPlus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { createCustomer } from "../../db/actions";
import { useCatalog } from "../../db/hooks";
import { type Customer, db, type OutletId } from "../../db/schema";
import { useSession } from "../../state/session";
import { Dialog, useToast } from "../../ui/overlay";
import { Button, Field, Input, Select } from "../../ui/primitives";

/** Digits with a leading 0 rewritten to the 62 country code, for comparing phone numbers. */
export function phoneKey(phone: string): string {
	const digits = phone.replace(/\D/g, "");
	return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

type Errors = Partial<Record<"name" | "phone" | "email", string>>;

export function AddCustomerDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (customer: Customer) => void }) {
	const catalog = useCatalog();
	const session = useSession();
	const toast = useToast();
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [outlet, setOutlet] = useState<OutletId>(session.outletId);
	const [errors, setErrors] = useState<Errors>({});
	const [busy, setBusy] = useState(false);

	async function submit(event: FormEvent) {
		event.preventDefault();
		const next: Errors = {};
		if (name.trim().length < 2) next.name = "Enter the customer's name";
		const key = phoneKey(phone);
		if (!phone.trim()) next.phone = "Enter a phone number";
		else if (!key.startsWith("62") || key.length < 10 || key.length > 15) next.phone = "Use an Indonesian number, for example +62 21 0555 1234";
		if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "This email address does not look right";
		if (!next.phone) {
			const existing = await db.customers.filter((customer) => phoneKey(customer.phone) === key).first();
			if (existing) next.phone = `Already registered to ${existing.name}`;
		}
		setErrors(next);
		if (Object.keys(next).length) return;
		setBusy(true);
		try {
			const customer = await createCustomer({ name, phone, email, favouriteOutlet: outlet });
			toast({ title: "Customer added", description: `${customer.name} can start earning points today`, tone: "success" });
			onCreated(customer);
		} catch (failure) {
			toast({ title: "Could not add the customer", description: failure instanceof Error ? failure.message : undefined, tone: "error" });
		} finally {
			setBusy(false);
		}
	}

	return (
		<Dialog
			open
			onClose={onClose}
			title="Add customer"
			description="Members earn points on every order and redeem them in the register."
			variant="responsive"
			width="30rem"
			footer={
				<div className="flex justify-end gap-2">
					<Button onClick={onClose}>Cancel</Button>
					<Button variant="primary" type="submit" form="add-customer-form" icon={UserPlus} disabled={busy}>
						Add customer
					</Button>
				</div>
			}
		>
			<form id="add-customer-form" onSubmit={submit} noValidate className="space-y-4">
				<Field label="Full name" htmlFor="customer-name" error={errors.name}>
					<Input
						id="customer-name"
						autoFocus
						autoComplete="off"
						value={name}
						invalid={Boolean(errors.name)}
						placeholder="Siti Rahmawati"
						onChange={(event) => {
							setName(event.target.value);
							setErrors((current) => ({ ...current, name: undefined }));
						}}
					/>
				</Field>
				<Field label="Phone" htmlFor="customer-phone" error={errors.phone} hint="Used to look the member up at the till">
					<Input
						id="customer-phone"
						type="tel"
						inputMode="tel"
						autoComplete="off"
						value={phone}
						invalid={Boolean(errors.phone)}
						placeholder="+62 21 0555 1234"
						onChange={(event) => {
							setPhone(event.target.value);
							setErrors((current) => ({ ...current, phone: undefined }));
						}}
					/>
				</Field>
				<Field label="Email (optional)" htmlFor="customer-email" error={errors.email} hint="For digital receipts">
					<Input
						id="customer-email"
						type="email"
						autoComplete="off"
						value={email}
						invalid={Boolean(errors.email)}
						placeholder="siti@mail.example"
						onChange={(event) => {
							setEmail(event.target.value);
							setErrors((current) => ({ ...current, email: undefined }));
						}}
					/>
				</Field>
				<Field label="Favourite outlet" htmlFor="customer-outlet">
					<Select id="customer-outlet" value={outlet} onChange={(event) => setOutlet(event.target.value as OutletId)}>
						{catalog.outlets.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					</Select>
				</Field>
			</form>
		</Dialog>
	);
}
