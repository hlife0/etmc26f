import { getCollection } from 'astro:content';

type ListName = 'rooms' | 'committee' | 'themes' | 'faq' | 'photos' | 'speakers';

/** A YAML list collection, in the order the items are written in the file. */
export async function getList<C extends ListName>(name: C) {
	const entries = await getCollection(name);
	return entries.sort((a, b) => a.data.order - b.data.order);
}
