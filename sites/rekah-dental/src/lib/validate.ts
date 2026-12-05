/** Form validation shared by the booking wizard and the contact form. Messages say what to fix, not just what is wrong. */

export function normalisePhone(value: string): string {
	return value.replace(/[\s().-]/g, "");
}

/** Indonesian mobile (08..., +628...) or landline with area code (021..., +6221...). */
export function phoneError(value: string): string {
	const phone = normalisePhone(value);
	if (!phone) return "Enter a phone number so we can confirm or move your appointment.";
	if (!/^(\+62|62|0)\d{8,13}$/.test(phone)) return "Use an Indonesian number, for example 0812 3456 7890 or +62 812 3456 7890.";
	return "";
}

export function nameError(value: string): string {
	const name = value.trim();
	if (!name) return "Enter the patient's full name.";
	if (name.length < 3) return "Enter the full name as it appears on the patient's KTP or passport.";
	if (/\d/.test(name)) return "Names cannot contain numbers.";
	return "";
}

export function emailError(value: string, required = false): string {
	const email = value.trim();
	if (!email) return required ? "Enter an email address so we can reply." : "";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Check the email address, for example nama@email.com.";
	return "";
}

/** Date of birth as YYYY-MM-DD; `today` is the Jakarta date. */
export function dobError(value: string, today: string): string {
	if (!value) return "Enter the patient's date of birth.";
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) return "Use the date picker or the format DD/MM/YYYY.";
	if (value > today) return "The date of birth cannot be in the future.";
	if (ageOn(value, today) > 110) return "Check the year of birth.";
	return "";
}

export function ageOn(dob: string, today: string): number {
	const [birthYear, birthMonth, birthDay] = dob.split("-").map(Number);
	const [year, month, day] = today.split("-").map(Number);
	let age = year! - birthYear!;
	if (month! < birthMonth! || (month === birthMonth && day! < birthDay!)) age -= 1;
	return age;
}
