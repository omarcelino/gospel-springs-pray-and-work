# Reference design analysis: Global Development Group

Reference: <https://globaldevelopmentgroup.org/> (reviewed 31 December 2026)

## What the reference does

### Global shell and navigation

- A persistent, full-width header anchors the experience. The primary navigation is organized by destination, with secondary links revealed for About, Projects, Stories, Partnership/Give, and Contact. On narrow screens, the same hierarchy is exposed through a menu control.
- The About group contains organizational background, history, team, resources, and transparency. Projects and Stories each provide a dedicated search destination. Contact groups contact, FAQ, and feedback.
- The home page begins with an announcement, then transitions directly into a broad image-led hero and its mission statement. The text extraction does not expose exact header dimensions, colors, or animation behavior; those need visual browser comparison during implementation.

### Homepage content order and browsing patterns

1. Announcement headline and short supporting sentence.
2. Large photographic hero presentation with a concise mission statement and supporting introduction.
3. Impact band with four prominent measures and labels.
4. About content, followed by supporting mission, donation-impact, and selection information.
5. A featured urgent-project call to action.
6. Project discovery heading, short guidance, search field, and action.
7. Story cards with date, title, excerpt, and read-more links.
8. Newsletter subscription, followed by a separate story-search area.
9. Partnership call to action.
10. Contact form and policy link.
11. Multi-column, organization-specific footer content with contact details, postal address, policies, repeated newsletter signup, legal copy, and copyright.

The page pairs narrative sections with clear browse/search entry points. Project and story result pages are directories: Stories exposes keyword and country filtering, a result count/order, a card list, and pagination. FAQ uses a question-and-answer accordion. The internal About page has a page title, short labeled content blocks (vision, mission, approach, accountability), and the same large footer shell.

### Visual and interaction cues to carry across

- Use the same broad rhythm: announcement, expansive hero, strong impact strip, alternating narrative and browse sections, then conversion calls to action and a dense footer.
- Preserve the reference's distinction between editorial storytelling cards and practical directory/search controls. Make search and filters visible and easy to reach rather than burying them in a generic grid.
- Carry the global header hierarchy into desktop dropdowns and a touch-friendly mobile menu. Keep submenu destinations available by keyboard as well as pointer.
- For Gospel Springs, use the requested deep navy, royal purple, gold, and light neutral palette. Use the supplied event poster and speaker photo only in their event context. Until authentic church photos are provided, use visibly labeled image placeholders rather than implying stock images show this congregation.
- Keep statistics factual: no counts or impact claims are supplied, so the first implementation should show clearly labeled pending-content placeholders or omit numeric claims until verified.

## Church adaptation map

| Reference pattern | Gospel Springs use |
| --- | --- |
| About dropdown and profile pages | About Our Church, Our History, Pastors & Leadership, Beliefs & Values |
| Project directory and search | Ministry directory with category filters; ministry categories marked as proposed pending confirmation |
| Project/event feature | Upcoming and past events; preserve Pray & Work as a dedicated detail page |
| Story directory and search | Church news, testimonies, outreach, announcements, and galleries with search/category filters |
| Partnership and donation CTA | Give / Get Involved with verified-details placeholders and no payment details until supplied |
| Resources | Sermons, videos, teaching resources, and YouTube links/embeds once verified |
| FAQ and Contact | Church FAQ, contact form, prayer-request path, address/directions, and clearly marked phone/email placeholders |
| Dense multi-column footer | Church identity, complete navigation, verified contacts, newsletter, policies, and copyright |

## Limits of this inspection

The reference homepage and internal About, Stories, and FAQ pages were inspected. The web text view provides section order, labels, and links, but not a reliable pixel-level capture of layout, responsive breakpoints, colors, or dropdown motion. A visual comparison pass with browser screenshots is required during implementation. The Projects route did not load through the inspection browser; its home-page search entry and Stories directory behavior were available for structural comparison.
