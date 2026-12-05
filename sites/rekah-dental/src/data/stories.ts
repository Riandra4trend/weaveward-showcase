/** Fictional patient stories for the home page, covered by the site's demo notice. */
export interface Story {
	name: string;
	detail: string;
	treatment: string;
	quote: string;
	photo: string;
	photoAlt: string;
}

export const STORIES: Story[] = [
	{
		name: "Ayu, 29",
		detail: "Kemang patient since 2022",
		treatment: "Clear aligners",
		quote:
			"drg. Nadia told me braces would actually be cheaper and faster for my bite, then helped me choose aligners anyway once she knew I would wear them. Fourteen months, zero surprises on the bill.",
		photo: "story-ayu",
		photoAlt: "Ayu smiling in a floral dress",
	},
	{
		name: "Rizky, 34",
		detail: "Dago patient since 2023",
		treatment: "Root canal treatment",
		quote:
			"I came in at 08:00 with my face swollen and was seen before 09:30. drg. Bayu showed me the X-ray on the ceiling screen and saved a tooth another clinic wanted to pull.",
		photo: "story-rizky",
		photoAlt: "Rizky smiling broadly in a grey sweater",
	},
	{
		name: "Dewi, 41",
		detail: "Kemang patient since 2020",
		treatment: "Implant",
		quote:
			"The written quote for my implant matched the final receipt to the rupiah. I have recommended Rekah to my whole office.",
		photo: "story-dewi",
		photoAlt: "Dewi in a striped blouse with a calm smile",
	},
	{
		name: "Hendra and family",
		detail: "Dago patients since 2023",
		treatment: "Children's dentistry",
		quote:
			"Our son used to cry in the car park. Now he asks when he can ride drg. Putri's chair again. We book the whole family on the same Saturday morning.",
		photo: "story-hendra",
		photoAlt: "Hendra smiling in a checked shirt",
	},
];
