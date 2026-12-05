/** Treatments offered at Rekah Dental. Prices are fictional but typical for private clinics in Jakarta and Bandung. */
import type { IconName } from "../lib/icons";

export type TreatmentSlug =
	| "checkup-scaling"
	| "fillings"
	| "root-canal"
	| "orthodontics"
	| "whitening"
	| "implants"
	| "childrens-dentistry"
	| "emergency";

export interface FaqItem {
	question: string;
	answer: string;
}

export interface Treatment {
	slug: TreatmentSlug;
	name: string;
	short: string;
	icon: IconName;
	summary: string;
	intro: string[];
	whoFor: string[];
	steps: { title: string; text: string }[];
	duration: string;
	visits: string;
	priceFrom: number;
	priceTo: number;
	priceUnit: string;
	priceNote: string;
	/** Minutes the booking wizard reserves in a dentist's diary. */
	bookingMinutes: number;
	bookingLabel: string;
	aftercare: string[];
	faq: FaqItem[];
	photo: string;
	photoAlt: string;
	/** schema.org MedicalProcedureType. */
	procedureType: "NoninvasiveProcedure" | "SurgicalProcedure" | "PercutaneousProcedure";
}

export const TREATMENTS: Treatment[] = [
	{
		slug: "checkup-scaling",
		name: "Check-up, scaling and polishing",
		short: "Check-up and scaling",
		icon: "sparkle",
		summary:
			"A full examination of teeth, gums and bite, with scaling to remove tartar and polishing to lift surface stains. The visit most people need every six months.",
		intro: [
			"A check-up is where good dentistry starts. Your dentist looks at every tooth, your gums, your bite and the soft tissue of your mouth, and takes digital X-rays when they are due, usually once a year.",
			"Scaling removes hardened tartar that brushing cannot reach, especially along the gum line and behind the lower front teeth. Polishing then smooths the surface so plaque has less to hold on to. Most patients leave with teeth that feel noticeably cleaner.",
		],
		whoFor: [
			"Adults and teenagers who have not seen a dentist in the last six months",
			"Anyone with bleeding gums, bad breath or a build-up of tartar",
			"New patients who want a clear picture of their oral health before planning other treatment",
			"People with diabetes or who are pregnant, for whom gum health matters more",
		],
		steps: [
			{ title: "Health history", text: "We go through medication, allergies and anything that worries you before we look." },
			{ title: "Examination", text: "Teeth, gums, bite and soft tissue, with a gum pocket chart on your first visit." },
			{ title: "X-rays when due", text: "Low-dose digital bitewings, shown to you on the ceiling screen." },
			{ title: "Scaling", text: "Ultrasonic and hand scaling to remove tartar above and just below the gum line." },
			{ title: "Polishing", text: "A fine paste lifts coffee and tea stains and smooths the enamel." },
			{ title: "Your plan", text: "A written summary with any treatment you need, priced, and no pressure to book it today." },
		],
		duration: "45 to 60 minutes",
		visits: "1 visit, then every 6 months",
		priceFrom: 350000,
		priceTo: 650000,
		priceUnit: "per visit",
		priceNote: "Rp 350.000 for a check-up alone; Rp 650.000 with full scaling, polishing and bitewing X-rays.",
		bookingMinutes: 60,
		bookingLabel: "60 minute appointment",
		aftercare: [
			"Gums may feel tender for a day; rinse with warm salt water if they do",
			"Wait 30 minutes before eating if we applied fluoride varnish",
			"Brush twice a day for two minutes and clean between teeth once a day",
			"Book your next check-up for six months from now; we send a reminder",
		],
		faq: [
			{
				question: "Does scaling damage enamel?",
				answer: "No. Scaling removes tartar, which sits on top of the enamel. Teeth can feel slightly sensitive for a day or two because the tartar was covering the surface.",
			},
			{
				question: "How often do I need a scaling?",
				answer: "Every six months for most people. If you have gum disease or build up tartar quickly, your dentist may suggest every three or four months.",
			},
			{
				question: "Why are my gums bleeding after the cleaning?",
				answer: "Light bleeding is normal when gums are inflamed. It usually stops within a day and improves within two weeks as long as you keep brushing and cleaning between teeth.",
			},
		],
		photo: "checkup",
		photoAlt: "Dentist examining a relaxed patient in the treatment chair during a check-up",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "fillings",
		name: "Tooth-coloured fillings",
		short: "Fillings",
		icon: "tooth",
		summary:
			"Composite resin fillings that repair cavities and chipped teeth in a shade matched to your own. Usually done in one visit with local anaesthetic.",
		intro: [
			"When decay breaks through the enamel, the tooth cannot heal on its own. A filling removes the soft, decayed part and rebuilds the tooth so it can bite and chew normally again.",
			"We use composite resin, a tooth-coloured material that bonds to the tooth. It is shaded to match the teeth around it and hardened with a blue curing light, so you can eat on it the same day. We do not place new amalgam (silver) fillings.",
		],
		whoFor: [
			"Anyone with a cavity found at a check-up or on an X-ray",
			"People with a chipped or cracked edge on a front tooth",
			"Patients who want an old, dark amalgam filling replaced because it has cracked or leaks",
			"Teeth that are sensitive to sweet or cold drinks in one spot",
		],
		steps: [
			{ title: "Check and numb", text: "We confirm the cavity on X-ray and numb the area with a fine needle and numbing gel first." },
			{ title: "Remove decay", text: "Only the decayed part is removed, so as much healthy tooth as possible stays." },
			{ title: "Shade match", text: "We match the composite to your tooth under daylight-balanced light." },
			{ title: "Build in layers", text: "Thin layers are placed and cured, then shaped to your natural bite." },
			{ title: "Polish and check", text: "We check the bite with articulating paper and polish until it feels smooth." },
		],
		duration: "30 to 60 minutes per tooth",
		visits: "1 visit",
		priceFrom: 450000,
		priceTo: 1200000,
		priceUnit: "per tooth",
		priceNote: "Small single-surface fillings from Rp 450.000; large fillings across several surfaces up to Rp 1.200.000.",
		bookingMinutes: 60,
		bookingLabel: "60 minute appointment",
		aftercare: [
			"Wait until the numbness wears off before eating, usually two to three hours",
			"Mild sensitivity to cold for a week is normal",
			"Call us if the bite feels high after the numbness wears off; a quick adjustment fixes it",
			"Composite can stain like natural teeth, so rinse after coffee or tea",
		],
		faq: [
			{
				question: "How long does a composite filling last?",
				answer: "Typically seven to ten years, longer with good brushing and regular check-ups. Large fillings on back teeth wear faster than small ones.",
			},
			{
				question: "Will it hurt?",
				answer: "You will feel the first gentle pressure of the anaesthetic after numbing gel, and then pressure but not pain during the filling. Tell us at any time and we will stop.",
			},
			{
				question: "Should I replace my old amalgam fillings?",
				answer: "Only if they are cracked, leaking or have decay underneath. Intact amalgam fillings are safe, and removing them takes away healthy tooth.",
			},
		],
		photo: "filling",
		photoAlt: "Dentist in pink scrubs preparing to treat a patient's tooth in a bright room",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "root-canal",
		name: "Root canal treatment",
		short: "Root canal",
		icon: "root",
		summary:
			"Saves a tooth whose nerve is infected or inflamed by cleaning, shaping and sealing the canals inside it. Performed under a dental microscope by our endodontist.",
		intro: [
			"Inside every tooth is soft pulp with nerves and blood vessels. Deep decay, a crack or an old injury can let bacteria reach the pulp, causing throbbing pain, swelling or an abscess. Root canal treatment removes the infected pulp, disinfects the canals and seals them so the tooth can stay.",
			"Modern root canal treatment feels much like a long filling. We use rubber dam isolation, electronic apex location and a dental microscope, which helps find narrow canals that are easy to miss. Most back teeth need a crown afterwards to protect them from cracking.",
		],
		whoFor: [
			"People with lingering pain to hot or cold, or pain that wakes them at night",
			"A tooth with swelling, a gum pimple or tenderness when biting",
			"Teeth with deep decay close to the nerve on an X-ray",
			"A tooth that was treated before and has become infected again (retreatment)",
		],
		steps: [
			{ title: "Diagnosis", text: "X-rays and sensitivity tests confirm which tooth and how many canals." },
			{ title: "Numb and isolate", text: "Local anaesthetic, then a rubber dam keeps the tooth dry and clean." },
			{ title: "Clean and shape", text: "Under the microscope, the canals are cleaned, shaped and disinfected." },
			{ title: "Medicate", text: "If infection is heavy, a calming dressing stays in for one to two weeks." },
			{ title: "Seal", text: "The canals are filled and sealed, and a temporary filling closes the tooth." },
			{ title: "Restore", text: "A permanent filling or crown protects the tooth for the long term." },
		],
		duration: "60 to 90 minutes per visit",
		visits: "2 to 3 visits",
		priceFrom: 1800000,
		priceTo: 4500000,
		priceUnit: "per tooth",
		priceNote: "Front teeth from Rp 1.800.000; molars up to Rp 4.500.000. The crown afterwards is priced separately.",
		bookingMinutes: 90,
		bookingLabel: "90 minute appointment",
		aftercare: [
			"The tooth may ache when biting for three to five days; take the pain relief we recommend",
			"Avoid chewing hard food on that side until the final filling or crown is in",
			"Keep the temporary filling in place; call us if it falls out",
			"Book the crown within four weeks so the tooth does not crack",
		],
		faq: [
			{
				question: "Is root canal treatment painful?",
				answer: "The treatment itself is done under local anaesthetic and should not hurt. It relieves the pain of an infected nerve. Some tenderness for a few days afterwards is normal.",
			},
			{
				question: "Isn't it better to pull the tooth?",
				answer: "Keeping your own tooth is almost always better for chewing and for the bone around it. Replacing an extracted tooth with an implant costs several times more than a root canal and crown.",
			},
			{
				question: "Do I really need a crown afterwards?",
				answer: "Back teeth usually do, because a root-treated tooth becomes more brittle. Front teeth with little damage can often be restored with a filling instead.",
			},
		],
		photo: "microscope",
		photoAlt: "Dentist using a dental microscope to work precisely inside a tooth",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "orthodontics",
		name: "Braces and clear aligners",
		short: "Braces and aligners",
		icon: "braces",
		summary:
			"Straightens crowded, gapped or crooked teeth and corrects the bite with fixed braces or removable clear aligners, planned by our orthodontist with a 3D scan.",
		intro: [
			"Straight teeth are easier to clean and spread biting forces more evenly, and for many people the change in confidence matters as much as the health benefit. Our orthodontist plans every case from a 3D intraoral scan, photos and X-rays, and shows you a simulation before you decide.",
			"Metal and ceramic braces work for almost every case and do not depend on you remembering to wear them. Clear aligners are nearly invisible and removable, but they only work if you wear them 22 hours a day. We explain honestly which suits your teeth and your routine.",
		],
		whoFor: [
			"Teenagers and adults with crowding, gaps, crossbite, overbite or underbite",
			"Adults whose teeth have shifted since childhood braces",
			"Children from age 7 who may benefit from an early assessment",
			"Patients preparing for implants or crowns who need teeth moved first",
		],
		steps: [
			{ title: "Consultation", text: "Examination, photos and a talk about what you want to change." },
			{ title: "3D scan and X-rays", text: "A digital scan replaces putty impressions; panoramic and cephalometric X-rays follow." },
			{ title: "Treatment plan", text: "A simulation of the result, the length of treatment and the full price in writing." },
			{ title: "Fitting", text: "Braces are bonded in one appointment, or your first aligners are fitted." },
			{ title: "Adjustments", text: "Visits every four to eight weeks to adjust wires or check aligner progress." },
			{ title: "Retainers", text: "Fixed and removable retainers keep teeth from moving back." },
		],
		duration: "12 to 24 months of treatment",
		visits: "Every 4 to 8 weeks",
		priceFrom: 12000000,
		priceTo: 75000000,
		priceUnit: "per full treatment",
		priceNote:
			"Metal braces from Rp 12.000.000, ceramic braces from Rp 18.000.000 and clear aligners from Rp 35.000.000. 0 percent instalments are available.",
		bookingMinutes: 60,
		bookingLabel: "60 minute consultation",
		aftercare: [
			"Expect soreness for three to five days after fitting or an adjustment; soft food helps",
			"Use orthodontic wax on any bracket that rubs your cheek",
			"Avoid hard and sticky food such as ice, kerupuk and caramel with braces",
			"Wear aligners 22 hours a day and clean them each time you brush",
			"Wear your retainers as instructed; most people need them at night for life",
		],
		faq: [
			{
				question: "Am I too old for braces?",
				answer: "No. Healthy gums and bone matter more than age. Around a third of our orthodontic patients are adults over 25.",
			},
			{
				question: "Braces or clear aligners: which is faster?",
				answer: "For most mild to moderate cases they take a similar time. Complex bite corrections are often more predictable with fixed braces.",
			},
			{
				question: "Can I pay in instalments?",
				answer: "Yes. Orthodontic treatment can be paid in 0 percent instalments over 3, 6 or 12 months with credit cards from participating banks, or in a monthly clinic plan that follows your adjustment visits.",
			},
		],
		photo: "braces",
		photoAlt: "Smiling young woman with metal braces against a soft cream background",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "whitening",
		name: "Teeth whitening",
		short: "Whitening",
		icon: "sun",
		summary:
			"Lightens natural teeth by several shades with in-clinic whitening, custom take-home trays, or both. We check your teeth and gums first so the result is safe and even.",
		intro: [
			"Coffee, tea, smoking and age all darken teeth gradually. Professional whitening uses hydrogen or carbamide peroxide gel to break up the stain inside the enamel, which is why it works where whitening toothpaste only polishes the surface.",
			"We always start with a check-up and scaling, because whitening over tartar gives a patchy result. Fillings, crowns and veneers do not change colour, so if you have them on front teeth we will tell you before you start.",
		],
		whoFor: [
			"Adults with healthy teeth and gums who want a brighter smile",
			"People with yellow or brown stains from coffee, tea or smoking",
			"Patients planning new crowns or veneers who want to whiten first so they match",
			"Not suitable during pregnancy, for children under 18 or with untreated decay",
		],
		steps: [
			{ title: "Shade record", text: "We photograph and record your starting shade with a shade guide." },
			{ title: "Protect gums", text: "A light-cured barrier covers your gums and lips are kept out of the way." },
			{ title: "Whitening gel", text: "Gel is applied in three rounds of 15 minutes each." },
			{ title: "Compare", text: "We record the new shade so you can see the change." },
			{ title: "Take-home trays", text: "Optional trays made from a scan to top up the result at home." },
		],
		duration: "90 minutes in clinic",
		visits: "1 visit, plus optional trays",
		priceFrom: 1900000,
		priceTo: 4000000,
		priceUnit: "per treatment",
		priceNote:
			"Take-home trays with gel Rp 1.900.000; in-clinic whitening from Rp 2.500.000; in-clinic plus trays Rp 4.000.000. Scaling first is required.",
		bookingMinutes: 90,
		bookingLabel: "90 minute appointment",
		aftercare: [
			"Avoid coffee, tea, red sauces and smoking for 48 hours",
			"Sensitivity for one to two days is common; use a sensitive toothpaste",
			"Results last one to three years depending on diet",
			"A one-night top-up with your trays every few months keeps the shade",
		],
		faq: [
			{
				question: "Does whitening damage enamel?",
				answer: "Professional whitening at the right concentration does not damage enamel. Temporary sensitivity is the most common side effect and passes in a day or two.",
			},
			{
				question: "How white will my teeth get?",
				answer: "Most people lighten by three to six shades. Yellow tones respond best; grey stains from old medication respond more slowly.",
			},
			{
				question: "Will my fillings whiten too?",
				answer: "No. Fillings, crowns and veneers keep their colour, so they may need replacing to match your new shade.",
			},
		],
		photo: "shade-guide",
		photoAlt: "Dentist holding a tooth shade guide next to a smiling patient's teeth",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "implants",
		name: "Dental implants",
		short: "Implants",
		icon: "implant",
		summary:
			"Replaces a missing tooth with a titanium implant, an abutment and a crown that look, feel and chew like a natural tooth. Planned in 3D by our oral surgeon.",
		intro: [
			"An implant is a small titanium post placed in the jawbone where a tooth used to be. Over three to four months the bone grows around it, and a custom crown is then fixed on top. Unlike a bridge, it does not need the neighbouring teeth to be filed down.",
			"Every implant at Rekah is planned from a 3D cone beam scan, so we know the bone height, width and the position of nerves before we start. If there is not enough bone, we will discuss grafting honestly and include it in the written quote.",
		],
		whoFor: [
			"Adults missing one or more teeth who want a fixed replacement",
			"People tired of a loose partial denture",
			"Patients with healthy gums and enough bone, or willing to have a graft",
			"Smokers and people with uncontrolled diabetes need extra assessment first",
		],
		steps: [
			{ title: "Consultation and scan", text: "Examination, a 3D cone beam scan and a written plan with the full price." },
			{ title: "Placement", text: "The implant is placed under local anaesthetic in about an hour." },
			{ title: "Healing", text: "Three to four months while the bone bonds to the implant; a temporary tooth fills the gap." },
			{ title: "Digital impression", text: "A 3D scan records the implant position for the crown." },
			{ title: "Crown fitting", text: "The abutment and crown are fitted and the bite adjusted." },
		],
		duration: "3 to 6 months from start to finish",
		visits: "3 to 4 visits",
		priceFrom: 15000000,
		priceTo: 25000000,
		priceUnit: "per tooth",
		priceNote: "Includes the implant, abutment and zirconia crown. Bone grafting, if needed, from Rp 3.500.000.",
		bookingMinutes: 60,
		bookingLabel: "60 minute consultation",
		aftercare: [
			"Bite gently on gauze for an hour after placement and keep your head raised that night",
			"Soft, cool food for three days; no straws and no smoking",
			"Rinse gently with the prescribed mouthwash from the next day",
			"Clean around the implant crown with floss or an interdental brush every day",
		],
		faq: [
			{
				question: "How long do implants last?",
				answer: "With good cleaning and regular check-ups, most implants last decades. The crown on top may need replacing after 10 to 15 years.",
			},
			{
				question: "Does implant surgery hurt?",
				answer: "Placement is done under local anaesthetic. Most patients describe the next few days as less uncomfortable than having a tooth pulled.",
			},
			{
				question: "Can I get an implant right after an extraction?",
				answer: "Sometimes. If the bone and gum are healthy, an immediate implant is possible. Your surgeon will tell you after the 3D scan.",
			},
		],
		photo: "implant-model",
		photoAlt: "Dental model showing an implant post beneath a crown between two natural teeth",
		procedureType: "SurgicalProcedure",
	},
	{
		slug: "childrens-dentistry",
		name: "Children's dentistry",
		short: "Children's dentistry",
		icon: "child",
		summary:
			"Gentle check-ups, fluoride, fissure sealants and fillings for babies, children and teenagers, with a paediatric dentist who takes time to make visits feel safe.",
		intro: [
			"Children's teeth are smaller, softer and decay faster than adult teeth, and a bad first experience can stay with a child for years. Our paediatric dentist uses a tell, show, do approach: we explain each instrument, let your child touch it, and only then use it.",
			"We recommend a first visit when the first tooth appears, or by the first birthday. Early visits are short and mostly about getting used to the chair, checking for early decay and giving parents practical advice on brushing, bottles and snacks.",
		],
		whoFor: [
			"Babies from their first tooth, and children up to 17",
			"Children who are anxious after a difficult visit elsewhere",
			"Kids with early decay, white spots or brown marks on their teeth",
			"Children with special needs; tell us when booking so we can allow more time",
		],
		steps: [
			{ title: "Meet the chair", text: "Your child explores the room and rides the chair up and down." },
			{ title: "Count the teeth", text: "A gentle check with a mirror, often on a parent's lap for toddlers." },
			{ title: "Clean and protect", text: "A polish and fluoride varnish that strengthens enamel." },
			{ title: "Sealants when needed", text: "A thin coating on back teeth that blocks food from deep grooves." },
			{ title: "Parent talk", text: "Practical advice on brushing, toothpaste amounts and snacks." },
		],
		duration: "30 to 45 minutes",
		visits: "1 visit, then every 6 months",
		priceFrom: 300000,
		priceTo: 900000,
		priceUnit: "per visit",
		priceNote: "Check-up Rp 300.000; with fluoride varnish Rp 550.000; fissure sealants Rp 300.000 per tooth; children's fillings up to Rp 900.000.",
		bookingMinutes: 30,
		bookingLabel: "30 minute appointment",
		aftercare: [
			"No food or drink for 30 minutes after fluoride varnish",
			"Brush twice a day with a rice-grain smear of fluoride toothpaste under 3, a pea-sized amount from 3",
			"Keep sweet drinks and snacks to mealtimes",
			"Praise your child after the visit; avoid using the dentist as a threat",
		],
		faq: [
			{
				question: "When should my child first see a dentist?",
				answer: "When the first tooth appears, or by the first birthday at the latest. Early visits catch problems while they are small and help children feel at home.",
			},
			{
				question: "Do baby teeth really need fillings?",
				answer: "Yes, when decay is active. Baby teeth hold space for adult teeth and some stay until age 12. Untreated decay can cause pain, infection and damage the adult tooth underneath.",
			},
			{
				question: "Can I stay with my child?",
				answer: "Yes. Parents are welcome in the room, and toddlers are often examined sitting on your lap.",
			},
		],
		photo: "kid-mirror",
		photoAlt: "Young girl in a lilac hoodie smiling while a dentist holds a small mirror",
		procedureType: "NoninvasiveProcedure",
	},
	{
		slug: "emergency",
		name: "Emergency dental care",
		short: "Emergency care",
		icon: "alert",
		summary:
			"Same-day appointments for severe toothache, swelling, a broken or knocked-out tooth, and lost fillings or crowns. Call our emergency line or book the first free slot.",
		intro: [
			"Dental pain rarely picks a convenient day. Both clinics keep short appointments free every day for emergencies, and our emergency line is answered from 07:00 to 22:00, including Sundays at Kemang.",
			"The first goal is to get you out of pain and stop any infection from spreading. That might mean opening and dressing a tooth, smoothing a broken edge, replacing a lost filling or re-cementing a crown. We then explain the longer-term options, with prices, before doing anything more.",
		],
		whoFor: [
			"Severe or throbbing toothache that painkillers do not settle",
			"Swelling of the gum, face or jaw",
			"A broken, cracked or knocked-out tooth",
			"A lost filling or crown, or a broken brace wire that cuts your cheek",
		],
		steps: [
			{ title: "Call or book", text: "Call the emergency line or book the earliest emergency slot online." },
			{ title: "Triage", text: "A nurse asks a few questions so the right dentist is ready." },
			{ title: "Assessment", text: "Examination and an X-ray to find the cause." },
			{ title: "Pain relief", text: "Treatment to relieve pain and control infection on the same day." },
			{ title: "Follow-up plan", text: "Options and prices for the permanent fix, in writing." },
		],
		duration: "30 to 60 minutes",
		visits: "1 visit, often a follow-up",
		priceFrom: 400000,
		priceTo: 1500000,
		priceUnit: "per visit",
		priceNote: "Emergency assessment and X-ray Rp 400.000; most same-day treatment up to Rp 1.500.000. Longer treatment is quoted first.",
		bookingMinutes: 30,
		bookingLabel: "30 minute emergency slot",
		aftercare: [
			"Take pain relief exactly as recommended; do not place aspirin on the gum",
			"Use a cold compress on the outside of the cheek for swelling, 15 minutes on and off",
			"Chew on the other side until the tooth is permanently fixed",
			"Go to a hospital emergency department if swelling spreads to the eye or neck, or you have trouble breathing or swallowing",
		],
		faq: [
			{
				question: "What counts as a dental emergency?",
				answer: "Severe pain, swelling, bleeding that will not stop, a knocked-out adult tooth and injuries to the mouth. A small chip without pain can usually wait for a normal appointment.",
			},
			{
				question: "My adult tooth was knocked out. What do I do?",
				answer: "Hold it by the crown, not the root. Rinse it briefly in milk if dirty, push it back into the socket if you can, or keep it in milk, and come in within 60 minutes. Call us on the way.",
			},
			{
				question: "Do you see emergencies on Sundays?",
				answer: "Yes, Rekah Dental Kemang is open 09:00 to 14:00 on Sundays with emergency slots. Dago is closed on Sundays; call the emergency line for advice.",
			},
		],
		photo: "xray-tablet",
		photoAlt: "Dentist in grey scrubs reviewing a dental X-ray on a tablet",
		procedureType: "NoninvasiveProcedure",
	},
];

/** A general consultation is offered in the booking wizard for people who are not sure what they need. */
export const CONSULTATION = {
	slug: "consultation",
	name: "General consultation",
	short: "Not sure yet",
	summary: "Tell us what is bothering you and a general dentist will examine and advise.",
	priceFrom: 250000,
	bookingMinutes: 30,
	bookingLabel: "30 minute consultation",
} as const;

export function getTreatment(slug: string): Treatment | undefined {
	return TREATMENTS.find((treatment) => treatment.slug === slug);
}
