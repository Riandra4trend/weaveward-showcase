/** JSON-LD builders specific to Armada: hubs, services, the organisation extras and the quote HowTo. */
import { absoluteUrl, nodeId, postalAddress, type JsonLdNode } from "@showcase/seo";
import { HUBS } from "../data/hubs";
import { SITE } from "../data/site";
import type { Hub, Service } from "../data/types";

/** Reference to the site-wide Organization node. */
export function orgRef(): JsonLdNode {
	return { "@id": nodeId("/", "organization") };
}

export function hubId(item: Hub): string {
	return nodeId("/network/", `hub-${item.code.toLowerCase()}`);
}

/** Each hub is a LocalBusiness: a staffed site with an address, hours and a phone line. */
export function hubNode(item: Hub, image?: string): JsonLdNode {
	return {
		"@type": "LocalBusiness",
		"@id": hubId(item),
		name: item.name,
		description: item.note,
		url: absoluteUrl(`/network/#hub-${item.code.toLowerCase()}`),
		telephone: item.telephone,
		email: item.email,
		...(image ? { image: absoluteUrl(image) } : {}),
		address: postalAddress({
			streetAddress: item.streetAddress,
			addressLocality: item.locality,
			addressRegion: item.region,
			postalCode: item.postalCode,
		}),
		geo: { "@type": "GeoCoordinates", latitude: item.lat, longitude: item.lon },
		openingHoursSpecification: item.openingHours.map((slot) => ({
			"@type": "OpeningHoursSpecification",
			dayOfWeek: slot.days.map((day) => `https://schema.org/${day}`),
			opens: slot.opens,
			closes: slot.closes,
		})),
		parentOrganization: orgRef(),
		currenciesAccepted: "IDR",
		paymentAccepted: "Bank transfer, virtual account, QRIS",
		priceRange: "Rp 250.000 to Rp 50.000.000 per shipment",
		makesOffer: item.services.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
	};
}

export const hubNodes = (image?: string): JsonLdNode[] => HUBS.map((item) => hubNode(item, image));

/** Extra Organization fields the layout adds on every page. */
export function organizationExtra(): JsonLdNode {
	return {
		legalName: SITE.legalName,
		foundingDate: SITE.foundingDate,
		slogan: SITE.tagline,
		areaServed: { "@type": "Country", name: "Indonesia" },
		knowsAbout: ["Inter-island sea freight", "FCL and LCL shipping", "Trucking in Java", "Air cargo", "Warehousing and fulfilment", "Project cargo"],
		contactPoint: [
			{
				"@type": "ContactPoint",
				contactType: "customer service",
				telephone: SITE.telephone,
				email: SITE.email,
				areaServed: "ID",
				availableLanguage: ["Indonesian", "English"],
				hoursAvailable: {
					"@type": "OpeningHoursSpecification",
					dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => `https://schema.org/${day}`),
					opens: "07:00",
					closes: "21:00",
				},
			},
			{
				"@type": "ContactPoint",
				contactType: "sales",
				telephone: SITE.salesTelephone,
				email: SITE.salesEmail,
				areaServed: "ID",
				availableLanguage: ["Indonesian", "English"],
			},
		],
		department: HUBS.map((item) => ({ "@id": hubId(item) })),
	};
}

/** A Service with the provider and the hub cities it serves. */
export function serviceNode(item: Service, image?: string): JsonLdNode {
	return {
		"@type": "Service",
		"@id": nodeId(`/services/${item.slug}/`, "service"),
		name: item.name,
		serviceType: item.name,
		description: item.summary,
		url: absoluteUrl(`/services/${item.slug}/`),
		...(image ? { image: absoluteUrl(image) } : {}),
		provider: orgRef(),
		areaServed: [{ "@type": "Country", name: "Indonesia" }, ...HUBS.map((hub) => ({ "@type": "City", name: hub.city }))],
		availableChannel: {
			"@type": "ServiceChannel",
			serviceUrl: absoluteUrl("/quote/"),
			servicePhone: { "@type": "ContactPoint", telephone: SITE.salesTelephone, contactType: "sales" },
		},
	};
}
