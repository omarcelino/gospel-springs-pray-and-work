import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { DIRECTIONS } from '@/lib/site';

// Turn-by-turn directions from the nearest landmark, because the church is not named on Google Maps yet.
export default function Directions() {
  return (
    <Box>
      <Typography sx={{ fontWeight: 600 }}>{DIRECTIONS.from}</Typography>
      <Box component="ol" aria-label="Directions to the church" sx={{ m: 0, mt: 1, pl: 3, color: 'text.secondary', '& li + li': { mt: 0.75 } }}>
        {DIRECTIONS.steps.map(step => <li key={step}>{step}</li>)}
      </Box>
    </Box>
  );
}
