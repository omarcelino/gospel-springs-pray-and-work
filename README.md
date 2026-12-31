# Pray & Work! — Gospel Springs Kitale

A responsive, static event landing page for Gospel Springs Kitale's **Pray & Work!** gathering with guest speaker Pastor Mebo Praise. The event is Sunday, 3 January 2027 at 9:00 AM East Africa Time (UTC+3). The page includes event details, a live countdown, the poster and speaker photo, directions, and an iCalendar download.

## Project structure

```text
.
├── index.html
├── script.js
├── styles.css
├── README.md
└── assets/
    ├── event-poster.png
    ├── event-poster.webp
    ├── pastor-mebo-praise.png
    └── pastor-mebo-praise.webp
```

The PNG files are the source images and provide browser fallbacks. The HTML prefers the matching WebP files where supported. The event poster PNG remains the social sharing image so social crawlers can retrieve a broadly supported image format.

## Local development

No build step, package manager, framework, or backend is required. From the project root, run:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000> in a browser. A local HTTP server also makes it easier to check image requests and browser behavior than opening the HTML file directly.

## Image optimization

WebP copies were generated from the supplied PNGs at quality 88, preserving each image's original dimensions and framing:

| Image | PNG source | WebP |
| --- | ---: | ---: |
| Event poster (691 × 900) | 692 KB | 88 KB |
| Pastor Mebo Praise (383 × 570) | 320 KB | 48 KB |

The page uses `<picture>` with WebP first and the original PNG in `<img>` as fallback. Width and height attributes reserve layout space. The speaker image is lazy-loaded; the poster remains eager because it appears in the hero.

## Configure the public domain and social previews

Before production, replace `YOUR_PRODUCTION_DOMAIN.example` in the `og:url`, `og:image`, and `twitter:image` metadata in `index.html` with the real public hostname. For example, if the site is hosted at `https://events.example.org`, set `og:url` to `https://events.example.org/` and the image metadata to `https://events.example.org/assets/event-poster.png`. The `.example` host is a placeholder and must not be used as the production domain.

After deployment, verify that the page URL and poster URL both load publicly over HTTPS and return successful responses. Then use the current sharing preview/debugger for each target platform (such as Facebook Sharing Debugger and the X/Twitter Card validator where available) to request a fresh scrape. WhatsApp generally reads Open Graph metadata when its link preview is generated; send the public URL in a test chat after deployment, and account for cached previews if the metadata was recently changed.

## Deploy on Vercel

1. Import the existing repository in Vercel (or upload the project through a supported workflow).
2. Select **Other** as the framework preset.
3. Keep the build command empty; use the project root as the output directory (`.` if Vercel asks for one).
4. Deploy the static files, then add the production domain in Vercel and configure the metadata placeholders above to match it.
5. Confirm that `/`, `/assets/event-poster.png`, and `/assets/event-poster.webp` are publicly reachable.

## Deploy on Render Static Sites

1. Create a **Static Site** in Render and connect the repository.
2. Set the publish directory to `.` (the project root). No build command is needed.
3. Deploy the static files, then configure the production custom domain in Render and update the metadata placeholders in `index.html` to match.
4. Confirm that `/`, `/assets/event-poster.png`, and `/assets/event-poster.webp` are publicly reachable.

Neither host needs environment variables or a server-side runtime for this site.

## Test the calendar download

Open the deployed site or local HTTP page, choose **Add event to calendar**, and open the downloaded `.ics` file in a text editor. Check that it contains `DTSTART:20270103T060000Z` (09:00 EAT) and `DTEND:20270103T080000Z` (11:00 EAT), a dynamically generated UTC `DTSTAMP`, and the expected summary, description, and venue. Import it into a calendar application to check that it displays on Sunday, 3 January 2027 at 9:00 AM in the relevant local timezone.
