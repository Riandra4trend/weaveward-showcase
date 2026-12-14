/** Header, drawer and footer navigation, built from the catalogue data so the menus never drift. */
import { COLLABS } from "./collabs";
import { COLLECTIONS } from "./collections";
import { CATEGORIES } from "./products";
import type { NavItem, NavLink } from "./site";

export const categoryPath = (id: string) => `/category/${id}/`;
export const collectionPath = (slug: string) => `/collections/${slug}/`;
export const storyPath = (slug: string) => `/motif-stories/${slug}/`;

export const NAV: NavItem[] = [
	{ label: "Home", path: "/" },
	{ label: "Sekar Kecil", path: "/sekar-kecil/" },
	{
		label: "Collection",
		path: "/collections/",
		children: [
			...COLLECTIONS.map((collection) => ({ label: collection.name, path: collectionPath(collection.slug), note: collection.season })),
			{ label: "Motif stories", path: "/motif-stories/", note: "How each print was drawn" },
			{ label: "Shop all", path: "/shop/", note: "Every piece in one place" },
		],
	},
	{
		label: "Category",
		path: "/shop/",
		children: CATEGORIES.filter((category) => category.id !== "kecil").map((category) => ({ label: category.label, path: categoryPath(category.id) })),
	},
	{
		label: "Collaboration",
		path: "/collaboration/",
		children: [
			...COLLABS.map((collab) => ({ label: `Sekar x ${collab.partner}`, path: `/collaboration/#${collab.slug}`, note: collab.title })),
			{ label: "Export and reseller", path: "/wholesale/", note: "Saudi Arabia, Qatar and resellers" },
		],
	},
	{ label: "Live", path: "/live/" },
];

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
	{
		title: "Shop",
		links: [
			{ label: "Shop all", path: "/shop/" },
			...CATEGORIES.map((category) => ({ label: category.label, path: category.id === "kecil" ? "/sekar-kecil/" : categoryPath(category.id) })),
		],
	},
	{
		title: "Collections",
		links: [
			...COLLECTIONS.map((collection) => ({ label: `${collection.name}, ${collection.season}`, path: collectionPath(collection.slug) })),
			{ label: "Motif stories", path: "/motif-stories/" },
			{ label: "Live drop schedule", path: "/live/" },
			{ label: "Collaboration", path: "/collaboration/" },
		],
	},
	{
		title: "Help",
		links: [
			{ label: "Help and FAQ", path: "/help/" },
			{ label: "Size guide", path: "/help/#size-guide" },
			{ label: "Shipping and returns", path: "/help/#shipping" },
			{ label: "Track an order", path: "/track/" },
			{ label: "Wishlist", path: "/wishlist/" },
		],
	},
	{
		title: "Sekar Label",
		links: [
			{ label: "About the studio", path: "/about/" },
			{ label: "Export and reseller", path: "/wholesale/" },
		],
	},
];
