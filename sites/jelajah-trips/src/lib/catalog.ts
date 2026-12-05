import { href } from "@showcase/seo";
import { getImage } from "astro:assets";
import { destination } from "../data/destinations";
import { EXPERIENCES } from "../data/experiences";
import { operator } from "../data/operators";
import { alt, photo } from "../data/photos";
import type { ClientTrip } from "./client-trip";

/** Builds the browser catalogue once per page, with a 720 px WebP card image for each trip. */
export async function clientTrips(): Promise<ClientTrip[]> {
	return Promise.all(
		EXPERIENCES.map(async (item) => {
			const place = destination(item.destination);
			const team = operator(item.operator);
			const cover = item.images[0];
			const first = item.itinerary[0];
			const last = item.itinerary[item.itinerary.length - 1];
			if (!cover || !first || !last) throw new Error(`${item.slug} needs images and an itinerary`);
			const image = await getImage({ src: photo(cover), width: 720, format: "webp" });
			return {
				slug: item.slug,
				title: item.title,
				url: href(`/experiences/${item.slug}/`),
				image: image.src,
				imageAlt: alt(cover),
				destination: place.slug,
				destinationName: place.name,
				tz: place.tz,
				lat: place.lat,
				lng: place.lng,
				transferHours: place.transferHours,
				rating: item.rating,
				reviewCount: item.reviewCount,
				durationHours: item.durationHours,
				durationLabel: item.durationLabel,
				days: item.days,
				slots: item.slots,
				capacity: item.capacity,
				price: item.price,
				closedWeekdays: item.closedWeekdays,
				closedMonths: item.closedMonths,
				group: item.group,
				minAge: item.minAge,
				freeCancelHours: item.freeCancelHours,
				halfRefundHours: item.halfRefundHours,
				pickup: item.pickup,
				meetingPoint: { name: item.meetingPoint.name, address: item.meetingPoint.address, note: item.meetingPoint.note },
				addOns: item.addOns,
				operatorName: team.name,
				operatorEmail: team.email,
				bring: item.bring,
				start: { lat: first.lat, lng: first.lng, name: first.title },
				end: { lat: last.lat, lng: last.lng, name: place.name },
			};
		}),
	);
}
