import Button from '@mui/material/Button';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { CALENDAR_PATH, googleCalendarUrl } from '@/lib/event';

// Plain links, so they work without JavaScript. Google Calendar is the fallback for
// in-app browsers that cannot open calendar files.
export default function AddToCalendarButton() {
  return (
    <>
      <Button href={CALENDAR_PATH} variant="outlined" color="primary" startIcon={<CalendarMonthIcon />} fullWidth>
        Add event to calendar
      </Button>
      <Button href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer" variant="text" color="primary" fullWidth>
        Add to Google Calendar
      </Button>
    </>
  );
}
