# Website review pack

Screenshots of every page on branch `feature/mpesa-giving` (PR #5), taken from a production build.
Each page has a desktop and a mobile image in `screenshots/`.

| Page | Route | Status | Screenshot (desktop / mobile) |
| --- | --- | --- | --- |
| Church home | `/` | Built: announcement, hero, mission, statistics placeholders, ministries, event card, stories, sermons, contact | `home-desktop.png` / `home-mobile.png` |
| Pray & Work! event | `/events/pray-and-work` | Built: poster, countdown, calendar download, directions | `event-desktop.png` / `event-mobile.png` |
| Sermons & Media | `/media` | Built: subscribe and watch buttons; video list empty until verified | `media-desktop.png` / `media-mobile.png` |
| Give / Get Involved | `/giving` | Placeholder (giving switched off until details are confirmed) | `giving-desktop.png` / `giving-mobile.png` |
| About Our Church | `/about` | Placeholder | `about-desktop.png` / `about-mobile.png` |
| Our History | `/about/history` | Placeholder | `about-history-desktop.png` / `about-history-mobile.png` |
| Pastors & Leadership | `/about/leadership` | Placeholder | `about-leadership-desktop.png` / `about-leadership-mobile.png` |
| Beliefs & Values | `/about/beliefs` | Placeholder | `about-beliefs-desktop.png` / `about-beliefs-mobile.png` |
| Ministries | `/ministries` | Placeholder | `ministries-desktop.png` / `ministries-mobile.png` |
| Stories & Testimonies | `/stories` | Placeholder | `stories-desktop.png` / `stories-mobile.png` |
| Resources | `/resources` | Placeholder | `resources-desktop.png` / `resources-mobile.png` |
| Contact | `/contact` | Placeholder | `contact-desktop.png` / `contact-mobile.png` |
| FAQ | `/faq` | Placeholder | `faq-desktop.png` / `faq-mobile.png` |
| Privacy Policy | `/privacy` | Placeholder | `privacy-desktop.png` / `privacy-mobile.png` |
| Terms & Conditions | `/terms` | Placeholder | `terms-desktop.png` / `terms-mobile.png` |

## Not shown here

- **Home page (`/`)**: it currently redirects to the event page, because `CHURCH_SITE_READY` is `false`. No screenshot is included. Switch the flag to see it.
- **Giving form and STK prompt**: hidden while giving is switched off.

## Regenerate

```bash
npm run build && npx playwright test tests/screenshots.spec.ts
```
