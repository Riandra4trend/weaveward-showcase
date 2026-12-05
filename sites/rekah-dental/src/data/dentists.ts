/**
 * The Rekah dental team. Every dentist, school and history here is fictional;
 * no licence or registration numbers are shown because none exist.
 */
import type { ClinicSlug } from "./clinics";
import type { TreatmentSlug } from "./treatments";

export interface ScheduleBlock {
	clinic: ClinicSlug;
	/** JavaScript weekday: 0 is Sunday. */
	day: number;
	start: string;
	end: string;
}

export interface Dentist {
	slug: string;
	name: string;
	shortName: string;
	role: string;
	photo: string;
	photoAlt: string;
	/** Focal point for object-position, so crops stay consistent across cards. */
	focus: string;
	summary: string;
	bio: string[];
	focusAreas: string[];
	/** Treatments the booking wizard may assign to this dentist, plus general consultations when `consults` is true. */
	treatments: TreatmentSlug[];
	consults: boolean;
	languages: string[];
	education: { year: string; title: string; place: string }[];
	joined: number;
	quote: string;
	schedule: ScheduleBlock[];
}

const weekdays = (days: number[], clinic: ClinicSlug, start: string, end: string): ScheduleBlock[] =>
	days.map((day) => ({ clinic, day, start, end }));

export const DENTISTS: Dentist[] = [
	{
		slug: "nadia-rahmawati",
		name: "drg. Nadia Rahmawati, Sp.Ort",
		shortName: "drg. Nadia",
		role: "Orthodontist",
		photo: "dentist-nadia",
		photoAlt: "drg. Nadia Rahmawati in a white coat over teal scrubs, smiling",
		focus: "50% 22%",
		summary: "Plans braces and clear aligners from a 3D scan and shows you the result before you commit.",
		bio: [
			"drg. Nadia has spent eleven years helping teenagers and adults straighten their teeth. She leads orthodontics at both clinics and plans every case from a 3D scan, so patients see a simulation of the result and the honest timeline before they decide.",
			"She is known for explaining the trade-offs between braces and aligners plainly, and for recommending a simpler option when it will do the job.",
		],
		focusAreas: ["Fixed metal and ceramic braces", "Clear aligner therapy", "Adult orthodontics", "Early assessment for children from age 7"],
		treatments: ["orthodontics"],
		consults: false,
		languages: ["Indonesian", "English"],
		education: [
			{ year: "2011", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Cahaya Nusantara (fictional)" },
			{ year: "2016", title: "Specialist in Orthodontics (Sp.Ort)", place: "Graduate School of Dentistry, Universitas Lembah Hijau (fictional)" },
			{ year: "2019", title: "Clear aligner planning course", place: "Asia Pacific Orthodontic Forum, Singapore (fictional)" },
		],
		joined: 2019,
		quote: "The best orthodontic plan is the one you can actually live with for eighteen months.",
		schedule: [
			...weekdays([1, 3, 5], "kemang", "09:00", "17:00"),
			{ clinic: "dago", day: 6, start: "08:00", end: "15:00" },
		],
	},
	{
		slug: "arif-wicaksono",
		name: "drg. Arif Wicaksono, Sp.BM",
		shortName: "drg. Arif",
		role: "Oral surgeon",
		photo: "dentist-arif",
		photoAlt: "drg. Arif Wicaksono in a white coat with arms folded, smiling",
		focus: "50% 20%",
		summary: "Places implants and removes wisdom teeth, with every procedure planned on a 3D scan first.",
		bio: [
			"drg. Arif is an oral and maxillofacial surgeon who divides his week between Kemang and Dago. He handles implants, wisdom teeth, bone grafts and difficult extractions, and sees surgical emergencies.",
			"Patients often mention how calmly he explains each step. He insists on 3D planning for every implant so there are no surprises on the day.",
		],
		focusAreas: ["Single and multiple dental implants", "Wisdom tooth surgery", "Bone grafting", "Facial swelling and dental infections"],
		treatments: ["implants", "emergency"],
		consults: true,
		languages: ["Indonesian", "English", "Javanese"],
		education: [
			{ year: "2009", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Cahaya Nusantara (fictional)" },
			{ year: "2015", title: "Specialist in Oral and Maxillofacial Surgery (Sp.BM)", place: "Graduate School of Dentistry, Universitas Lembah Hijau (fictional)" },
			{ year: "2018", title: "Implant surgery fellowship", place: "Seoul Implant Training Centre (fictional)" },
		],
		joined: 2019,
		quote: "If I would not have it done in my own mouth, I will not recommend it in yours.",
		schedule: [...weekdays([2, 4], "kemang", "10:00", "19:00"), ...weekdays([1, 3], "dago", "09:00", "17:00")],
	},
	{
		slug: "clara-wijaya",
		name: "drg. Clara Wijaya",
		shortName: "drg. Clara",
		role: "General and aesthetic dentist",
		photo: "dentist-clara",
		photoAlt: "drg. Clara Wijaya with long hair, in a white coat over navy scrubs",
		focus: "50% 22%",
		summary: "Check-ups, fillings and whitening, with a gentle approach for nervous patients.",
		bio: [
			"drg. Clara looks after many of our long-term Kemang patients, from first check-ups to whitening before a wedding. She runs the Sunday emergency clinic at Kemang.",
			"Before joining Rekah she worked in a community health centre in Jakarta Timur, which taught her to explain treatment simply and to keep it affordable.",
		],
		focusAreas: ["Check-ups and gum health", "Tooth-coloured fillings", "Teeth whitening", "Nervous and anxious patients"],
		treatments: ["checkup-scaling", "fillings", "whitening", "emergency"],
		consults: true,
		languages: ["Indonesian", "English", "Mandarin"],
		education: [
			{ year: "2015", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Kencana Jaya (fictional)" },
			{ year: "2020", title: "Certificate in aesthetic dentistry", place: "Jakarta Dental Education Centre (fictional)" },
		],
		joined: 2020,
		quote: "Nobody should leave a check-up feeling told off. You should leave knowing exactly what to do next.",
		schedule: [...weekdays([1, 2, 3, 4, 5], "kemang", "08:00", "15:00"), { clinic: "kemang", day: 0, start: "09:00", end: "14:00" }],
	},
	{
		slug: "putri-maharani",
		name: "drg. Putri Maharani, Sp.KGA",
		shortName: "drg. Putri",
		role: "Paediatric dentist",
		photo: "dentist-putri",
		photoAlt: "drg. Putri Maharani in a white coat with a stethoscope, sitting at her desk",
		focus: "50% 25%",
		summary: "Children's dentist who makes first visits feel like a game, from the first tooth to the teenage years.",
		bio: [
			"drg. Putri is our children's dentist and the reason many Dago families travel across Bandung for check-ups. She uses tell, show, do with every child and never rushes a nervous one.",
			"She also works with parents on the habits that matter most at home: bottles at night, snacks between meals and how much toothpaste to use.",
		],
		focusAreas: ["First dental visits", "Fluoride and fissure sealants", "Fillings for baby teeth", "Children with special needs"],
		treatments: ["childrens-dentistry"],
		consults: false,
		languages: ["Indonesian", "English", "Sundanese"],
		education: [
			{ year: "2013", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Lembah Hijau (fictional)" },
			{ year: "2018", title: "Specialist in Paediatric Dentistry (Sp.KGA)", place: "Graduate School of Dentistry, Universitas Lembah Hijau (fictional)" },
		],
		joined: 2021,
		quote: "A child who leaves smiling will come back without a fight. That is half of good dentistry.",
		schedule: [
			...weekdays([1, 2, 4, 5], "dago", "09:00", "16:00"),
			{ clinic: "kemang", day: 3, start: "09:00", end: "16:00" },
			{ clinic: "kemang", day: 6, start: "09:00", end: "16:00" },
		],
	},
	{
		slug: "bayu-pratama",
		name: "drg. Bayu Pratama, Sp.KG",
		shortName: "drg. Bayu",
		role: "Endodontist",
		photo: "dentist-bayu",
		photoAlt: "drg. Bayu Pratama in a white coat with a stethoscope, arms folded",
		focus: "56% 28%",
		summary: "Root canal specialist who works under a dental microscope to save teeth others might pull.",
		bio: [
			"drg. Bayu specialises in root canal treatment and retreatment, working under a dental microscope at both clinics. He sees the toothaches that keep people up at night, and most of his patients are referred by other dentists.",
			"He believes a natural tooth is worth saving whenever the odds are good, and tells you honestly when they are not.",
		],
		focusAreas: ["Root canal treatment under the microscope", "Retreatment of failed root canals", "Cracked teeth", "Toothache and dental emergencies"],
		treatments: ["root-canal", "fillings", "emergency"],
		consults: true,
		languages: ["Indonesian", "English", "Sundanese"],
		education: [
			{ year: "2012", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Kencana Jaya (fictional)" },
			{ year: "2017", title: "Specialist in Conservative Dentistry (Sp.KG)", place: "Graduate School of Dentistry, Universitas Cahaya Nusantara (fictional)" },
		],
		joined: 2020,
		quote: "Your own tooth, well treated, beats the best replacement money can buy.",
		schedule: [
			...weekdays([1, 3, 5], "kemang", "13:00", "20:00"),
			...weekdays([2, 4], "dago", "12:00", "19:00"),
			{ clinic: "dago", day: 6, start: "08:00", end: "14:00" },
		],
	},
	{
		slug: "sekar-ayuningtyas",
		name: "drg. Sekar Ayuningtyas",
		shortName: "drg. Sekar",
		role: "General dentist",
		photo: "dentist-sekar",
		photoAlt: "drg. Sekar Ayuningtyas leaning on a dental chair in a bright clinic, smiling",
		focus: "42% 22%",
		summary: "Family dentist for check-ups, fillings, whitening and children, with evening hours in Dago.",
		bio: [
			"drg. Sekar is the family dentist at our Dago clinic, seeing parents and children in the same visit when it helps. Her evening hours make her popular with students and office workers.",
			"On Saturdays she works at Kemang, where she covers check-ups, fillings and emergency slots.",
		],
		focusAreas: ["Family check-ups and scaling", "Fillings", "Whitening", "Children's check-ups"],
		treatments: ["checkup-scaling", "fillings", "whitening", "childrens-dentistry", "emergency"],
		consults: true,
		languages: ["Indonesian", "English", "Japanese"],
		education: [
			{ year: "2017", title: "Dental degree (drg.)", place: "Faculty of Dentistry, Universitas Lembah Hijau (fictional)" },
			{ year: "2021", title: "Certificate in minimally invasive dentistry", place: "Bandung Dental Education Centre (fictional)" },
		],
		joined: 2023,
		quote: "Small problems found early are cheap, quick and painless. That is the whole case for check-ups.",
		schedule: [...weekdays([1, 2, 3, 4, 5], "dago", "12:00", "19:00"), { clinic: "kemang", day: 6, start: "08:00", end: "17:00" }],
	},
];

export function getDentist(slug: string): Dentist | undefined {
	return DENTISTS.find((dentist) => dentist.slug === slug);
}

export function dentistClinics(dentist: Dentist): ClinicSlug[] {
	return [...new Set(dentist.schedule.map((block) => block.clinic))];
}

export function canTreat(dentist: Dentist, reason: string): boolean {
	if (reason === "consultation") return dentist.consults;
	return (dentist.treatments as string[]).includes(reason);
}
