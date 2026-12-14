import inside from "../assets/photos/inside.jpg";
import machine from "../assets/photos/machine.jpg";
import office from "../assets/photos/office.jpg";
import parts from "../assets/photos/parts.jpg";
import blade from "../assets/products/blade.svg";
import dev from "../assets/products/dev.svg";
import drum from "../assets/products/drum.svg";
import film from "../assets/products/film.svg";
import gear from "../assets/products/gear.svg";
import heat from "../assets/products/heat.svg";
import pickup from "../assets/products/pickup.svg";
import press from "../assets/products/press.svg";
import thermo from "../assets/products/thermo.svg";
import toner from "../assets/products/toner.svg";
import type { Banner, ImageKey } from "../db/schema";

/** Product illustrations from the Figma file, drawn on the shared cream tile. Machines use the studio photo. */
export const PRODUCT_IMAGE: Record<ImageKey, string> = { drum, heat, press, toner, dev, blade, pickup, gear, film, thermo, machine };

export const IMAGE_ALT: Record<ImageKey, string> = {
	drum: "Ilustrasi drum OPC hijau dengan gear di ujungnya",
	heat: "Ilustrasi heat roller berlapis teflon cokelat",
	press: "Ilustrasi pressure roller karet hitam",
	toner: "Ilustrasi botol toner hitam berlabel",
	dev: "Ilustrasi kemasan developer abu-abu",
	blade: "Ilustrasi cleaning blade logam dengan bilah karet",
	pickup: "Ilustrasi tiga pickup roller karet",
	gear: "Ilustrasi gear fuser bergigi halus",
	film: "Ilustrasi fixing film berbentuk tabung",
	thermo: "Ilustrasi thermistor dengan kabel merah dan hitam",
	machine: "Mesin fotocopy putih di atas meja kayu gelap",
};

export const PHOTO: Record<Banner["photo"], string> = { office, parts, machine, inside };

export const PHOTO_ALT: Record<Banner["photo"], string> = {
	office: "Bagian dalam mesin cetak kantor yang terbuka, dengan cahaya hangat",
	parts: "Komponen mesin yang dibongkar dan ditata rapi di atas meja putih",
	machine: "Mesin fotocopy putih di atas kabinet gelap",
	inside: "Jalur kertas di dalam mesin fotocopy dari dekat",
};
