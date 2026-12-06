/** JSON-LD nodes specific to Arunika: the residence (ApartmentComplex), each unit type (Apartment with an Offer) and landmarks (Place). */
import { absoluteUrl, type JsonLdNode, nodeId } from "@showcase/seo";
import type { ImageMetadata } from "astro";
import { FACILITIES, type Place } from "../data/content";
import { SITE } from "../data/site";
import { countByStatus, priceFrom, typeCount, UNIT_TYPES, UNITS, type UnitType } from "../data/units";

export const RESIDENCE_ID = nodeId("/", "residence");

export function residenceNode(image?: ImageMetadata): JsonLdNode {
	const counts = countByStatus();
	return {
		"@type": "ApartmentComplex",
		"@id": RESIDENCE_ID,
		name: SITE.name,
		url: absoluteUrl("/"),
		description: SITE.description,
		image: image ? absoluteUrl(image.src) : undefined,
		address: { "@type": "PostalAddress", addressCountry: "ID", ...SITE.address },
		geo: { "@type": "GeoCoordinates", latitude: SITE.geo.latitude, longitude: SITE.geo.longitude },
		numberOfAccommodationUnits: { "@type": "QuantitativeValue", value: UNITS.length },
		numberOfAvailableAccommodationUnits: { "@type": "QuantitativeValue", value: counts.available },
		numberOfBedrooms: UNIT_TYPES.reduce((sum, type) => sum + type.bedrooms * typeCount(type.code), 0),
		petsAllowed: "Small pets allowed under the building rules",
		tourBookingPage: absoluteUrl("/visit/"),
		amenityFeature: FACILITIES.map((facility) => ({ "@type": "LocationFeatureSpecification", name: facility.name, value: true })),
		containsPlace: UNIT_TYPES.map((type) => ({ "@id": apartmentId(type) })),
	};
}

export function apartmentId(type: UnitType): string {
	return nodeId("/residences/", type.slug);
}

export function apartmentNode(type: UnitType, image?: ImageMetadata): JsonLdNode {
	const units = UNITS.filter((unit) => unit.type === type.code);
	const available = units.filter((unit) => unit.status === "available").length;
	return {
		"@type": ["Apartment", "Product"],
		"@id": apartmentId(type),
		name: `${type.name} ${type.label}, ${SITE.name}`,
		description: type.summary,
		url: absoluteUrl(`/residences/#${type.slug}`),
		image: image ? absoluteUrl(image.src) : undefined,
		floorSize: { "@type": "QuantitativeValue", value: type.size, unitCode: "MTK", unitText: "m2" },
		numberOfRooms: type.bedrooms + 1,
		numberOfBedrooms: type.bedrooms,
		numberOfBathroomsTotal: type.bathrooms,
		occupancy: { "@type": "QuantitativeValue", maxValue: type.bedrooms * 2 },
		containedInPlace: { "@id": RESIDENCE_ID },
		brand: { "@type": "Brand", name: SITE.name },
		offers: {
			"@type": "Offer",
			price: String(priceFrom(type.code)),
			priceCurrency: "IDR",
			priceSpecification: { "@type": "UnitPriceSpecification", price: priceFrom(type.code), priceCurrency: "IDR", valueAddedTaxIncluded: true },
			availability: available ? "https://schema.org/PreOrder" : "https://schema.org/SoldOut",
			availabilityStarts: SITE.launch,
			priceValidUntil: "2027-06-30",
			seller: { "@id": nodeId("/", "organization") },
			url: absoluteUrl(`/availability/?type=${type.code}`),
		},
	};
}

export function placeNode(place: Place): JsonLdNode {
	return {
		"@type": "Place",
		"@id": nodeId("/location/", place.id),
		name: place.name,
		description: `${place.note}. About ${place.minutes} minutes ${place.mode === "walk" ? "on foot" : "by car"} (${place.km} km) from ${SITE.name}.`,
		containedInPlace: { "@type": "AdministrativeArea", name: "Greater Jakarta" },
	};
}
