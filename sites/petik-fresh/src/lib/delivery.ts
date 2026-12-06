/**
 * Delivery areas and 2-hour slots. Pure functions shared by the pages (for
 * static copy and llms.txt) and the browser (for the live area and slot pickers).
 * Slot availability is computed from the area rules, the clock in Asia/Jakarta
 * and a seeded booking count per window, so every visitor sees the same slots.
 */

export interface District {
	name: string;
	covered: boolean;
}

export interface Area {
	key: string;
	name: string;
	/** Delivery fee below the free delivery threshold. */
	fee: number;
	/** Hours between ordering and the start of the earliest bookable window. */
	leadHours: number;
	/** Start hours of the 2-hour windows this area gets. */
	windows: readonly number[];
	/** Typical drive from the Cilandak dark store. */
	drive: string;
	districts: readonly District[];
}

const ALL_DAY = [7, 9, 11, 13, 15, 17, 19] as const;
const DAYTIME = [9, 11, 13, 15, 17] as const;

export const AREAS: readonly Area[] = [
	{
		key: "jakarta-selatan",
		name: "Jakarta Selatan",
		fee: 9_000,
		leadHours: 2,
		windows: ALL_DAY,
		drive: "15 to 35 minutes",
		districts: [
			{ name: "Cilandak", covered: true },
			{ name: "Kebayoran Baru", covered: true },
			{ name: "Kebayoran Lama", covered: true },
			{ name: "Mampang Prapatan", covered: true },
			{ name: "Pancoran", covered: true },
			{ name: "Pasar Minggu", covered: true },
			{ name: "Pesanggrahan", covered: true },
			{ name: "Setiabudi", covered: true },
			{ name: "Tebet", covered: true },
			{ name: "Jagakarsa", covered: true },
		],
	},
	{
		key: "jakarta-barat",
		name: "Jakarta Barat",
		fee: 12_000,
		leadHours: 2,
		windows: ALL_DAY,
		drive: "30 to 50 minutes",
		districts: [
			{ name: "Kebon Jeruk", covered: true },
			{ name: "Palmerah", covered: true },
			{ name: "Grogol Petamburan", covered: true },
			{ name: "Kembangan", covered: true },
			{ name: "Taman Sari", covered: true },
			{ name: "Cengkareng", covered: false },
			{ name: "Kalideres", covered: false },
		],
	},
	{
		key: "tangerang-selatan",
		name: "Tangerang Selatan",
		fee: 15_000,
		leadHours: 3,
		windows: DAYTIME,
		drive: "35 to 55 minutes",
		districts: [
			{ name: "Pondok Aren (Bintaro)", covered: true },
			{ name: "Ciputat", covered: true },
			{ name: "Ciputat Timur", covered: true },
			{ name: "Pamulang", covered: true },
			{ name: "Serpong", covered: true },
			{ name: "Serpong Utara", covered: false },
			{ name: "Setu", covered: false },
		],
	},
	{
		key: "depok",
		name: "Depok",
		fee: 15_000,
		leadHours: 3,
		windows: DAYTIME,
		drive: "35 to 55 minutes",
		districts: [
			{ name: "Cinere", covered: true },
			{ name: "Limo", covered: true },
			{ name: "Beji", covered: true },
			{ name: "Pancoran Mas", covered: true },
			{ name: "Sukmajaya", covered: true },
			{ name: "Cimanggis", covered: false },
			{ name: "Tapos", covered: false },
		],
	},
	{
		key: "bekasi",
		name: "Bekasi",
		fee: 18_000,
		leadHours: 3,
		windows: DAYTIME,
		drive: "45 to 70 minutes",
		districts: [
			{ name: "Pondok Gede", covered: true },
			{ name: "Jatiasih", covered: true },
			{ name: "Bekasi Selatan", covered: true },
			{ name: "Bekasi Barat", covered: true },
			{ name: "Bekasi Utara", covered: false },
			{ name: "Mustika Jaya", covered: false },
		],
	},
];

export const DEFAULT_AREA = { area: "jakarta-selatan", district: "Kebayoran Baru" } as const;

/** Orders a window can hold; the dark store has six pickers and ten riders per shift. */
export const WINDOW_CAPACITY = 20;
export const SLOT_DAYS = 3;

export const areaByKey = (key: string | null | undefined): Area | undefined => AREAS.find((area) => area.key === key);

export function districtOf(area: Area, name: string | null | undefined): District | undefined {
	return area.districts.find((district) => district.name === name);
}

export type SlotStatus = "open" | "few" | "full" | "closed";

export interface Slot {
	id: string;
	date: string;
	dayIndex: number;
	dayLabel: string;
	dateLabel: string;
	start: number;
	end: number;
	label: string;
	status: SlotStatus;
	remaining: number;
}

export interface SlotDay {
	date: string;
	dayIndex: number;
	dayLabel: string;
	dateLabel: string;
	slots: Slot[];
}

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

/** A Date whose UTC fields read as the wall clock in Jakarta. */
export function jakartaClock(now: Date = new Date()): Date {
	return new Date(now.getTime() + JAKARTA_OFFSET_MS);
}

const pad = (value: number) => String(value).padStart(2, "0");
export const hourLabel = (hour: number) => `${pad(hour)}:00`;
export const windowLabel = (start: number) => `${hourLabel(start)} to ${hourLabel(start + 2)}`;

/** Converts a Jakarta date and hour back to a real instant. */
export function jakartaInstant(date: string, hour: number, minute = 0): Date {
	return new Date(Date.parse(`${date}T${pad(hour)}:${pad(minute)}:00Z`) - JAKARTA_OFFSET_MS);
}

/** Deterministic 0 to 1 value from a string (FNV-1a), so slot bookings look the same to every visitor. */
function seeded(input: string): number {
	let hash = 2166136261;
	for (let index = 0; index < input.length; index += 1) {
		hash ^= input.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return ((hash >>> 0) % 10_000) / 10_000;
}

const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });
const DAY_MONTH = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Orders already booked in a window: busier for today and the after-work windows. */
function booked(area: Area, date: string, start: number, dayIndex: number): number {
	const base = [0.62, 0.42, 0.24][dayIndex] ?? 0.2;
	const peak = start >= 17 ? 0.22 : start <= 9 ? 0.12 : 0;
	const noise = seeded(`${area.key}|${date}|${start}`) * 0.55;
	return Math.round(WINDOW_CAPACITY * Math.min(1, base + peak + noise));
}

/** Three days of 2-hour windows for an area, each open, nearly full, full or closed for today's cut-off. */
export function slotDays(area: Area, now: Date = new Date()): SlotDay[] {
	const clock = jakartaClock(now);
	const nowHours = clock.getUTCHours() + clock.getUTCMinutes() / 60;
	const days: SlotDay[] = [];
	for (let dayIndex = 0; dayIndex < SLOT_DAYS; dayIndex += 1) {
		const day = new Date(Date.UTC(clock.getUTCFullYear(), clock.getUTCMonth(), clock.getUTCDate() + dayIndex));
		const date = day.toISOString().slice(0, 10);
		const dayLabel = dayIndex === 0 ? "Today" : dayIndex === 1 ? "Tomorrow" : WEEKDAY.format(day);
		const dateLabel = `${WEEKDAY.format(day)} ${DAY_MONTH.format(day)}`;
		const slots = area.windows.map((start): Slot => {
			const taken = booked(area, date, start, dayIndex);
			const remaining = Math.max(0, WINDOW_CAPACITY - taken);
			let status: SlotStatus = remaining === 0 ? "full" : remaining <= 3 ? "few" : "open";
			if (dayIndex === 0 && start - nowHours < area.leadHours) status = "closed";
			return {
				id: `${date}T${pad(start)}`,
				date,
				dayIndex,
				dayLabel,
				dateLabel,
				start,
				end: start + 2,
				label: windowLabel(start),
				status,
				remaining: status === "closed" ? 0 : remaining,
			};
		});
		days.push({ date, dayIndex, dayLabel, dateLabel, slots });
	}
	return days;
}

export const isBookable = (slot: Slot) => slot.status === "open" || slot.status === "few";

export function nextSlot(area: Area, now: Date = new Date()): Slot | undefined {
	for (const day of slotDays(area, now)) {
		const slot = day.slots.find(isBookable);
		if (slot) return slot;
	}
	return undefined;
}

export function findSlot(area: Area, id: string, now: Date = new Date()): Slot | undefined {
	for (const day of slotDays(area, now)) {
		const slot = day.slots.find((candidate) => candidate.id === id);
		if (slot) return slot;
	}
	return undefined;
}

export const slotText = (slot: Slot) => `${slot.dayLabel}, ${slot.label}`;
