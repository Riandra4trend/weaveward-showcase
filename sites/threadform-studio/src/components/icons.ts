/**
 * Threadform's one icon set: 24 px grid, 2 px square-capped strokes, currentColor. Shared by
 * Icon.astro and the client scripts that build toasts, layer lists and cart rows.
 */
export const ICONS = {
	bag: '<path d="M4.5 8h15l-1 12.5h-13z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
	menu: '<path d="M3.5 7h17M3.5 12h17M3.5 17h11"/>',
	close: '<path d="M6 6l12 12M18 6 6 18"/>',
	"arrow-right": '<path d="M4 12h15M13 6l6 6-6 6"/>',
	"arrow-left": '<path d="M20 12H5M11 6l-6 6 6 6"/>',
	"arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	minus: '<path d="M5 12h14"/>',
	check: '<path d="m4.5 12.5 4.5 4.5 10.5-10.5"/>',
	"chevron-down": '<path d="m6 9 6 6 6-6"/>',
	"chevron-right": '<path d="m9 6 6 6-6 6"/>',
	undo: '<path d="M9 5 4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>',
	redo: '<path d="m15 5 5 5-5 5"/><path d="M20 10H10a6 6 0 0 0 0 12h3"/>',
	upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v5h16v-5"/>',
	text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
	shapes: '<path d="M12 3 3 10.5h18z"/><path d="M5 14h6v6H5z"/><circle cx="17" cy="17" r="3"/>',
	trash: '<path d="M4 7h16M10 3.5h4M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
	link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
	save: '<path d="M4.5 4.5h12l3 3v12h-15z"/><path d="M8 4.5v5h7v-5M8 19.5v-6h8v6"/>',
	folder: '<path d="M3.5 6.5h6l2 2.5h9v10.5h-17z"/>',
	rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>',
	"zoom-in": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3M11 8v6M8 11h6"/>',
	"zoom-out": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3M8 11h6"/>',
	shirt: '<path d="M8.5 4 3 7l2 4.5 2.5-1V20h9V10.5l2.5 1L21 7l-5.5-3a3.5 3.5 0 0 1-7 0z"/>',
	ruler: '<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="m7 11.5 2 2M10 8.5l1.5 1.5M13 5.5l2 2"/>',
	truck: '<path d="M2.5 6h12v10h-12zM14.5 9.5h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
	clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
	pin: '<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
	star: '<path d="m12 3.5 2.6 5.5 6 .7-4.4 4.1 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.7l6-.7z"/>',
	info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v6M12 7.5v.5"/>',
	alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17v.5"/>',
	search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
	filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
	eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
	copy: '<path d="M8.5 8.5h11v11h-11z"/><path d="M15.5 4.5h-11v11"/>',
	users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 6"/>',
	printer: '<path d="M6.5 9V3.5h11V9"/><path d="M6.5 17h-3V9h17v8h-3"/><path d="M6.5 14h11v6.5h-11z"/>',
	needle: '<path d="M4 20 18.5 5.5"/><path d="M17 3.5a2.5 2.5 0 0 1 3.5 3.5"/><path d="M8 20c3 0 6-1 8-3"/>',
	box: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
	qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2v2M14 18h2v2M18 18h2v2h-2"/>',
	bank: '<path d="M3 9.5 12 4l9 5.5z"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18"/>',
	wallet: '<path d="M3.5 6.5h15v13h-15z"/><path d="M14 11.5h6.5v4H14z"/><path d="M5 6.5 15.5 3.5v3"/>',
	sparkle: '<path d="M12 3c.7 4.7 2.3 6.3 7 7-4.7.7-6.3 2.3-7 7-.7-4.7-2.3-6.3-7-7 4.7-.7 6.3-2.3 7-7z"/>',
	download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 15v5h16v-5"/>',
	layers: '<path d="m12 3.5 9 4.5-9 4.5L3 8z"/><path d="m3 12.5 9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
	move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
	drop: '<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5z"/>',
	leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>',
	cube: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
} as const;

export type IconName = keyof typeof ICONS;

/** Full SVG markup for client scripts. */
export const iconSvg = (name: IconName, size = 20): string =>
	`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
