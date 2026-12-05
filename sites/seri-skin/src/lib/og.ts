import { getImage } from "astro:assets";
import { photo } from "../data/photos";

/** A 1200 x 630 social preview cut from one of the site's photos. */
export async function ogImage(name: string, position = "center"): Promise<string> {
	const image = await getImage({ src: photo(name), width: 1200, height: 630, fit: "cover", position, format: "jpg" });
	return image.src;
}
