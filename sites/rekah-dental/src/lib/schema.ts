/** JSON-LD builders for Rekah's own entities, layered on @showcase/seo. */
import { absoluteUrl, type JsonLdNode, nodeId, postalAddress } from "@showcase/seo";
import { CLINICS, type Clinic, DAY_NAMES } from "../data/clinics";
import type { Article } from "../data/articles";
import { type Dentist, dentistClinics, getDentist } from "../data/dentists";
import { SITE } from "../data/site";
import { TREATMENTS, type Treatment } from "../data/treatments";

export const ORG_ID = nodeId("/", "organization");
export const clinicId = (slug: string) => nodeId(`/clinics/${slug}/`, "clinic");
export const personId = (slug: string) => nodeId(`/dentists/${slug}/`, "person");
export const procedureId = (slug: string) => nodeId(`/treatments/${slug}/`, "procedure");

function openingHours(clinic: Clinic): JsonLdNode[] {
	const groups = new Map<string, string[]>();
	for (const hours of clinic.hours) {
		const key = `${hours.open}-${hours.close}`;
		groups.set(key, [...(groups.get(key) ?? []), `https://schema.org/${DAY_NAMES[hours.day]}`]);
	}
	return [...groups.entries()].map(([key, days]) => {
		const [opens, closes] = key.split("-");
		return { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes };
	});
}

/** One Dentist node per clinic, with hours, geo and the services offered there. */
export function clinicNode(clinic: Clinic, image?: string): JsonLdNode {
	return {
		"@type": "Dentist",
		"@id": clinicId(clinic.slug),
		name: clinic.name,
		url: absoluteUrl(`/clinics/${clinic.slug}/`),
		...(image ? { image: absoluteUrl(image) } : {}),
		telephone: clinic.telephone,
		email: clinic.email,
		address: postalAddress(clinic.address),
		geo: { "@type": "GeoCoordinates", latitude: clinic.geo.latitude, longitude: clinic.geo.longitude },
		openingHoursSpecification: openingHours(clinic),
		medicalSpecialty: "https://schema.org/Dentistry",
		priceRange: "Rp 250.000 to Rp 75.000.000",
		currenciesAccepted: "IDR",
		paymentAccepted: "Cash, debit card, credit card, QRIS, bank transfer",
		isAcceptingNewPatients: true,
		parentOrganization: { "@id": ORG_ID },
		availableService: TREATMENTS.map((treatment) => ({
			"@type": "MedicalProcedure",
			"@id": procedureId(treatment.slug),
			name: treatment.name,
			url: absoluteUrl(`/treatments/${treatment.slug}/`),
		})),
	};
}

export const allClinicNodes = (): JsonLdNode[] => CLINICS.map((clinic) => clinicNode(clinic));

/** Extra fields for the layout's group-level Dentist node. */
export const organizationExtra: JsonLdNode = {
	medicalSpecialty: "https://schema.org/Dentistry",
	foundingDate: String(SITE.founded),
	subOrganization: CLINICS.map((clinic) => ({ "@id": clinicId(clinic.slug) })),
	contactPoint: [
		{ "@type": "ContactPoint", contactType: "customer service", telephone: SITE.telephone, email: SITE.email, availableLanguage: ["id", "en"] },
		{ "@type": "ContactPoint", contactType: "emergency", telephone: SITE.emergencyPhone, hoursAvailable: "Mo-Su 07:00-22:00" },
	],
};

export function personNode(dentist: Dentist, image?: string): JsonLdNode {
	return {
		"@type": "Person",
		"@id": personId(dentist.slug),
		name: dentist.name,
		honorificPrefix: "drg.",
		jobTitle: dentist.role,
		description: dentist.summary,
		url: absoluteUrl(`/dentists/${dentist.slug}/`),
		...(image ? { image: absoluteUrl(image) } : {}),
		knowsLanguage: dentist.languages,
		knowsAbout: dentist.focusAreas,
		worksFor: dentistClinics(dentist).map((slug) => ({ "@id": clinicId(slug) })),
	};
}

/** MedicalProcedure plus an Offer carrying the price range as a PriceSpecification. */
export function procedureNodes(treatment: Treatment, image?: string): JsonLdNode[] {
	const offerId = nodeId(`/treatments/${treatment.slug}/`, "offer");
	return [
		{
			"@type": "MedicalProcedure",
			"@id": procedureId(treatment.slug),
			name: treatment.name,
			description: treatment.summary,
			url: absoluteUrl(`/treatments/${treatment.slug}/`),
			...(image ? { image: absoluteUrl(image) } : {}),
			procedureType: `https://schema.org/${treatment.procedureType}`,
			bodyLocation: "Teeth and gums",
			howPerformed: treatment.steps.map((step) => `${step.title}: ${step.text}`).join(" "),
			followup: treatment.aftercare.join(". "),
			medicineSystem: "https://schema.org/WesternConventional",
			relevantSpecialty: "https://schema.org/Dentistry",
		},
		{
			"@type": "Offer",
			"@id": offerId,
			name: `${treatment.name} at Rekah Dental`,
			url: absoluteUrl(`/treatments/${treatment.slug}/`),
			itemOffered: { "@id": procedureId(treatment.slug) },
			offeredBy: { "@id": ORG_ID },
			availableAtOrFrom: CLINICS.map((clinic) => ({ "@id": clinicId(clinic.slug) })),
			priceCurrency: "IDR",
			priceSpecification: {
				"@type": "PriceSpecification",
				minPrice: treatment.priceFrom,
				maxPrice: treatment.priceTo,
				priceCurrency: "IDR",
				description: treatment.priceNote,
			},
		},
	];
}

export function articleNode(article: Article, image: string): JsonLdNode {
	const author = getDentist(article.author);
	const path = `/resources/${article.slug}/`;
	return {
		"@type": "Article",
		"@id": nodeId(path, "article"),
		headline: article.title,
		description: article.summary,
		image: absoluteUrl(image),
		datePublished: article.published,
		dateModified: article.updated,
		inLanguage: "en-ID",
		articleSection: article.topic,
		author: author ? { "@type": "Person", "@id": personId(author.slug), name: author.name, url: absoluteUrl(`/dentists/${author.slug}/`) } : undefined,
		publisher: { "@id": ORG_ID },
		mainEntityOfPage: { "@id": nodeId(path, "webpage") },
	};
}
