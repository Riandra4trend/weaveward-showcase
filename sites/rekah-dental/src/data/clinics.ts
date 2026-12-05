/** The two Rekah clinics. Addresses, phone numbers and facilities are fictional. */
export type ClinicSlug = "kemang" | "dago";

export interface OpeningHours {
	/** JavaScript weekday: 0 is Sunday. */
	day: number;
	open: string;
	close: string;
}

export interface Clinic {
	slug: ClinicSlug;
	name: string;
	area: string;
	city: string;
	intro: string;
	address: { streetAddress: string; addressLocality: string; addressRegion: string; postalCode: string };
	geo: { latitude: number; longitude: number };
	telephone: string;
	email: string;
	hours: OpeningHours[];
	chairs: number;
	photo: string;
	photoAlt: string;
	facilities: string[];
	parking: string[];
	accessibility: string[];
	directions: { mode: string; text: string }[];
	landmarks: string[];
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
/** Display order: Monday first. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

/** Both clinics close on these dates; the booking calendar skips them. */
export const CLOSED_DATES: { date: string; label: string }[] = [
	{ date: "2026-12-25", label: "Christmas Day" },
	{ date: "2027-01-01", label: "New Year's Day" },
];

export const CLINICS: Clinic[] = [
	{
		slug: "kemang",
		name: "Rekah Dental Kemang",
		area: "Kemang",
		city: "Jakarta Selatan",
		intro:
			"Our first clinic, on a quiet stretch of Jl. Kemang Raya, has five treatment rooms, a dedicated children's room and the group's in-house 3D scanner for aligners and implants.",
		address: {
			streetAddress: "Jl. Kemang Raya No. 18A",
			addressLocality: "Jakarta Selatan",
			addressRegion: "DKI Jakarta",
			postalCode: "12730",
		},
		geo: { latitude: -6.2607, longitude: 106.8136 },
		telephone: "+62 21 0451 2800",
		email: "kemang@rekah.example",
		hours: [
			{ day: 1, open: "08:00", close: "20:00" },
			{ day: 2, open: "08:00", close: "20:00" },
			{ day: 3, open: "08:00", close: "20:00" },
			{ day: 4, open: "08:00", close: "20:00" },
			{ day: 5, open: "08:00", close: "20:00" },
			{ day: 6, open: "08:00", close: "17:00" },
			{ day: 0, open: "09:00", close: "14:00" },
		],
		chairs: 5,
		photo: "room-kemang",
		photoAlt: "Treatment room at Rekah Dental Kemang with a mint dental chair and daylight",
		facilities: [
			"Five private treatment rooms with ceiling screens",
			"Children's room with a low chair and picture books",
			"Intraoral 3D scanner, so no putty impressions for aligners",
			"Digital X-ray and panoramic imaging on site",
			"Quiet waiting lounge with drinking water and phone charging",
			"Prayer room and baby changing table",
		],
		parking: [
			"Eight free parking bays in front of the clinic, valet on weekday evenings",
			"Motorbike parking at the side entrance",
			"Drop-off point at the door for ride-hailing cars",
		],
		accessibility: [
			"Step-free entrance with a gentle ramp from the drop-off point",
			"All treatment rooms on the ground floor",
			"Accessible toilet with grab rails",
			"Wheelchair available at reception",
			"Large print forms and a staff member who can help you fill them in",
		],
		directions: [
			{
				mode: "By car",
				text: "From Jl. Antasari, turn onto Jl. Kemang Raya heading south. We are on the right, two buildings after the Kemang Raya roundabout.",
			},
			{
				mode: "By MRT",
				text: "Get off at Blok A station and take a ride-hailing car or bike for about 10 minutes (3 km).",
			},
			{
				mode: "By TransJakarta",
				text: "Corridor 6 to Mampang Prapatan, then a short ride along Jl. Kemang Raya.",
			},
		],
		landmarks: ["Kemang Raya roundabout", "Jl. Ampera Raya", "Jl. Kemang Selatan"],
	},
	{
		slug: "dago",
		name: "Rekah Dental Dago",
		area: "Dago",
		city: "Bandung",
		intro:
			"Opened in 2023 in a restored house on Jl. Ir. H. Juanda, the Dago clinic has three treatment rooms, a garden waiting area and our busiest children's dentistry practice.",
		address: {
			streetAddress: "Jl. Ir. H. Juanda No. 142",
			addressLocality: "Bandung",
			addressRegion: "Jawa Barat",
			postalCode: "40135",
		},
		geo: { latitude: -6.8862, longitude: 107.6136 },
		telephone: "+62 22 0250 4142",
		email: "dago@rekah.example",
		hours: [
			{ day: 1, open: "09:00", close: "19:00" },
			{ day: 2, open: "09:00", close: "19:00" },
			{ day: 3, open: "09:00", close: "19:00" },
			{ day: 4, open: "09:00", close: "19:00" },
			{ day: 5, open: "09:00", close: "19:00" },
			{ day: 6, open: "08:00", close: "15:00" },
		],
		chairs: 3,
		photo: "room-dago",
		photoAlt: "Bright treatment room at Rekah Dental Dago with a white dental chair and overhead light",
		facilities: [
			"Three private treatment rooms",
			"Garden waiting area with shade and seating",
			"Children's corner with toys that are cleaned after every visit",
			"Digital X-ray on site; panoramic scans at our partner lab next door",
			"Prayer room and baby changing table",
		],
		parking: [
			"Five free parking bays in the front yard",
			"Paid street parking on Jl. Ir. H. Juanda, managed by the city",
			"Motorbike parking at the back gate",
		],
		accessibility: [
			"Ramp at the front gate and a level path to reception",
			"Two of three treatment rooms are step-free",
			"Accessible toilet with grab rails",
			"Seating with armrests in the waiting area",
		],
		directions: [
			{
				mode: "By car",
				text: "Leave the Pasteur toll exit, follow Jl. Pasteur and Jl. Cikapayang, then turn north onto Jl. Ir. H. Juanda. We are on the left after Simpang Dago.",
			},
			{
				mode: "By train",
				text: "From Bandung station, a ride-hailing car takes about 15 to 20 minutes (5 km).",
			},
			{
				mode: "By angkot",
				text: "Take the Kalapa to Dago route and get off at Simpang Dago; walk 300 metres north.",
			},
		],
		landmarks: ["Simpang Dago", "Jl. Dipatiukur", "Jl. Tubagus Ismail"],
	},
];

export function getClinic(slug: ClinicSlug): Clinic {
	const clinic = CLINICS.find((entry) => entry.slug === slug);
	if (!clinic) throw new Error(`Unknown clinic ${slug}`);
	return clinic;
}

/** "Monday to Friday 08:00 to 20:00; Saturday 08:00 to 17:00; Sunday closed" style summary. */
export function hoursSummary(clinic: Clinic): string {
	const rows = WEEK_ORDER.map((day) => {
		const entry = clinic.hours.find((hour) => hour.day === day);
		return { day, text: entry ? `${entry.open} to ${entry.close}` : "closed" };
	});
	const groups: { from: number; to: number; text: string }[] = [];
	for (const row of rows) {
		const last = groups[groups.length - 1];
		if (last && last.text === row.text) last.to = row.day;
		else groups.push({ from: row.day, to: row.day, text: row.text });
	}
	return groups
		.map((group) =>
			group.from === group.to
				? `${DAY_NAMES[group.from]} ${group.text}`
				: `${DAY_NAMES[group.from]} to ${DAY_NAMES[group.to]} ${group.text}`,
		)
		.join("; ");
}
