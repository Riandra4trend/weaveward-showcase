import type { TrackId } from "./types";

export interface Track {
	id: TrackId;
	label: string;
	/** The role the track prepares people for. */
	role: string;
	blurb: string;
	/** Card tint and its readable text colour, both from the design tokens. */
	tint: string;
	ink: string;
}

export const TRACKS: Track[] = [
	{
		id: "data",
		label: "Data",
		role: "Data and business analyst",
		blurb: "Spreadsheets, SQL, Python and dashboards that answer real business questions",
		tint: "var(--mint-100)",
		ink: "var(--mint-ink)",
	},
	{
		id: "design",
		label: "Design",
		role: "UI/UX and product designer",
		blurb: "Research, wireframes, Figma prototypes and a portfolio you can defend",
		tint: "var(--coral-100)",
		ink: "var(--coral-ink)",
	},
	{
		id: "marketing",
		label: "Marketing",
		role: "Digital and growth marketer",
		blurb: "Strategy, content, paid ads and the numbers that prove they worked",
		tint: "var(--sun-100)",
		ink: "var(--sun-ink)",
	},
	{
		id: "engineering",
		label: "Engineering",
		role: "Web developer",
		blurb: "JavaScript, React and full-stack apps shipped to the web",
		tint: "var(--indigo-100)",
		ink: "var(--indigo-700)",
	},
	{
		id: "product",
		label: "Product",
		role: "Product manager",
		blurb: "Discovery, roadmaps, metrics and experiments that move a product forward",
		tint: "var(--lavender-200)",
		ink: "var(--violet-ink)",
	},
];

export const TRACK_LABEL: Record<TrackId, string> = Object.fromEntries(TRACKS.map((track) => [track.id, track.label])) as Record<TrackId, string>;

export function trackById(id: TrackId): Track {
	const track = TRACKS.find((candidate) => candidate.id === id);
	if (!track) throw new Error(`Unknown track ${id}`);
	return track;
}
