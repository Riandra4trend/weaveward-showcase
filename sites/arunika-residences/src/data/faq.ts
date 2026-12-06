/** FAQ answers in plain language. Tax and legal points are general explanations, not advice for a specific purchase. */

export interface FaqItem {
	question: string;
	answer: string;
}

export interface FaqGroup {
	id: string;
	title: string;
	items: FaqItem[];
}

export const FAQ_GROUPS: FaqGroup[] = [
	{
		id: "buying",
		title: "Buying step by step",
		items: [
			{
				question: "What are the steps to buy a residence at Arunika?",
				answer:
					"1. Choose a unit in the unit finder or at the marketing gallery. 2. Pay the booking fee of Rp 25.000.000 (Rp 100.000.000 for a penthouse) to hold it for 14 days. 3. Choose a payment plan and sign the order letter (SPR). 4. Make the first payment or down payment. 5. Sign the binding sale and purchase agreement (PPJB) before a notary. 6. Pay the remaining instalments or complete your KPR. 7. Inspect and receive the keys at handover in Q4 2028. 8. Sign the deed of sale (AJB) and receive the strata title certificate (SHMSRS) once it is issued.",
			},
			{
				question: "How long does the booking fee hold a unit, and is it refundable?",
				answer:
					"The booking fee holds the unit for 14 days and is deducted from your first payment. It is refunded in full if a bank declines your mortgage application in writing within those 14 days. If you change your mind for any other reason, it is not refunded.",
			},
			{
				question: "Which documents do I need?",
				answer:
					"For an individual: KTP, NPWP, Kartu Keluarga and, if married, the marriage certificate. For a KPR the bank will also ask for 3 months of payslips or 6 months of bank statements for business owners. Company purchases need the deed of establishment, its amendments, NIB and the directors' KTP.",
			},
			{
				question: "Can foreigners buy a residence?",
				answer:
					"Foreign individuals with a valid stay permit can generally own an apartment in Indonesia under a right of use (Hak Pakai) above a minimum price set per province. Rules change, so we ask foreign buyers to confirm eligibility with our notary before booking.",
			},
		],
	},
	{
		id: "taxes",
		title: "Prices, PPN and BPHTB",
		items: [
			{
				question: "Do the prices include PPN?",
				answer:
					"Yes. Every price on this site includes 11 percent PPN (value added tax), which applies to new property bought from a developer. The government has at times borne part of the PPN on new homes through the PPN DTP incentive. Eligibility depends on the rules in force when the unit is handed over, so our prices assume full PPN; if an incentive applies at handover, the saving goes to the buyer.",
			},
			{
				question: "What is BPHTB and how much is it?",
				answer:
					"BPHTB is the land and building acquisition duty paid by the buyer to the city. It is generally 5 percent of the transaction value minus a tax-free allowance (NPOPTKP) set by each region, commonly Rp 80.000.000 in Tangerang Selatan. On a Rp 2.450.000.000 residence that works out to about Rp 118.500.000. It is paid when the deed of sale (AJB) is signed. Your notary confirms the exact figure.",
			},
			{
				question: "What other costs should I budget for?",
				answer:
					"Notary and AJB fees, strata title registration, and, with a KPR, the bank's appraisal, provision, administration and insurance fees, typically 3 to 5 percent of the loan in total. After handover there is a monthly service charge (IPL), estimated at Rp 24.000 per m2 per month plus a sinking fund, and electricity and water by meter.",
			},
		],
	},
	{
		id: "legal",
		title: "Legal status, explained simply",
		items: [
			{
				question: "What is the legal status of an off-plan residence?",
				answer:
					"While the tower is being built you sign a PPJB, a binding sale and purchase agreement before a notary that sets the unit, price, payment schedule, handover date and penalties for both sides. After the building is finished and certified, the strata deed is registered and each unit receives its own strata title certificate (SHMSRS). You then sign the AJB and the certificate is put in your name.",
			},
			{
				question: "Which permits does the project have?",
				answer:
					"A real project of this kind needs a land title in the developer's name, a building approval (PBG) and later a certificate of occupancy (SLF). On this concept site those documents are not shown because the developer is fictional; a real launch would list each document number and let buyers inspect copies at the gallery.",
			},
			{
				question: "What happens if handover is late?",
				answer:
					"The PPJB sets a handover date and a late-delivery penalty paid by the developer, usually a small percentage of the amount you have paid for each month of delay, up to a cap. Read this clause with your notary before signing.",
			},
		],
	},
	{
		id: "kpr",
		title: "KPR and payment plans",
		items: [
			{
				question: "Can I use a KPR for a unit that is not built yet?",
				answer:
					"Yes, through a KPR inden. You pay a 20 percent down payment over 6 months and the bank pays the rest to the developer in stages tied to construction progress, guaranteed by the developer until the unit is handed over. Approval, rates and tenor are decided by each bank.",
			},
			{
				question: "Which payment plans are available?",
				answer:
					"Cash keras (full payment within 30 days, 8 percent off), cash bertahap over 12 months (5 percent off) or 24 months (2 percent off), all interest-free, or a KPR inden with a 20 percent down payment.",
			},
			{
				question: "How accurate is the KPR calculator?",
				answer:
					"It uses the standard annuity formula with a fixed rate for the first years and a floating rate after. Banks price differently, add fees and insurance, and floating rates move, so treat the result as an estimate and ask the bank for an official simulation.",
			},
		],
	},
	{
		id: "handover",
		title: "Handover and after",
		items: [
			{
				question: "When is handover?",
				answer:
					"Handover is planned for Q4 2028, after the certificate of occupancy is issued. The construction timeline on the progress page is updated on the 6th of every month.",
			},
			{
				question: "What happens at handover?",
				answer:
					"You inspect the residence with our team and list any defects. We fix listed items within 30 days, and a 180 day defects period covers anything that appears later. Then you receive the keys, access cards and the residence manual.",
			},
			{
				question: "In what condition is a residence handed over?",
				answer:
					"Semi-furnished: kitchen cabinets, stone counter, induction hob, oven and hood, wardrobes in every bedroom, sanitary ware, split air conditioning in every room, curtains and lighting. Loose furniture is not included.",
			},
		],
	},
];

export const ALL_FAQ: FaqItem[] = FAQ_GROUPS.flatMap((group) => group.items);
