/**
 * The one icon set for the whole site: 24 px grid, 1.8 px round strokes, no fills.
 * Category icons follow the same rules so aisles, buttons and badges read as one family.
 * Shared by Icon.astro and the browser scripts.
 */
export const ICONS = {
	/* Interface */
	search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
	basket: '<path d="M3.5 9.5h17l-1.6 9.1a2 2 0 0 1-2 1.65H7.1a2 2 0 0 1-2-1.65L3.5 9.5Z"/><path d="m8 9.5 3-5.5M16 9.5l-3-5.5M9 13.5v3M15 13.5v3M12 13.5v3"/>',
	menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
	grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
	home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z"/>',
	close: '<path d="M6 6l12 12M18 6 6 18"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	minus: '<path d="M5 12h14"/>',
	check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
	arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
	arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
	chevronDown: '<path d="m6 9.5 6 6 6-6"/>',
	chevronRight: '<path d="m9.5 6 6 6-6 6"/>',
	chevronLeft: '<path d="m14.5 6-6 6 6 6"/>',
	pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
	clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
	calendar: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
	scooter: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h5l2-6h-4M15.5 11l2.5 6M13 7h3l1.5 4"/><rect x="3" y="8.5" width="6" height="5" rx="1"/>',
	box: '<path d="M4 8 12 4l8 4v8.5L12 20.5 4 16.5V8Z"/><path d="m4 8 8 4 8-4M12 12v8.5"/>',
	leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19 13 11"/>',
	sprout: '<path d="M12 20v-8"/><path d="M12 12c0-3.5-2.5-6-7-6 0 3.5 2.5 6 7 6ZM12 13.5c0-3 2-5.5 6.5-5.5 0 3-2 5.5-6.5 5.5Z"/>',
	shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-2.5Z"/><path d="m9 12 2 2 4-4"/>',
	thermo: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/>',
	scale: '<path d="M5 20h14M12 20V6M6.5 6h11"/><path d="m6.5 6-3 6.5a3 3 0 0 0 6 0L6.5 6ZM17.5 6l-3 6.5a3 3 0 0 0 6 0l-3-6.5Z"/>',
	swap: '<path d="M7 4.5 4 7.5l3 3M4 7.5h13M17 13.5l3 3-3 3M20 16.5H7"/>',
	chat: '<path d="M5 18.5V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-3 2.5Z"/><path d="M9 10h6M9 13h3.5"/>',
	ban: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
	tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0L3.5 12.2Z"/><circle cx="8" cy="8" r="1.5"/>',
	percent: '<path d="M18 6 6 18"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
	trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
	repeat: '<path d="M4.5 11V9a3 3 0 0 1 3-3h11.5l-3-3M19.5 13v2a3 3 0 0 1-3 3H5l3 3"/>',
	receipt: '<path d="M6 3.5h12v17l-2.5-1.5-2 1.5-1.5-1.5-1.5 1.5-2-1.5L6 20.5v-17Z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
	user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.7 3.6-6 7-6s6.2 2.3 7 6"/>',
	phone: '<path d="M5 4.5h3.5l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.5 3.5 6.1A1.5 1.5 0 0 1 5 4.5Z"/>',
	mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
	info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
	alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4M12 17h.01"/>',
	filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
	sort: '<path d="M7 4.5v15M4 16.5l3 3 3-3M17 19.5v-15M14 7.5l3-3 3 3"/>',
	timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2 1.5M9.5 3h5M12 3v3.5"/>',
	users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15 5.7a3 3 0 0 1 0 5.6M17 14.3c1.9.6 3.1 2.2 3.5 4.7"/>',
	flame: '<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 0 0 6 6Z"/>',
	bag: '<path d="M5.5 8h13l-.8 11.2a1 1 0 0 1-1 .8H7.3a1 1 0 0 1-1-.8L5.5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
	card: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h4"/>',
	qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19.5h1M20 14v1"/>',
	wallet: '<path d="M4.5 7.5v10a2 2 0 0 0 2 2h12v-4"/><path d="M4.5 7.5a2 2 0 0 1 2-2h10v2"/><path d="M18.5 11.5H15a2 2 0 0 0 0 4h3.5v-4Z"/><path d="M4.5 7.5h14v4"/>',
	cash: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
	star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5Z"/>',
	sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
	mountain: '<path d="m3 19 6.5-11 4 6.5 2-3L21 19H3Z"/>',
	play: '<path d="M8 5.5v13l10.5-6.5L8 5.5Z"/>',
	sparkle: '<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z"/><path d="M18.5 15.5c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5Z"/>',

	/* Aisles */
	catVeg: '<path d="M14.5 9.5 5 19l-.5-.5a2 2 0 0 1 0-2.8L12 8.2a2.5 2.5 0 0 1 2.5 1.3Z"/><path d="M8.5 14.5 7 13M11 12l-1.5-1.5"/><path d="M14.5 9.5c1-2.5 3-3.5 5-3M14 8.5c.5-2.5-.5-4.5-2-5.5M15.5 9c2 .5 3.5 2 4 4"/>',
	catFruit: '<path d="M12 7.5c-1.5-1.2-3.5-1.5-5.2-.6C4.3 8.2 3.6 11.6 5 15c1.2 3 3.4 5.2 5.4 5.2.6 0 1.1-.3 1.6-.5.5.2 1 .5 1.6.5 2 0 4.2-2.2 5.4-5.2 1.4-3.4.7-6.8-1.8-8.1-1.7-.9-3.7-.6-5.2.6Z"/><path d="M12 7.5c0-2 .8-3.5 2.5-4.5M12 6.5c-1.2-1.5-3-2-4.5-1.5"/>',
	catChili: '<path d="M7.5 9.5c-.8 5.5 2.5 10 10 11-2.5-2.5-3-6-3.5-9.5A3.3 3.3 0 0 0 7.5 9.5Z"/><path d="M9.5 8c.5-2 2-3.5 4-3.5M11 7.5c1-.5 2.5-.4 3.2.6"/>',
	catMeat: '<path d="M14.8 4.5a5 5 0 0 1 4.7 4.7c.2 3.3-2.6 6.8-6.3 6.8-1.2 0-2 .3-2.8 1.1l-1.9 1.9"/><path d="M14.8 4.5c-3.3-.2-6.8 2.6-6.8 6.3 0 1.2-.3 2-1.1 2.8L5 15.5"/><path d="M8.5 17.5a1.8 1.8 0 1 1-2.6 2.5 1.8 1.8 0 1 1-1.9-2 1.8 1.8 0 1 1 1-3.5L8.5 17.5Z"/>',
	catFish: '<path d="M3.5 12c2.5-4 6-6 9.5-6 3 0 5.5 2 7.5 6-2 4-4.5 6-7.5 6-3.5 0-7-2-9.5-6Z"/><path d="M3.5 12 2 8.5M3.5 12 2 15.5"/><circle cx="16" cy="10.5" r=".8"/><path d="M10 8.5c.8 1 1.2 2.2 1.2 3.5s-.4 2.5-1.2 3.5"/>',
	catEgg: '<path d="M12 3.5c3.5 0 6.5 5.5 6.5 9.5a6.5 6.5 0 0 1-13 0c0-4 3-9.5 6.5-9.5Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
	catBread: '<path d="M5 11.5c-1.5-.5-2-1.8-2-3C3 6 6.5 4.5 12 4.5S21 6 21 8.5c0 1.2-.5 2.5-2 3V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7.5Z"/><path d="M9 9.5 10.5 11M13 9l1.5 1.5"/>',
	catPantry: '<path d="M7 7.5h10v11.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19V7.5Z"/><path d="M6 4h12v3.5H6zM7 11h10M10 14.5h4"/>',
	catHome: '<path d="M8 9.5h6.5l1 10.5a.5.5 0 0 1-.5.5H7.5a.5.5 0 0 1-.5-.5L8 9.5Z"/><path d="M9.5 9.5V7h3.5v2.5M11 7V4.5h4.5l2 1.5M15.5 4.5V7M19 6.5h1.5M19 3.5l1.2-.8M19 9.5l1.2.8"/>',
} as const;

export type IconName = keyof typeof ICONS;

/** The same SVG markup Icon.astro renders, for HTML built in the browser. */
export function iconSvg(name: IconName, size = 20): string {
	return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}
