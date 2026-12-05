/** One stroke icon set (24 px grid, 1.6 px stroke), shared by Astro components and client scripts. */
export const ICONS = {
	arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
	arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
	chevronLeft: '<path d="m15 6-6 6 6 6"/>',
	chevronRight: '<path d="m9 6 6 6-6 6"/>',
	chevronDown: '<path d="m6 9 6 6 6-6"/>',
	menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
	close: '<path d="M6 6l12 12M18 6 6 18"/>',
	flame: '<path d="M12 3c1 3.5 5 5.6 5 10a5 5 0 0 1-10 0c0-2 1-3.4 2-4.3.2 1.6 1 2.6 2 3 0-3 0-5.6 1-8.7Z"/>',
	chili: '<path d="M14.5 6.5c-2 0-3 1.6-4 4S7.5 17 4 18c4.5 2 10 .5 12.6-3.6 1.6-2.6 1.4-5.6-.6-7.4"/><path d="M14.5 6.5C15 5 16.5 4 18 4.2M16 7c1.2-.4 2.6 0 3.2 1"/>',
	leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-4 6-7 9-9"/>',
	fish: '<path d="M3 12c3-4.5 7-6 11-5 3 .8 5 2.8 6 5-1 2.2-3 4.2-6 5-4 1-8-.5-11-5Z"/><path d="M3 12 1.5 8.5M3 12l-1.5 3.5"/><circle cx="15.5" cy="11" r=".6" fill="currentColor"/>',
	nut: '<path d="M12 3c3.5 0 6 2.6 6 6.4 0 4.6-3 9.6-6 11.6-3-2-6-7-6-11.6C6 5.6 8.5 3 12 3Z"/><path d="M12 7v10"/>',
	clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
	calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
	users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M18 13.9c1.6.7 2.6 2.4 3 5.1"/>',
	pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
	phone: '<path d="M5 4h3l1.6 4.2-2 1.3a10 10 0 0 0 4.9 4.9l1.3-2L18 14v3a2 2 0 0 1-2.2 2A15 15 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/>',
	mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
	car: '<path d="M5 16V11l2-4.5h10L19 11v5"/><path d="M3.5 16h17v2.5h-17zM5 11h14"/><circle cx="7.5" cy="13.5" r=".8" fill="currentColor"/><circle cx="16.5" cy="13.5" r=".8" fill="currentColor"/>',
	train: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l1.5-3.5M15 20l-1.5-3.5"/><circle cx="9.5" cy="13.3" r=".8" fill="currentColor"/><circle cx="14.5" cy="13.3" r=".8" fill="currentColor"/>',
	shirt: '<path d="M8.5 4 4 6.5l2 4 2-1V20h8V9.5l2 1 2-4L15.5 4c-.4 1.6-1.8 2.6-3.5 2.6S8.9 5.6 8.5 4Z"/>',
	glass: '<path d="M7 3.5h10l-1 6a4 4 0 0 1-8 0l-1-6ZM12 13.5V20M8.5 20h7"/>',
	gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5c-1-3-4.5-4.5-5.5-2.6S9 8.5 12 8.5Zm0 0c1-3 4.5-4.5 5.5-2.6S15 8.5 12 8.5Z"/>',
	check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
	checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.8 2.7L16 9.6"/>',
	alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>',
	info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.7v.2"/>',
	download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>',
	print: '<path d="M7 9V4h10v5M7 17H4.5v-7a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v7H17"/><path d="M7 14h10v6H7z"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	minus: '<path d="M5 12h14"/>',
	expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
	sparkle: '<path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2L12 3.5Z"/>',
	filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
	door: '<path d="M6 20.5V4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16M3.5 20.5h17"/><circle cx="14.5" cy="12.5" r=".8" fill="currentColor"/>',
	instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.3" r=".7" fill="currentColor"/>',
	wheelchair: '<circle cx="11" cy="4.5" r="1.6"/><path d="M11 7.5v6h5l2 5M11 10.5h4.5"/><path d="M8 11.2a5 5 0 1 0 6.6 6.6"/>',
} as const;

export type IconName = keyof typeof ICONS;

/** Inline SVG markup for client scripts that build DOM from strings. */
export function iconSvg(name: IconName, className = "icon"): string {
	return `<svg class="${className}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}
