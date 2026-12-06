/** Field validation with inline messages and an error summary, shared by the interest and visit forms. */

export type Rule = (value: string, field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => string | null;

export const rules = {
	required:
		(message: string): Rule =>
		(value) =>
			value.trim() ? null : message,
	name: (): Rule => (value) => {
		const trimmed = value.trim();
		if (!trimmed) return "Enter your full name";
		if (trimmed.length < 3) return "Your name needs at least 3 letters";
		return null;
	},
	email: (): Rule => (value) => {
		const trimmed = value.trim();
		if (!trimmed) return "Enter your email address";
		return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) ? null : "Enter an email address like nama@contoh.co.id";
	},
	phone: (): Rule => (value) => {
		const digits = value.replace(/[\s().-]/g, "");
		if (!digits) return "Enter a mobile number so our advisor can confirm";
		if (!/^(\+62|62|0)8\d{7,11}$/.test(digits)) return "Enter an Indonesian mobile number starting with 08 or +62 8";
		return null;
	},
	checked:
		(message: string): Rule =>
		(_value, field) =>
			(field as HTMLInputElement).checked ? null : message,
};

export interface FieldSpec {
	name: string;
	rules: Rule[];
}

/** Validates the named fields; shows each message under its field and returns the first invalid element. */
export function validate(form: HTMLFormElement, specs: FieldSpec[]): HTMLElement | null {
	let first: HTMLElement | null = null;
	for (const spec of specs) {
		const field = form.elements.namedItem(spec.name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
		if (!field) continue;
		const message = spec.rules.map((rule) => rule(field.value, field)).find(Boolean) ?? null;
		setError(form, field, message);
		if (message && !first) first = field;
	}
	return first;
}

export function setError(form: HTMLFormElement, field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, message: string | null): void {
	const wrapper = field.closest(".field, .check-field") as HTMLElement | null;
	const error = form.querySelector<HTMLElement>(`[data-error-for="${field.name}"]`);
	wrapper?.classList.toggle("has-error", Boolean(message));
	field.setAttribute("aria-invalid", message ? "true" : "false");
	if (error) {
		error.hidden = !message;
		const text = error.querySelector("span") ?? error;
		text.textContent = message ?? "";
	}
}

/** Re-validates a field once the visitor has touched it, so errors clear as they type. */
export function liveValidate(form: HTMLFormElement, specs: FieldSpec[]): void {
	for (const spec of specs) {
		const field = form.elements.namedItem(spec.name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
		if (!field) continue;
		const run = () => {
			if (field.getAttribute("aria-invalid") === "true" || field.dataset.touched) {
				const message = spec.rules.map((rule) => rule(field.value, field)).find(Boolean) ?? null;
				setError(form, field, message);
			}
		};
		field.addEventListener("blur", () => {
			field.dataset.touched = "1";
			run();
		});
		field.addEventListener("input", run);
		field.addEventListener("change", run);
	}
}
