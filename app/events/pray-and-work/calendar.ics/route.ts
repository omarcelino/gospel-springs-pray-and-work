import { buildPrayAndWorkIcs, CALENDAR_FILE_NAME } from '@/lib/event';

export const dynamic = 'force-static';

// A real address instead of a file made in the browser: in-app browsers often block those.
// "inline" lets phones offer their own "add to calendar" screen.
export function GET() {
  return new Response(buildPrayAndWorkIcs(), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${CALENDAR_FILE_NAME}"`,
    },
  });
}
