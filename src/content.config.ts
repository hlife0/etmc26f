import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import yaml from 'js-yaml';

// YAML lists keep the order they are written in: each item gets its
// position as `order`, and pages sort by it.
const list = (path: string) =>
	file(path, {
		parser: (text) =>
			((yaml.load(text) as Record<string, unknown>[] | null) ?? []).map((item, order) => ({ ...item, order })),
	});
const order = z.number().int().default(0);

const time = z.string().regex(/^\d{2}:\d{2}$/, 'Use 24-hour "HH:MM", in quotes');

// One file per programme slot: src/content/sessions/<slug>.md
const sessions = defineCollection({
	loader: glob({ base: './src/content/sessions', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) => z.object({
		title: z.string(),
		description: z.string(),
		type: z.enum(['opening', 'keynote', 'papers', 'posters', 'panel', 'break', 'closing']).default('papers'),
		day: z.number().int().positive().default(1),
		startsAt: time,
		endsAt: time.optional(),
		room: z.string().optional(),
		chair: z.string().optional(),
		tags: z.array(z.string()).default([]),
		// Invited speakers (opening remarks, keynote, panel), in order. Facts
		// come from each speaker's official HKUST profile page (`url`).
		guests: z
			.array(
				z.object({
					name: z.string(),
					role: z.string().optional(),
					affiliation: z.string().optional(),
					photo: image().optional(),
					photoAlt: z.string().optional(),
					bio: z.string().optional(),
					url: z.string().url().optional(),
				}),
			)
			.default([]),
		// Title of the talk, e.g. the keynote speech, as given by the speaker.
		talkTitle: z.string().optional(),
		// Student presenters in running order. `speaker` is an id from
		// speakers.yml and links to the profile; `name` is shown when there is
		// no profile yet (or overrides the profile name).
		presenters: z
			.array(
				z
					.object({ name: z.string().optional(), speaker: z.string().optional() })
					.refine((item) => item.name || item.speaker, 'Give a name or a speaker id'),
			)
			.default([]),
	}),
});

const rooms = defineCollection({
	loader: list('src/content/rooms.yml'),
	schema: z.object({
		id: z.string(),
		order,
		name: z.string(),
		description: z.string(),
		capacity: z.number().int().positive().optional(),
	}),
});

const speakers = defineCollection({
	loader: list('src/content/speakers.yml'),
	schema: ({ image }) =>
		z.object({
			id: z.string(),
			order,
			name: z.string(),
			// Title of the presenter's conference abstract, as submitted.
			title: z.string().optional(),
			programme: z.string().optional(),
			bio: z.string().optional(),
			// The abstract as submitted: keywords, paragraphs and any references.
			keywords: z.array(z.string()).default([]),
			abstract: z.array(z.string()).default([]),
			references: z.array(z.string()).default([]),
			avatar: image().optional(),
			affiliation: z.string().default('HKUST'),
		}),
});

const committee = defineCollection({
	loader: list('src/content/committee.yml'),
	schema: z.object({
		id: z.string(),
		order,
		role: z.string(),
		name: z.string().default('To be announced'),
		duties: z.string(),
	}),
});

// Areas of focus from the official call for papers.
const themes = defineCollection({
	loader: list('src/content/themes.yml'),
	schema: z.object({
		id: z.string(),
		order,
		title: z.string(),
		icon: z.string(),
	}),
});

const faq = defineCollection({
	loader: list('src/content/faq.yml'),
	schema: z.object({
		id: z.string(),
		order,
		question: z.string(),
		answer: z.string(),
	}),
});

const photos = defineCollection({
	loader: list('src/content/photos.yml'),
	schema: z.object({
		id: z.string(),
		order,
		file: z.string(),
		title: z.string(),
		author: z.string(),
		license: z.string(),
		licenseUrl: z.string().url().optional(),
		sourceUrl: z.string().url(),
		usedOn: z.string(),
		changes: z.string().default('Resized and recompressed for the web'),
	}),
});

const news = defineCollection({
	loader: glob({ base: './src/content/news', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: image().optional(),
		}),
});

const site = defineCollection({
	loader: file('src/site-config.yml'),
	schema: z.object({
		title: z.string(),
		shortName: z.string(),
		edition: z.string(),
		fullName: z.string(),
		ordinal: z.string().nullish(),
		tagline: z.string(),
		description: z.string(),
		organiser: z.string(),
		organisingUnit: z.string().nullish(),
		city: z.string(),
		timezone: z.string(),
		locale: z.string(),
		eventDates: z.array(z.coerce.date()).default([]),
		startTime: time,
		endTime: time,
		format: z.string(),
		registrationFee: z.string().nullish(),
		venue: z.object({
			name: z.string(),
			shortName: z.string(),
			room: z.string().nullish(),
			roomDetail: z.string().nullish(),
			lifts: z.string().nullish(),
			wifi: z.array(z.string()).default([]),
			address: z.string(),
			description: z.string(),
			accessibility: z.string(),
			officialUrl: z.string().url(),
			pathAdvisorUrl: z.string().url().nullish(),
			campusMapUrl: z.string().url().nullish(),
			mapUrl: z.string().url(),
		}),
		cfp: z
			.object({
				theme: z.string(),
				themeDescription: z.string().optional(),
				submitVia: z.string().nullish(),
				deadlines: z
					.array(
						z.object({
							label: z.string(),
							detail: z.string().optional(),
							date: z.coerce.date().nullish(),
							time: time.optional(),
						}),
					)
					.default([]),
			})
			.nullish(),
		links: z.object({
			register: z.string().url().nullish(),
			submit: z.string().url().nullish(),
			contactEmail: z.string().email().nullish(),
			instagram: z.string().url().nullish(),
		}),
		dates: z.array(
			z.object({
				label: z.string(),
				date: z.coerce.date().nullish(),
				note: z.string().optional(),
			}),
		),
	}),
});

export const collections = { sessions, rooms, speakers, committee, themes, faq, photos, news, site };
