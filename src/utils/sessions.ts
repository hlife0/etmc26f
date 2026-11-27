import { getCollection, type CollectionEntry } from 'astro:content';
import type { Site } from './consts';
import { hkMoment } from './dates';

export type Session = CollectionEntry<'sessions'>;
export type SessionType = Session['data']['type'];

export const sessionTypes: Record<SessionType, { label: string; icon: string }> = {
	opening: { label: 'Opening', icon: 'tabler:door-enter' },
	keynote: { label: 'Keynote', icon: 'tabler:microphone-2' },
	papers: { label: '3MT session', icon: 'tabler:presentation' },
	posters: { label: 'Posters', icon: 'tabler:layout-board' },
	panel: { label: 'Panel', icon: 'tabler:messages' },
	break: { label: 'Break', icon: 'tabler:coffee' },
	closing: { label: 'Closing', icon: 'tabler:award' },
};

/** All sessions in programme order: by day, then start time. */
export async function getSessions() {
	return (await getCollection('sessions')).sort(
		(a, b) => a.data.day - b.data.day || a.data.startsAt.localeCompare(b.data.startsAt),
	);
}

export const sessionHref = (session: Session) => `/program/${session.id}/`;

/**
 * When each conference day actually runs, in the order of `site.eventDates`:
 * from the start of its first session to the end of its last one, as Hong
 * Kong times (see hkMoment). A day without sessions falls back to the
 * overall start and end time in site-config.yml.
 */
export async function getDayWindows(site: Site) {
	const sessions = await getSessions();
	return site.eventDates.map((date, index) => {
		const day = sessions.filter((session) => session.data.day === index + 1);
		const start = day.map((session) => session.data.startsAt).sort()[0] ?? site.startTime;
		const end = day.map((session) => session.data.endsAt ?? session.data.startsAt).sort().at(-1) ?? site.endTime;
		return { start: hkMoment(date, start), end: hkMoment(date, end) };
	});
}

export interface Presenter {
	name: string;
	/** Speaker profile id, when the presenter has a profile. */
	id?: string;
	/** Title of the presenter's abstract. */
	title?: string;
}

/** A session's presenters in running order, with names from their profiles. */
export async function getPresenters(session: Session): Promise<Presenter[]> {
	if (session.data.presenters.length === 0) return [];
	const profiles = new Map((await getCollection('speakers')).map((entry) => [entry.data.id, entry.data]));
	return session.data.presenters.map(({ name, speaker }) => {
		const profile = speaker ? profiles.get(speaker) : undefined;
		if (speaker && !profile) throw new Error(`Unknown speaker id "${speaker}" in session ${session.id}`);
		return { name: name ?? profile!.name, id: profile?.id, title: profile?.title };
	});
}

/** Number of presenters across the whole programme. */
export async function countPresenters() {
	return (await getSessions()).reduce((total, session) => total + session.data.presenters.length, 0);
}
