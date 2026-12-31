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

On `/events/pray-and-work`, choose **Add event to calendar** and open the `.ics` file in a text editor. It should contain `DTSTART:20270103T060000Z` (09:00 EAT) and `DTEND:20270103T100000Z` (13:00 EAT), a generated UTC `DTSTAMP`, and the expected summary, description and venue. Importing it into a calendar app should show Sunday, 3 January 2027 at 9:00 AM in the local timezone.

## Placeholders

`CHURCH_SITE_READY` in `lib/site.ts` is `false` until the church supplies its content. While it is `false`, `/` redirects to the event page, and the menu and footer hide unfinished pages, contact details and the newsletter form. Set it to `true` to restore the full site.

Church facts that the church has not yet confirmed are shown as labelled placeholders (for example "To be confirmed"). Do not publish those values until they are verified.

## Giving (M-Pesa)

Giving is switched off. `lib/giving.ts` sets `GIVING_READY = false`, so:

- `/giving` shows a placeholder page.
- No menu item, footer link or home-page button links to giving.
- `/api/mpesa/stk`, `/api/mpesa/status`, and `/api/mpesa/callback/[secret]` return 404.
- Till, Paybill, Paybill account reference, and Send Money details are all `null`. A manual method appears only when its number and registered name are both set.

M-Pesa settings are listed in `.env.example` (all empty). Add real values only in Vercel project settings or local `.env.local`; never commit them and never use a `NEXT_PUBLIC_` prefix. `MPESA_ENV` must be `sandbox` or `production`, and `MPESA_TYPE` must be `paybill` or `till`. A Till setup also requires `MPESA_TILL`. Set `MPESA_CALLBACK_SECRET` to a random URL-safe secret of at least 24 characters. Set `MPESA_RATE_LIMIT_READY=true` only after the durable WAF limits described below are configured and tested. The amount bounds are whole shillings and default to the Safaricom documented KSh 1–250,000 range; `MPESA_MIN_AMOUNT` and `MPESA_MAX_AMOUNT` can narrow that range.

### Sandbox testing

1. Create a Daraja sandbox app with M-Pesa Express enabled and use only the credentials and test values shown in that app/simulator. Do not copy sandbox values into production settings.
2. Set the server-only variables in `.env.local` with `MPESA_ENV=sandbox`, the sandbox consumer key, consumer secret, passkey, shortcode, and transaction type. For Till, include its sandbox Till number. Set a random callback secret and a publicly reachable HTTPS `NEXT_PUBLIC_SITE_URL` only for remote callback testing.
3. Keep `GIVING_READY = false` while configuring. For local integration tests only, temporarily enable it in a disposable worktree after entering sandbox-only test configuration, then restore it. Never commit credentials or enable real giving before approval.
4. Use the Daraja simulator and the church page to test accepted prompts, approvals, cancellations, and unreachable-phone timeouts. A push acknowledgement is not a payment. The page only says paid after an STK Query response reports `ResultCode = 0`; a callback alone never proves payment.
5. Run `npm run typecheck`, `npm run build`, and `npm run test:e2e`. Tests mock Daraja and never contact Safaricom.

The OAuth token is cached in process memory until shortly before its expiry. Server code sends the STK request and query only; the browser receives the CheckoutRequestID and status. Phone numbers, credentials, access tokens, passkeys, and raw Daraja request bodies are never logged or persisted. The page never accepts an M-Pesa PIN.

### Rate limiting

The phone prompt must not be enabled until durable rate limits are configured for both client IP and a one-way hash of the normalized phone number. The app fails closed when its durable limiter is unavailable. Vercel WAF rate limiting is available as a candidate; owner approval is required before adding its SDK or enabling any usage-priced configuration. A per-IP dashboard rule alone does not satisfy the per-phone limit.

### Go-live checklist

1. Obtain and verify the church's Till or Paybill details and registered M-Pesa name. Fill the matching fields in `lib/giving.ts`; do not enable a method until the number and name are verified. Confirm the Paybill account reference if used.
2. Obtain Safaricom production approval for the Lipa na M-Pesa Online product and the correct production shortcode/Passkey. Set `MPESA_ENV=production` and production credentials in Vercel environment settings only.
3. Configure the approved durable IP and phone rate limiter, confirm the public HTTPS callback URL, and verify that callback requests are acknowledged while status is confirmed through STK Query.
4. Run the full mocked test suite and a controlled live check with church authorization. Confirm the registered name appears correctly on a real prompt, and confirm a payment only from the STK Query result.
5. Set `GIVING_READY = true` only after the manual details, Daraja settings, rate limits, and production checks are verified. Deploy, then confirm `/giving`, all visible manual instructions, the phone prompt, and every API route.

### Switch giving off quickly

Set `GIVING_READY = false` in `lib/giving.ts` and redeploy. This restores the placeholder, removes giving navigation links, and makes all three API routes return 404. Also disable the Daraja app or revoke its credentials in Safaricom/Vercel if credentials may have been exposed.

To switch giving off quickly after it goes live, set `GIVING_READY = false` in `lib/giving.ts` and redeploy.
