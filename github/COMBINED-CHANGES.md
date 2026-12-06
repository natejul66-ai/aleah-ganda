# Combined refinement notes

## Source selection
- Claude project: retained as the application base because it contains the fuller mail workflow, data migration, 30 editable blank letter slots, and Spotify player.
- Alternate `combi.zip`: used as the source for the complete multicolor Gmail SVG mark.

## What changed
- Replaced the Claude header mark with the exact multicolor mark from the alternate project.
- Reused the same mark in `assets/images/logo.svg` and the favicon.
- Kept the 250-message Claude dataset and its existing data schema.
- Kept the preloaded Spotify playlist and the official Spotify embed implementation.
- Kept the local-only mail simulation and existing storage migration.
- Refined mobile header behavior so the Gmail mark stays visible while the wordmark hides.
- Limited phone-only layout collapse to screens at or below 800 CSS pixels.
- Added cache-busting query strings to stylesheet links.

## Limitations
- This remains a local mail simulation. It does not connect to a Gmail account or send real email.
- Spotify playback is controlled by Spotify's embed and remains subject to Spotify account, region, browser, and autoplay restrictions.
- A live browser test was not possible because the Playwright Chromium executable was unavailable.
