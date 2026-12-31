// Pray & Work! event data. Source of truth for the countdown, calendar file and
// event metadata. Event begins 9:00 AM East Africa Time (UTC+3) on 3 January 2027.

export const PRAY_AND_WORK = {
  title: 'Pray & Work!',
  start: new Date('2027-01-03T09:00:00+03:00'),
  end: new Date('2027-01-03T13:00:00+03:00'),
  venue: 'Gospel Springs Kitale',
  location: 'Gospel Springs Kitale, Kitale, Kenya',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1.074918,34.996868',
  speaker: 'Pastor Mebo Praise',
  description: 'Sunday gathering with Pastor Mebo Praise. Theme scripture: Deuteronomy 28:12.',
  uid: 'pray-and-work-20270103@gospelspringskitale',
} as const;

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function buildPrayAndWorkIcs(now: Date = new Date()): string {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gospel Springs Kitale//Pray and Work//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${PRAY_AND_WORK.uid}`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(PRAY_AND_WORK.start)}`,
    `DTEND:${toIcsUtc(PRAY_AND_WORK.end)}`,
    `SUMMARY:${escapeIcsText('Pray & Work! — Gospel Springs Kitale')}`,
    `DESCRIPTION:${escapeIcsText(PRAY_AND_WORK.description)}`,
    `LOCATION:${escapeIcsText(PRAY_AND_WORK.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  // Same guard as the original site: the event times must be exactly as published.
  const required = [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT',
    'DTSTART:20270103T060000Z',
    'DTEND:20270103T100000Z',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  if (!ics.endsWith('\r\n') || !required.every(line => ics.includes(line))) {
    throw new Error('Generated calendar data failed validation.');
  }
  return ics;
}
