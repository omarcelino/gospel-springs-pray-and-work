# Gospel Springs Kitale website

Website for Gospel Springs Kitale, including the **Pray & Work!** event page (Sunday, 3 January 2027, 9:00 AM East Africa Time).

Built with Next.js, React, TypeScript and Material UI. See `docs/website-architecture.md` for the design and structure.

## Project structure

```text
app/                  Routes: home, event page, placeholder pages
components/           Header, footer, countdown, calendar button, placeholders
lib/                  Site data, navigation, event data, palette and MUI theme
public/assets/        Event poster and speaker photos (PNG with WebP copies)
tests/                Playwright tests and screenshot capture
docs/                 Architecture, reference analysis and screenshots
```

## Local development

Requires Node.js 18.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

- `npm run build` builds the production site.
- `npm run start` serves the production build.
- `npm run typecheck` runs TypeScript checks.
- `npm run test:e2e` runs the Playwright suite (builds and starts the site automatically). The first run needs `npx playwright install chromium`.

Screenshots for review are written to `docs/screenshots/` by `tests/screenshots.spec.ts`.

## Configure the public domain

Set `NEXT_PUBLIC_SITE_URL` to the production address, for example `https://events.example.org`. It is used for canonical links and social previews (`og:url`, `og:image`, `twitter:image`). If it is not set, the current Vercel address is used.

After deployment, check that `/events/pray-and-work` and `/assets/event-poster.png` load over HTTPS, then request a fresh scrape in the Facebook and X/Twitter preview tools. WhatsApp uses Open Graph tags when it creates a link preview, so cached previews may need time to refresh.

## Deploy on Vercel

1. In Vercel, import this repository.
2. Vercel detects Next.js from `vercel.json`. Keep the default build command (`next build`) and output settings.
3. No environment variables are required. Add `NEXT_PUBLIC_SITE_URL` only if the public domain changes.
4. Deploy, then add the production domain in Vercel.
5. Confirm that `/`, `/events/pray-and-work` and `/assets/event-poster.png` are reachable.

The older static-site setup (no build, project root as output) and Render Static Sites no longer work, because the site is now a Next.js app.

## Test the calendar download

On `/events/pray-and-work`, choose **Add event to calendar** and open the `.ics` file in a text editor. It should contain `DTSTART:20270103T060000Z` (09:00 EAT) and `DTEND:20270103T080000Z` (11:00 EAT), a generated UTC `DTSTAMP`, and the expected summary, description and venue. Importing it into a calendar app should show Sunday, 3 January 2027 at 9:00 AM in the local timezone.

## Placeholders

Church facts that the church has not yet confirmed are shown as labelled placeholders (for example "To be confirmed"). Do not publish those values until they are verified.

## Giving (M-Pesa)

Giving is switched off. `lib/giving.ts` sets `GIVING_READY = false`, so:

- `/giving` shows a placeholder page.
- No menu item, footer link or home-page button links to giving.
- Till, Paybill and Send Money numbers are all `null`. A method appears only when its number and registered name are both set.

M-Pesa server settings are listed in `.env.example` (all empty). Real values go in Vercel project settings or a local `.env.local`, never in the repository and never with a `NEXT_PUBLIC_` prefix.

Not yet built: the STK Push client, the status and callback routes, and rate limiting. They are waiting for the Safaricom Daraja documentation to be checked. Go-live steps will be added to this section when that work is done.

To switch giving off quickly after it goes live, set `GIVING_READY = false` in `lib/giving.ts` and redeploy.
