// Event begins at 9:00 AM East Africa Time (UTC+3), Sunday 3 January 2027.
const eventDate = new Date('2027-01-03T09:00:00+03:00').getTime();
const eventEndDate = new Date('2027-01-03T11:00:00+03:00').getTime();
const pad = n => String(n).padStart(2, '0');
const countdown = document.getElementById('countdown');
let countdownInterval;

function updateCountdown() {
  const remaining = eventDate - Date.now();
  if (remaining <= 0) {
    const hasEnded = Date.now() >= eventEndDate;
    const message = hasEnded
      ? 'Thank you for being part of the gathering!'
      : 'The gathering has begun. Welcome!';
    if (countdown.textContent !== message) {
      countdown.innerHTML = `<p class="event-live">${message}</p>`;
    }
    // Keep ticking during the event so an open page reaches the closing message.
    if (hasEnded && countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = undefined;
    }
    return !hasEnded;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  document.getElementById('days').textContent = days;
  document.getElementById('hours').textContent = pad(hours);
  document.getElementById('minutes').textContent = pad(minutes);
  document.getElementById('seconds').textContent = pad(seconds);
  return true;
}

if (updateCountdown()) {
  countdownInterval = setInterval(updateCountdown, 1000);
}

const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

function setMenuOpen(isOpen) {
  nav.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  menuToggle.textContent = isOpen ? '✕' : '☰';
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function validateIcs(ics) {
  const requiredLines = [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT',
    'DTSTART:20270103T060000Z',
    'DTEND:20270103T080000Z',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  if (!ics.endsWith('\r\n') || !requiredLines.every(line => ics.includes(line))) {
    throw new Error('Generated calendar data failed validation.');
  }
}

document.getElementById('calendarBtn').addEventListener('click', () => {
  const now = new Date();
  const fields = {
    summary: 'Pray & Work! — Gospel Springs Kitale',
    description: 'Sunday gathering with Pastor Mebo Praise. Theme scripture: Deuteronomy 28:12.',
    location: 'Gospel Springs Kitale, Kitale, Kenya'
  };
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gospel Springs Kitale//Pray and Work//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:pray-and-work-20270103@gospelspringskitale',
    `DTSTAMP:${toIcsUtc(now)}`,
    'DTSTART:20270103T060000Z',
    'DTEND:20270103T080000Z',
    `SUMMARY:${escapeIcsText(fields.summary)}`,
    `DESCRIPTION:${escapeIcsText(fields.description)}`,
    `LOCATION:${escapeIcsText(fields.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ].join('\r\n');

  validateIcs(ics);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pray-and-work-gospel-springs-kitale.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});
