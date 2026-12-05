/** Patient guides. General information only, written by the fictional Rekah team. */
export interface ArticleSection {
	heading: string;
	paragraphs: string[];
	list?: string[];
	ordered?: boolean;
}

export interface Article {
	slug: string;
	title: string;
	shortTitle: string;
	summary: string;
	author: string;
	published: string;
	updated: string;
	readMinutes: number;
	photo: string;
	photoAlt: string;
	topic: string;
	keyPoints: string[];
	sections: ArticleSection[];
	related: string[];
}

export const ARTICLES: Article[] = [
	{
		slug: "dental-emergency-first-steps",
		title: "Dental emergency: what to do in the first hour",
		shortTitle: "Dental emergency first steps",
		summary:
			"A knocked-out tooth, a broken crown or a swollen face: practical first steps for the most common dental emergencies, and when to go to hospital instead.",
		author: "arif-wicaksono",
		published: "2026-09-14",
		updated: "2026-11-20",
		readMinutes: 6,
		photo: "toothache",
		photoAlt: "Woman holding a cold compress against her cheek to ease toothache",
		topic: "Emergencies",
		keyPoints: [
			"A knocked-out adult tooth has the best chance if it is back in the socket within 60 minutes",
			"Keep a knocked-out tooth in milk or saliva, never in water or a tissue",
			"Swelling that spreads to the eye, neck or floor of the mouth needs a hospital emergency department",
			"Cold compresses on the outside of the cheek help; heat and aspirin on the gum do not",
		],
		sections: [
			{
				heading: "First, decide where to go",
				paragraphs: [
					"Most dental emergencies are painful but not dangerous, and a dentist is the right place for them. A few situations need a hospital emergency department (IGD) straight away, because they can affect breathing or point to a serious injury.",
				],
				list: [
					"Swelling that spreads towards the eye, down the neck or under the tongue",
					"Difficulty breathing, swallowing or opening your mouth",
					"A high fever with facial swelling",
					"Heavy bleeding that does not slow after 15 minutes of firm pressure",
					"A blow to the head or jaw with dizziness, vomiting or a jaw that will not close",
				],
			},
			{
				heading: "A knocked-out adult tooth",
				paragraphs: [
					"This is the one dental emergency where minutes matter. A tooth that is back in its socket within an hour has a real chance of reattaching. Baby teeth should not be put back; bring the child in so we can check the area.",
				],
				list: [
					"Pick the tooth up by the crown, the white part you normally see, and never touch the root",
					"If it is dirty, rinse it for a few seconds in milk or cool running water; do not scrub it",
					"Push it gently back into the socket and bite on a clean cloth to hold it",
					"If you cannot put it back, keep it in a small container of milk, or inside your cheek if you are an adult",
					"Call our emergency line and come straight in",
				],
				ordered: true,
			},
			{
				heading: "Toothache and swelling",
				paragraphs: [
					"Throbbing pain that keeps you awake usually means the nerve inside the tooth is inflamed or infected. Painkillers can take the edge off while you arrange an appointment, but they do not treat the cause.",
					"Rinse with warm salt water, take paracetamol or ibuprofen as directed on the pack if they are safe for you, and use a cold compress on the outside of the cheek for 15 minutes at a time. Do not put aspirin or a hot compress on the area; aspirin burns the gum and heat can spread infection.",
				],
			},
			{
				heading: "A broken tooth, filling or crown",
				paragraphs: [
					"Rinse your mouth and keep any pieces. A sharp edge can be covered with sugar-free chewing gum or orthodontic wax until you see us. A crown that comes off whole can often be re-cemented the same day, so bring it with you in a clean container. Do not glue it back with household glue.",
				],
			},
			{
				heading: "Braces problems",
				paragraphs: [
					"A loose bracket or a wire poking your cheek is uncomfortable rather than urgent. Push the wire flat with the eraser end of a pencil or cover it with orthodontic wax, and call us to arrange a repair within a few days.",
				],
			},
			{
				heading: "How Rekah handles emergencies",
				paragraphs: [
					"Both clinics keep short appointments free every day for emergencies, and the emergency line +62 21 0451 2911 is answered from 07:00 to 22:00. An emergency assessment with an X-ray costs Rp 400.000, and we always explain and price any further treatment before we start.",
				],
			},
		],
		related: ["emergency", "root-canal"],
	},
	{
		slug: "braces-vs-clear-aligners",
		title: "Braces or clear aligners: an honest comparison",
		shortTitle: "Braces vs clear aligners",
		summary:
			"How fixed braces and clear aligners differ in cost, comfort, speed and the discipline they demand, and which cases suit each one.",
		author: "nadia-rahmawati",
		published: "2026-10-02",
		updated: "2026-11-28",
		readMinutes: 7,
		photo: "aligner",
		photoAlt: "Woman holding a clear aligner up to her smile",
		topic: "Orthodontics",
		keyPoints: [
			"Both work well for mild to moderate crowding and gaps",
			"Aligners only work if worn 22 hours a day; braces work whether you remember or not",
			"Metal braces start from Rp 12.000.000, clear aligners from Rp 35.000.000 at Rekah",
			"Everyone needs retainers afterwards, whichever option they choose",
		],
		sections: [
			{
				heading: "How they move teeth",
				paragraphs: [
					"Braces use brackets bonded to each tooth and a wire that is adjusted every four to eight weeks. The wire applies steady pressure that slowly moves the teeth through the bone.",
					"Clear aligners are a series of thin, removable plastic trays made from a 3D scan. Each set is slightly different from the last, and you switch to a new set every one to two weeks. Small tooth-coloured bumps called attachments are often bonded to some teeth so the trays can grip.",
				],
			},
			{
				heading: "Side by side",
				paragraphs: [
					"The table in our clinic is longer, but these are the differences most patients care about.",
				],
				list: [
					"Appearance: metal braces are visible, ceramic braces less so, aligners are nearly invisible",
					"Eating: with braces you avoid hard and sticky food; aligners come out to eat",
					"Cleaning: braces need extra time with interdental brushes; aligners let you brush normally",
					"Discipline: aligners must be worn 22 hours a day; braces need no willpower",
					"Visits: braces every four to eight weeks; aligners every six to ten weeks",
					"Price at Rekah: metal braces from Rp 12.000.000, ceramic from Rp 18.000.000, aligners Rp 35.000.000 to Rp 75.000.000",
				],
			},
			{
				heading: "When braces are the better choice",
				paragraphs: [
					"Fixed braces are more predictable for severe crowding, large bite corrections, rotated canines and teeth that need to move vertically. They are also often the better choice for younger teenagers, simply because nobody has to remember to put them in.",
				],
			},
			{
				heading: "When aligners are the better choice",
				paragraphs: [
					"Aligners suit adults with mild to moderate crowding or gaps, people who speak in public or on camera a lot, and those who play contact sports or wind instruments. They are a good fit if you are organised and comfortable with a routine of taking trays out for every meal and snack.",
				],
			},
			{
				heading: "What about cost and instalments?",
				paragraphs: [
					"At Rekah, orthodontic treatment can be paid in 0 percent instalments over 3, 6 or 12 months with credit cards from participating banks, or in a monthly clinic plan that follows your adjustment visits. The quote includes retainers and all planned visits, so the number you see is the number you pay.",
				],
			},
			{
				heading: "Retainers are not optional",
				paragraphs: [
					"Teeth tend to drift back towards where they started, especially in the first year. Most of our patients get a thin fixed wire behind the front teeth and a removable retainer to wear at night. Wearing them is what protects the money and time you spent.",
				],
			},
		],
		related: ["orthodontics"],
	},
	{
		slug: "childrens-first-dental-visit",
		title: "Your child's first dental visit: a parent's guide",
		shortTitle: "Children's first dental visit",
		summary:
			"When to book, what happens in the room, and simple things parents can do at home so a first visit to the dentist feels safe and even fun.",
		author: "putri-maharani",
		published: "2026-08-21",
		updated: "2026-11-12",
		readMinutes: 5,
		photo: "kid-smile",
		photoAlt: "Smiling young girl in a lilac hoodie sitting in a blue dental chair",
		topic: "Children",
		keyPoints: [
			"Book the first visit when the first tooth appears, or by the first birthday",
			"Morning appointments after a nap work best for toddlers",
			"Talk about the visit simply and positively; avoid words like hurt or needle",
			"Parents can stay in the room, and toddlers often sit on a parent's lap",
		],
		sections: [
			{
				heading: "When to book",
				paragraphs: [
					"We recommend the first visit when the first tooth comes through, usually around six months, and no later than the first birthday. Early visits are short and gentle. They let us spot early decay, which can start as soon as teeth appear, and they let your child get used to the room before there is ever a problem.",
				],
			},
			{
				heading: "Before the visit",
				paragraphs: [
					"Choose a time when your child is usually rested and fed, often mid-morning for toddlers. Read a picture book about visiting the dentist, or play dentist at home by counting each other's teeth with a spoon.",
				],
				list: [
					"Keep your words simple and positive: the dentist will count your teeth and check they are strong",
					"Avoid promising that nothing will hurt, which plants the idea that it might",
					"Bring a favourite toy and the child's health book or vaccination record",
					"Tell us about any medicines, allergies or special needs when you book",
				],
			},
			{
				heading: "What happens in the room",
				paragraphs: [
					"Our children's dentist uses tell, show, do. We tell your child what we are going to do, show the mirror or the water spray on a finger, and only then do it. Toddlers are often examined knee to knee, lying back on a parent's lap with their head on the dentist's knees.",
					"A typical first visit includes counting the teeth, a gentle look at the gums, a quick polish if the child is happy, and fluoride varnish if decay risk is high. The whole thing takes 20 to 30 minutes.",
				],
			},
			{
				heading: "Habits that matter more than the visit",
				paragraphs: [
					"What happens at home between visits decides most of a child's dental health.",
				],
				list: [
					"Brush twice a day with fluoride toothpaste: a rice-grain smear under 3, a pea-sized amount from 3",
					"Help with brushing until about age 8; children cannot reach every surface before then",
					"No bottles of milk or sweet drinks in bed once teeth appear",
					"Keep sweet snacks and drinks to mealtimes rather than grazing through the day",
				],
			},
			{
				heading: "If your child is anxious",
				paragraphs: [
					"Some children need two or three short visits before they are ready for a full check-up, and that is fine. Tell us when you book and we will allow extra time. Praise your child afterwards for being brave, whatever happened, and never use the dentist as a threat.",
				],
			},
		],
		related: ["childrens-dentistry", "checkup-scaling"],
	},
];

export function getArticle(slug: string): Article | undefined {
	return ARTICLES.find((article) => article.slug === slug);
}

export const GENERAL_INFO_NOTE =
	"This guide is general information, not a diagnosis or a substitute for an examination. If you are in pain or worried, call a dentist; in a medical emergency, go to the nearest hospital emergency department.";
