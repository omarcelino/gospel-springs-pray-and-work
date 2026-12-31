'use client';

import Button from '@mui/material/Button';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { buildPrayAndWorkIcs } from '@/lib/event';

export default function AddToCalendarButton() {
  const download = () => {
    const ics = buildPrayAndWorkIcs(new Date());
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pray-and-work-gospel-springs-kitale.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="outlined" color="primary" startIcon={<CalendarMonthIcon />} onClick={download} fullWidth>
      Add event to calendar
    </Button>
  );
}
