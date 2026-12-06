/**
 * Sample shipments for the tracking page. Numbers, consignees and events are
 * fictional; the page lists every one of them so visitors can try tracking.
 */
import type { HubCode, ModeKey } from "./types";

export type TrackStatus = "booked" | "picked-up" | "in-transit" | "arrived" | "out-for-delivery" | "delivered" | "exception";

export interface TrackEvent {
	/** ISO timestamp with the local offset of the place it happened. */
	at: string;
	status: TrackStatus;
	title: string;
	location: string;
	detail?: string;
}

export interface Shipment {
	number: string;
	mode: ModeKey;
	service: string;
	origin: { city: string; hub: HubCode; lon: number; lat: number };
	destination: { city: string; hub: HubCode; lon: number; lat: number };
	shipper: string;
	consignee: string;
	pieces: number;
	weight: string;
	/** Container, vessel, flight or truck reference. */
	reference: string;
	eta: string;
	status: TrackStatus;
	/** Share of the route already covered, 0 to 1, for the map marker. */
	progress: number;
	/** Newest event last. */
	events: TrackEvent[];
	pod?: { receivedBy: string; role: string; at: string; pieces: string; condition: string; note: string };
	/** Plain explanation when the shipment needs attention. */
	exception?: string;
}

export const SHIPMENTS: Shipment[] = [
	{
		number: "ARM-2611-4082",
		mode: "sea-lcl",
		service: "Sea freight, LCL",
		origin: { city: "Jakarta", hub: "JKT", lon: 106.889, lat: -6.1045 },
		destination: { city: "Makassar", hub: "MKS", lon: 119.408, lat: -5.117 },
		shipper: "PT Sumber Pangan Lestari, Cikarang",
		consignee: "CV Karya Niaga Celebes, Makassar",
		pieces: 6,
		weight: "2,140 kg, 7.20 CBM",
		reference: "Container ARMU 402817 5, sailing JKT-MKS 48",
		eta: "2026-12-08",
		status: "in-transit",
		progress: 0.62,
		events: [
			{ at: "2026-11-30T09:12:00+07:00", status: "booked", title: "Booking confirmed", location: "Jakarta hub", detail: "6 pallets, packaged snacks" },
			{ at: "2026-12-01T14:40:00+07:00", status: "picked-up", title: "Picked up from shipper", location: "Cikarang, Jawa Barat", detail: "Surat jalan SJ-SPL-11873 signed" },
			{ at: "2026-12-02T08:05:00+07:00", status: "in-transit", title: "Received at CFS and measured", location: "Jakarta CFS, Tanjung Priok", detail: "7.20 CBM, 2,140 kg confirmed" },
			{ at: "2026-12-03T16:30:00+07:00", status: "in-transit", title: "Stuffed into consolidation container", location: "Jakarta CFS, Tanjung Priok", detail: "Container ARMU 402817 5, seal 0098412" },
			{ at: "2026-12-04T22:15:00+07:00", status: "in-transit", title: "Vessel departed", location: "Tanjung Priok, Jakarta" },
			{ at: "2026-12-06T07:00:00+08:00", status: "in-transit", title: "At sea, on schedule", location: "Java Sea, south of Kalimantan", detail: "Arrival at Makassar planned 7 December" },
		],
	},
	{
		number: "ARM-2611-7315",
		mode: "truck-ftl",
		service: "Trucking, FTL (Tronton wingbox)",
		origin: { city: "Cikarang", hub: "JKT", lon: 107.15, lat: -6.31 },
		destination: { city: "Surabaya", hub: "SUB", lon: 112.75, lat: -7.26 },
		shipper: "PT Griya Keramik Nusantara, Cikarang",
		consignee: "PT Bangun Jaya Material, Surabaya",
		pieces: 18,
		weight: "14,200 kg, 18 pallets",
		reference: "Truck B 9412 KXT, driver Slamet R.",
		eta: "2026-12-03",
		status: "delivered",
		progress: 1,
		events: [
			{ at: "2026-12-01T07:30:00+07:00", status: "booked", title: "Truck assigned", location: "Jakarta hub", detail: "Tronton wingbox B 9412 KXT" },
			{ at: "2026-12-01T13:10:00+07:00", status: "picked-up", title: "Loaded and departed", location: "Cikarang, Jawa Barat", detail: "18 pallets of floor tiles, load photos on file" },
			{ at: "2026-12-02T01:45:00+07:00", status: "in-transit", title: "Driver rest stop", location: "KM 379, Trans Java toll road, Brebes" },
			{ at: "2026-12-02T15:20:00+07:00", status: "in-transit", title: "Passed Semarang", location: "Semarang, Jawa Tengah" },
			{ at: "2026-12-03T06:40:00+07:00", status: "arrived", title: "Arrived at consignee", location: "Margomulyo, Surabaya" },
			{ at: "2026-12-03T09:05:00+07:00", status: "delivered", title: "Delivered", location: "Margomulyo, Surabaya", detail: "Signed by Hendra Wijaya" },
		],
		pod: {
			receivedBy: "Hendra Wijaya",
			role: "Warehouse supervisor, PT Bangun Jaya Material",
			at: "2026-12-03T09:05:00+07:00",
			pieces: "18 of 18 pallets",
			condition: "Good order, seal intact",
			note: "Signed surat jalan photo and unloading photos sent to the shipper by email",
		},
	},
	{
		number: "ARM-2612-0957",
		mode: "air",
		service: "Air cargo",
		origin: { city: "Jakarta", hub: "JKT", lon: 106.655, lat: -6.126 },
		destination: { city: "Jayapura", hub: "DJJ", lon: 140.516, lat: -2.577 },
		shipper: "PT Medika Sehat Utama, Jakarta",
		consignee: "RS Harapan Timur, Jayapura",
		pieces: 4,
		weight: "86 kg actual, 112 kg chargeable",
		reference: "SMU 126-4410 8823, flight via Makassar",
		eta: "2026-12-06",
		status: "out-for-delivery",
		progress: 0.96,
		events: [
			{ at: "2026-12-04T10:20:00+07:00", status: "booked", title: "Booking confirmed", location: "Jakarta hub", detail: "4 cartons of medical supplies" },
			{ at: "2026-12-04T15:05:00+07:00", status: "picked-up", title: "Accepted at cargo terminal", location: "Soekarno-Hatta (CGK)", detail: "Screened by regulated agent" },
			{ at: "2026-12-05T02:40:00+07:00", status: "in-transit", title: "Departed", location: "Soekarno-Hatta (CGK)" },
			{ at: "2026-12-05T07:10:00+08:00", status: "in-transit", title: "Transferred", location: "Sultan Hasanuddin (UPG), Makassar" },
			{ at: "2026-12-05T14:35:00+09:00", status: "arrived", title: "Arrived at destination airport", location: "Sentani (DJJ)" },
			{ at: "2026-12-06T08:15:00+09:00", status: "out-for-delivery", title: "Out for delivery", location: "Jayapura hub", detail: "Van PA 8812 AC, expected before 12:00 WIT" },
		],
	},
	{
		number: "ARM-2611-5520",
		mode: "sea-fcl",
		service: "Sea freight, FCL (40' HC)",
		origin: { city: "Surabaya", hub: "SUB", lon: 112.729, lat: -7.2135 },
		destination: { city: "Balikpapan", hub: "BPN", lon: 116.809, lat: -1.269 },
		shipper: "PT Tirta Mesin Industri, Gresik",
		consignee: "PT Kaltim Energi Servis, Balikpapan",
		pieces: 1,
		weight: "1 x 40' HC, 19,800 kg",
		reference: "Container ARMU 771203 9",
		eta: "2026-12-10",
		status: "exception",
		progress: 0.08,
		events: [
			{ at: "2026-11-28T11:00:00+07:00", status: "booked", title: "Booking confirmed", location: "Surabaya hub", detail: "Pump skids and spare parts" },
			{ at: "2026-12-02T09:30:00+07:00", status: "picked-up", title: "Empty container released and stuffed", location: "Gresik, Jawa Timur" },
			{ at: "2026-12-03T17:45:00+07:00", status: "in-transit", title: "Gated in at terminal", location: "Tanjung Perak, Surabaya" },
			{
				at: "2026-12-04T10:10:00+07:00",
				status: "exception",
				title: "Held: document missing",
				location: "Tanjung Perak, Surabaya",
				detail: "MSDS for 2 drums of lubricant (class 3) not received",
			},
		],
		exception:
			"The container is held at the terminal because the MSDS for two drums of lubricant was not sent. Once the shipper emails it to surabaya@armada.example it can make the sailing on 7 December.",
	},
	{
		number: "ARM-2612-1146",
		mode: "truck-ltl",
		service: "Trucking, LTL",
		origin: { city: "Surabaya", hub: "SUB", lon: 112.75, lat: -7.26 },
		destination: { city: "Denpasar", hub: "SUB", lon: 115.22, lat: -8.65 },
		shipper: "CV Rotan Indah, Sidoarjo",
		consignee: "Toko Mebel Dewata, Denpasar",
		pieces: 9,
		weight: "620 kg actual, 780 kg chargeable",
		reference: "LTL run SUB-DPS 2612-06",
		eta: "2026-12-08",
		status: "booked",
		progress: 0,
		events: [
			{ at: "2026-12-05T16:20:00+07:00", status: "booked", title: "Booking confirmed", location: "Surabaya hub", detail: "9 packages of rattan furniture" },
			{ at: "2026-12-06T08:00:00+07:00", status: "booked", title: "Pickup scheduled", location: "Sidoarjo, Jawa Timur", detail: "Window 13:00 to 16:00 today" },
		],
	},
];

export const STATUS_LABEL: Record<TrackStatus, string> = {
	booked: "Booked",
	"picked-up": "Picked up",
	"in-transit": "In transit",
	arrived: "Arrived",
	"out-for-delivery": "Out for delivery",
	delivered: "Delivered",
	exception: "Needs attention",
};

/** Normalises what people type: case, spaces and missing dashes ("arm 2611 4082" becomes "ARM-2611-4082"). */
export function normaliseNumber(raw: string): string {
	const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
	const match = /^ARM(\d{4})(\d{4})$/.exec(compact);
	return match ? `ARM-${match[1]}-${match[2]}` : raw.trim().toUpperCase();
}

export const NUMBER_PATTERN = /^ARM-\d{4}-\d{4}$/;
