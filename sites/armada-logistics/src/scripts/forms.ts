/**
 * Shared form validation for enquiry forms (contact, careers). Fields declare
 * their rules with data attributes; errors render next to the field in an
 * element with `data-error-for="<name>"`, and the field gets aria-invalid and
 * aria-describedby so screen readers announce the message.
 *
 *   <form data-form="contact" novalidate> ... <div data-form-success hidden> ...
 *   data-rule="email" | "phone" | "file"; required; minlength; data-max-mb; accept
 */
import { icon } from "../lib/icons";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Indonesian numbers: +62 or 0, then 8 to 13 digits; spaces and dashes allowed while typing. */
const PHONE = /^(\+62|62|0)[\d\s-]{8,15}$/;

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function labelOf(field: Field): string {
	const label = field.labels?.[0]?.textContent ?? field.name;
	return label.replace(/\(optional\)|\*/gi, "").trim().toLowerCase();
}

/** Returns the error message for a field, or an empty string when it is valid. */
export function validateField(field: Field): string {
	const value = field.value.trim();
	const rule = field.dataset.rule;
	if (field instanceof HTMLInputElement && field.type === "checkbox") {
		return field.required && !field.checked ? field.dataset.message ?? "Please confirm to continue" : "";
	}
	if (field instanceof HTMLInputElement && field.type === "file") {
		const file = field.files?.[0];
		if (!file) return field.required ? "Attach your CV as a PDF" : "";
		const accept = (field.accept || "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
		const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
		if (accept.length && !accept.includes(extension) && !accept.includes(file.type)) return `Upload a ${accept.join(" or ").toUpperCase().replace(/\./g, "")} file`;
		const maxMb = Number(field.dataset.maxMb ?? 0);
		if (maxMb && file.size > maxMb * 1024 * 1024) return `The file is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is ${maxMb} MB`;
		return "";
	}
	if (!value) return field.required ? field.dataset.message ?? `Enter your ${labelOf(field)}` : "";
	if (field instanceof HTMLSelectElement) return "";
	if (rule === "email" && !EMAIL.test(value)) return "Enter an email address like name@company.co.id";
	if (rule === "phone" && !PHONE.test(value.replace(/[()]/g, ""))) return "Enter an Indonesian number starting with +62 or 0, for example 0812 3456 7890";
	const min = Number(field.getAttribute("minlength") ?? 0);
	if (min && value.length < min) return `Write at least ${min} characters (${value.length} so far)`;
	return "";
}

function showError(form: HTMLFormElement, field: Field, message: string): void {
	const slot = form.querySelector<HTMLElement>(`[data-error-for="${field.name}"]`);
	field.setAttribute("aria-invalid", message ? "true" : "false");
	if (!slot) return;
	if (!slot.id) slot.id = `${form.dataset.form ?? "form"}-${field.name}-error`;
	const described = new Set((field.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
	if (message) described.add(slot.id);
	else described.delete(slot.id);
	if (described.size) field.setAttribute("aria-describedby", [...described].join(" "));
	else field.removeAttribute("aria-describedby");
	slot.innerHTML = message ? `${icon("alert", 16)}<span>${message}</span>` : "";
}

function fields(form: HTMLFormElement): Field[] {
	return Array.from(form.querySelectorAll<Field>("input[name], select[name], textarea[name]")).filter((field) => field.type !== "hidden");
}

export interface FormHandlers {
	/** Called with the form data once every field is valid. */
	onValid: (data: FormData, form: HTMLFormElement) => void;
}

/** Wires validation on blur, on input after a first error, and on submit (focusing the first invalid field). */
export function setupForm(form: HTMLFormElement, handlers: FormHandlers): void {
	const touched = new WeakSet<Field>();
	for (const field of fields(form)) {
		field.addEventListener("blur", () => {
			if (!field.value && field.type !== "checkbox" && field.type !== "file") return;
			touched.add(field);
			showError(form, field, validateField(field));
		});
		const live = () => {
			if (touched.has(field)) showError(form, field, validateField(field));
		};
		field.addEventListener("input", live);
		field.addEventListener("change", () => {
			touched.add(field);
			showError(form, field, validateField(field));
		});
	}
	form.addEventListener("submit", (event) => {
		event.preventDefault();
		let first: Field | undefined;
		let count = 0;
		for (const field of fields(form)) {
			touched.add(field);
			const message = validateField(field);
			showError(form, field, message);
			if (message) {
				count += 1;
				first ??= field;
			}
		}
		const summary = form.querySelector<HTMLElement>("[data-form-summary]");
		if (summary) {
			summary.hidden = count === 0;
			summary.innerHTML = count ? `${icon("alert", 18)}<span>${count === 1 ? "One field needs" : `${count} fields need`} attention before you send.</span>` : "";
		}
		if (first) {
			first.focus();
			return;
		}
		const button = form.querySelector<HTMLButtonElement>("button[type=submit]");
		if (button) {
			button.disabled = true;
			button.dataset.label = button.innerHTML;
			button.innerHTML = `<span class="spinner" aria-hidden="true"></span> Sending`;
		}
		window.setTimeout(() => {
			handlers.onValid(new FormData(form), form);
			if (button) {
				button.disabled = false;
				button.innerHTML = button.dataset.label ?? "Send";
			}
		}, 700);
	});
}
