# Website architecture

## Stack

- **Next.js 15** (App Router) with **React 19** and **TypeScript**.
- **Material UI (MUI) v7** as the component library, styled with **Emotion** through `@mui/material-nextjs` (App Router cache provider).
- **MUI Icons** for interface icons.
- **Next.js Image** for optimised posters and photos (`public/assets/`).
- **Vercel** for hosting. No database, no paid services, no environment variables are required.
- **Playwright** for browser tests and review screenshots.

Tailwind CSS is not used.

## Design system

- `lib/palette.ts` holds the identity colours: deep navy `#090b1c`, royal purple `#4a2a6c`, gold `#d8b66c`, cream and light neutral surfaces.
- `lib/theme.ts` is the customised MUI theme. It replaces MUI's default purple with the Gospel Springs palette, sets Material 3-inspired shapes (12px radius, pill buttons), and uses Playfair Display for headings and DM Sans for body text.
- Shared components live in `components/`: header with dropdowns and mobile drawer, footer, section heading, and labelled placeholders (`ToConfirm`, `ImagePlaceholder`).

## Structure and routes

| Route | Source | Status |
| --- | --- | --- |
| `/` | `app/page.tsx` | Church home, reference section order, placeholders for unconfirmed content |
| `/events/pray-and-work` | `app/events/pray-and-work/` | Live: poster, countdown, calendar download, directions, metadata |
| Placeholder routes (About, Ministries, Events, Stories, Resources, Giving, Contact, FAQ, Privacy, Terms) | `app/[...slug]/page.tsx` + `PLACEHOLDER_ROUTES` in `lib/site.ts` | Stub pages; unknown paths return 404 |

Navigation is defined once in `NAV` (`lib/site.ts`) and drives the header, the mobile drawer and the footer.

## Shared data

- `lib/site.ts`: site identity, navigation, placeholder route list.
- `lib/event.ts`: Pray & Work! event data (times, venue, map link, speaker) and the `.ics` builder. The builder keeps the original guard that the published start and end times are exact.

## Client and server components

- Server by default: layout, pages, footer.
- Client (`'use client'`): header (menus need state), `Countdown`, `AddToCalendarButton`, `ThemeRegistry`.
- The countdown renders `--` until mounted, so server and client HTML match.

## Responsive behaviour

- Inline desktop navigation appears at the `xl` breakpoint (1536px and up). Below that, the drawer is used.
- The "Join Pray & Work!" button shows from `md` (900px).
- Playwright checks for horizontal overflow on home and event pages at desktop and mobile sizes.

## Future CMS readiness

Content is currently typed TypeScript data and JSX. To add a CMS later, move `NAV`, `PLACEHOLDER_ROUTES`, event data and home-page content into a content source (for example MDX files or a headless CMS) without changing the component layer. Events, ministries, sermons, stories, announcements, leadership profiles and gallery images are the expected collections.

## Open items

- Forms: the newsletter form is shown but disabled until a delivery service is chosen. The contact form is not built yet.
- Church facts (address, phone, email, leadership, history, giving details) are placeholders. See `docs/content-requirements.md` (to be written).
- `NEXT_PUBLIC_SITE_URL` sets the public domain for metadata. It defaults to `https://pray-and-work-kitale.vercel.app`.

## YouTube integration

- Channel: OKHASO MAKOTSWE TV (`https://www.youtube.com/@okhasomakotswe`), defined in `lib/youtube.ts`.
- No YouTube Data API key is configured, so no API calls are made and no key is needed in frontend code.
- Videos are maintained by hand in `MEDIA` (`lib/youtube.ts`). The list is empty until each entry is checked against YouTube. Title, date, speaker and description are included only when confirmed.
- Embeds use the privacy-enhanced `youtube-nocookie.com` player in a responsive 16:9 frame, with a descriptive `title`.
- Thumbnails come from YouTube's public image host (`i.ytimg.com`). Each card links to "Watch on YouTube".
- Categories (Sermons, Teaching) are offered only when entries exist in that category.
- Pages: `/media` (Sermons & Media, linked from Resources in the menu) and the featured section on the home page. Both show the subscribe button and channel link even while the list is empty.
- To add the API later: call it from a server route with the key in a server-only environment variable, and cache the response. Do not expose the key to the browser.
