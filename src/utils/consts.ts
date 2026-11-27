// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

import { getEntry } from 'astro:content';

export async function getSite() {
	const entry = await getEntry('site', 'site');
	if (!entry) throw new Error('Missing src/site-config.yml');
	return entry.data;
}

export type Site = Awaited<ReturnType<typeof getSite>>;

/** "The 2nd HKUST Education and Technology Student Mini Conference" */
export const editionName = (site: Site) => (site.ordinal ? `The ${site.ordinal} ${site.fullName}` : site.fullName);
