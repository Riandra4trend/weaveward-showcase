/** Visit modes, time slots and the booking record shared by the visit and confirmation pages. */

export type VisitMode = "gallery" | "video";

export const VISIT_MODES: { key: VisitMode; name: string; length: string; summary: string }[] = [
	{ key: "gallery", name: "Marketing gallery visit", length: "60 minutes", summary: "Walk through the furnished Senja show suite, see the tower model and the finishes board, and stand on the site terrace." },
	{ key: "video", name: "Video call", length: "30 minutes", summary: "An advisor shares the floor plans, the unit finder and a live camera walk of the show suite over Google Meet or WhatsApp video." },
];

export const SLOTS: Record<VisitMode, string[]> = {
	gallery: ["10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
	video: ["09:00", "10:30", "12:00", "14:00", "16:00", "19:00", "20:00"],
};

export const BOOKING_KEY = "arunika-visit-v1";

export interface Booking {
	reference: string;
	mode: VisitMode;
	date: string;
	time: string;
	name: string;
	email: string;
	phone: string;
	guests: number;
	interest: string;
	unit?: string;
	plan?: string;
	waitlist?: boolean;
	notes?: string;
	createdAt: string;
}

/** Deterministic "already booked" slots so the picker looks lived-in without random flicker. */
export function isTaken(date: string, time: string, mode: VisitMode): boolean {
	let hash = 0;
	for (const char of `${date}${time}${mode}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return hash % 5 === 0;
}

/** The gallery is closed on Mondays; video calls run every day. */
export function isOpen(day: Date, mode: VisitMode): boolean {
	return mode === "video" || day.getDay() !== 1;
}

export function isoDate(day: Date): string {
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}
