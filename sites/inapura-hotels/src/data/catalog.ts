/** Server-side helpers that join hotels, destinations, prices and photos. */
import { getImage } from "astro:assets";
import { haversineKm } from "../lib/geo";
import { DEFAULT_CHECK_IN, DEFAULT_CHECK_OUT, quote, ratePlans } from "../lib/pricing";
import { areaOf, DESTINATIONS, destination } from "./destinations";
import { HOTELS } from "./hotels";
import { photo } from "./photos";
import type { Hotel, PhotoKey, RegionSlug } from "./types";

export { DESTINATIONS, HOTELS, destination, areaOf };

export function hotelBySlug(slug: string): Hotel {
	const hotel = HOTELS.find((candidate) => candidate.slug === slug);
	if (!hotel) throw new Error(`Unknown hotel ${slug}`);
	return hotel;
}

export function hotelsIn(region: RegionSlug): Hotel[] {
	return HOTELS.filter((hotel) => hotel.region === region);
}

/** Cheapest all-in price for one room, two adults, on the default dates. */
export function fromPrice(hotel: Hotel): { perNight: number; total: number; nights: number; roomId: string } {
	const cheapest = [...hotel.rooms].sort((a, b) => a.baseRate - b.baseRate)[0]!;
	const plan = ratePlans(hotel)[0]!;
	const result = quote({ hotel, baseRate: cheapest.baseRate, plan, checkIn: DEFAULT_CHECK_IN, checkOut: DEFAULT_CHECK_OUT, rooms: 1, adults: 2, children: 0 });
	return { perNight: result.perNight, total: result.total, nights: result.nights, roomId: cheapest.id };
}

export function distanceKm(hotel: Hotel): number {
	const ref = destination(hotel.region).reference;
	return Math.round(haversineKm(hotel, ref) * 10) / 10;
}

export function regionLowest(region: RegionSlug): number {
	return Math.min(...hotelsIn(region).map((hotel) => fromPrice(hotel).perNight));
}

export async function imageUrl(key: PhotoKey, width: number): Promise<string> {
	const image = await getImage({ src: photo(key), width, format: "webp", quality: 72 });
	return image.src;
}

/** The compact shape the browser scripts read from `#inapura-data`. */
export interface ClientHotel {
	slug: string;
	name: string;
	type: string;
	stars: number;
	region: RegionSlug;
	regionName: string;
	area: string;
	areaName: string;
	tz: "WIB" | "WITA";
	lat: number;
	lng: number;
	reference: string;
	distanceKm: number;
	rating: number;
	reviewCount: number;
	scores: Hotel["scores"];
	amenities: string[];
	photo: string;
	photoAlt: string;
	breakfastPerPerson: number;
	breakfastIncluded: boolean;
	payAtHotel: boolean;
	saverDiscount: number;
	cancellation: Hotel["cancellation"];
	checkIn: string;
	checkOut: string;
	rooms: {
		id: string;
		name: string;
		bed: string;
		sizeM2: number;
		maxGuests: number;
		view: string;
		baseRate: number;
		roomsLeft?: number;
		photo: string;
		photoAlt: string;
	}[];
}

let cache: Promise<ClientHotel[]> | undefined;

export function clientHotels(): Promise<ClientHotel[]> {
	cache ??= Promise.all(
		HOTELS.map(async (hotel) => {
			const region = destination(hotel.region);
			return {
				slug: hotel.slug,
				name: hotel.name,
				type: hotel.type,
				stars: hotel.stars,
				region: hotel.region,
				regionName: region.name,
				area: hotel.area,
				areaName: areaOf(hotel.region, hotel.area).name,
				tz: region.timezone,
				lat: hotel.lat,
				lng: hotel.lng,
				reference: region.reference.name,
				distanceKm: distanceKm(hotel),
				rating: hotel.rating,
				reviewCount: hotel.reviewCount,
				scores: hotel.scores,
				amenities: hotel.amenities,
				photo: await imageUrl(hotel.photos[0]!.key, 640),
				photoAlt: hotel.photos[0]!.alt,
				breakfastPerPerson: hotel.breakfastPerPerson,
				breakfastIncluded: hotel.breakfastIncluded,
				payAtHotel: hotel.payAtHotel,
				saverDiscount: hotel.saverDiscount,
				cancellation: hotel.cancellation,
				checkIn: hotel.checkIn,
				checkOut: hotel.checkOut,
				rooms: await Promise.all(
					hotel.rooms.map(async (room) => ({
						id: room.id,
						name: room.name,
						bed: room.bed,
						sizeM2: room.sizeM2,
						maxGuests: room.maxGuests,
						view: room.view,
						baseRate: room.baseRate,
						roomsLeft: room.roomsLeft,
						photo: await imageUrl(room.photo.key, 480),
						photoAlt: room.photo.alt,
					})),
				),
			};
		}),
	);
	return cache;
}

/** Everything the destination search box can suggest. */
export function searchSuggestions(): { label: string; sub: string; kind: "region" | "area" | "hotel"; region: RegionSlug; area?: string; hotel?: string; count: number }[] {
	const regions = DESTINATIONS.map((dest) => ({
		label: dest.name,
		sub: `${dest.province}, ${dest.island}`,
		kind: "region" as const,
		region: dest.slug,
		count: hotelsIn(dest.slug).length,
	}));
	const areas = DESTINATIONS.flatMap((dest) =>
		dest.areas.map((area) => ({
			label: area.name,
			sub: dest.name,
			kind: "area" as const,
			region: dest.slug,
			area: area.slug,
			count: HOTELS.filter((hotel) => hotel.region === dest.slug && hotel.area === area.slug).length,
		})),
	).filter((area) => area.count > 0);
	const hotels = HOTELS.map((hotel) => ({
		label: hotel.name,
		sub: `${areaOf(hotel.region, hotel.area).name}, ${destination(hotel.region).name}`,
		kind: "hotel" as const,
		region: hotel.region,
		area: hotel.area,
		hotel: hotel.slug,
		count: 1,
	}));
	return [...regions, ...areas, ...hotels];
}
