import ICAL from 'ical.js';
import { getCollection, getEntry } from 'astro:content';

// Calendar file for the whole program. Sessions on days without a date are skipped.

const timezone = 'Asia/Hong_Kong';

function localTime(day, time) {
	return ICAL.Time.fromDateTimeString(`${day}T${time}:00`);
}

export async function GET() {
	const site = (await getEntry('site', 'site'))?.data;
	const days = (site?.eventDates ?? []).map((date) => date.toISOString().slice(0, 10));
	const sessions = (await getCollection('sessions')).sort(
		(a, b) => a.data.day - b.data.day || a.data.startsAt.localeCompare(b.data.startsAt),
	);
	const rooms = new Map((await getCollection('rooms')).map((room) => [room.data.id, room.data.name]));

	const calendar = new ICAL.Component(['vcalendar', [], []]);
	calendar.addPropertyWithValue('prodid', '-//ETMC 2026//Student Mini Conference//EN');
	calendar.addPropertyWithValue('version', '2.0');
	calendar.addPropertyWithValue('calscale', 'GREGORIAN');
	calendar.addPropertyWithValue('x-wr-calname', 'ETMC 2026');
	calendar.addPropertyWithValue('x-wr-timezone', timezone);

	for (const session of sessions) {
		const { data } = session;
		const day = days[data.day - 1];
		if (!day) continue;
		const start = localTime(day, data.startsAt);
		const end = data.endsAt ? localTime(day, data.endsAt) : start.clone();
		if (!data.endsAt) end.addDuration(ICAL.Duration.fromSeconds(30 * 60));

		const event = new ICAL.Component('vevent');
		event.addPropertyWithValue('uid', `${session.id}@etmc-2026`);
		event.addPropertyWithValue('dtstamp', ICAL.Time.now());
		event.addPropertyWithValue('dtstart', start);
		event.addPropertyWithValue('dtend', end);
		event.addPropertyWithValue('summary', `${data.title} · ETMC 2026`);
		event.addPropertyWithValue('description', data.description);
		const room = data.room ? rooms.get(data.room) : undefined;
		event.addPropertyWithValue('location', [room, site?.venue.name, site?.venue.address].filter(Boolean).join(', '));
		for (const propertyName of ['dtstart', 'dtend']) {
			event.getFirstProperty(propertyName)?.setParameter('tzid', timezone);
		}
		calendar.addSubcomponent(event);
	}

	return new Response(calendar.toString(), {
		headers: {
			'Content-Type': 'text/calendar; charset=utf-8',
			'Content-Disposition': 'attachment; filename="etmc-2026.ics"',
		},
	});
}
