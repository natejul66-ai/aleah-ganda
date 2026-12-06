# Code review: flaws found and changes made

The uploaded project was a working-looking prototype, but it did not meet several requirements in the original brief. The previous screenshots and README described a custom Inkwell/Side B design rather than the requested Gmail + Spotify experience.

## Fixed in this revision

| Priority | Flaw in uploaded project | Change |
|---|---|---|
| High | The interface was branded **Inkwell Mail**, not Gmail. | Updated page title, header brand, favicon, and Gmail-style color palette. |
| High | The music view was branded **Side B**, not Spotify. | Renamed the full-window view to Spotify. |
| High | The requested playlist was named **Ale**. | Changed the fallback title to **Your playlist** and allow Spotify oEmbed metadata to supply its actual title and cover when available. |
| High | The music library included unrelated demo loops and unrelated Spotify sample playlists/tracks. | Removed those seeded playlists and tracks. The library starts with the requested playlist. |
| High | The Spotify embed area could remain short and leave large unused areas. | Made the embed slot fill the main player area, hid the queue panel while the playlist embed is active, and hid the duplicate custom bottom bar in full-window mode. |
| High | The supplied playlist share URL was reduced to an ID. | Stored the full supplied URL for the Open in Spotify link while retaining the playlist ID for the embed URI. |
| High | The uploaded seed data had only 15 messages, including three prewritten letters. | Added 208 ordinary sample messages and replaced the old three letters with 30 blank letter slots. |
| High | The 30-letter requirement was not met. | Seed now contains exactly 220 ordinary messages and 30 blank editable letter slots, 250 total. |
| Medium | Older localStorage data would keep the old small inbox after the code update. | Added a one-time seed migration. It preserves existing messages and drafts, removes only the three untouched built-in letter examples, retains edited versions as ordinary mail, and adds 30 blank letter slots plus enough ordinary samples to reach 250 where possible. |
| Medium | Blank letters had no clear editing label or row preview. | Added **Edit letter**, a blank-state instruction, and a row preview for empty letter slots. |
| Medium | The reader's More menu labeled a message **Mark as read** but always marked it unread. | Corrected the action to toggle the current message's read state. |
| Medium | Backup export revoked its object URL immediately after triggering download. | Delayed URL revocation to give the browser time to start the download. |
| Medium | The old screenshots showed the previous interface and were misleading after changes. | Removed stale screenshots from the updated package. |
| Medium | The old library offered local-only New playlist and rename controls despite having no real Spotify catalog or account connection. | Removed those misleading controls. The embedded Spotify playlist remains the playback source. |
| Medium | README and test report included claims that were not independently verified in this revision. | Rewrote both documents to separate completed static checks from unverified browser and Spotify behavior. |

## Remaining limitations

1. **Not pixel-perfect.** The new layout and palette are closer to Gmail, but the icons are independent SVG recreations, not Google's proprietary source assets. Some spacing and interaction details still differ from Gmail.
2. **Not a real Gmail client.** No Google sign-in, Gmail API connection, inbox sync, or real email delivery exists. Send is a local simulation.
3. **Spotify controls are limited by the official embed.** The embed handles actual playback. The page cannot guarantee full-track playback or expose every Spotify control through the embed.
4. **Spotify playback was not verified.** The browser environment blocked access to Spotify.
5. **Browser interaction testing was blocked.** Chromium navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR`, so no end-to-end browser pass is claimed.
6. **Scheduled messages need the page open.** The local scheduler checks due messages while the app is running.
7. **Storage is local to one browser.** It does not sync between devices. Large attachments are limited to 500 KB each.
8. **Rich-text editing uses `document.execCommand`.** Browsers still support it in many environments, but it is deprecated. It should be replaced with a maintained editor implementation if advanced rich-text behavior becomes a priority.

## Dataset audit

The new `data.js` seed was evaluated independently with Node:

- 250 total messages
- 220 ordinary messages
- 30 letter slots
- 30 letter slots with empty bodies
- 250 unique IDs
- 250 unique subjects
- 220 unique ordinary message bodies

All sample email addresses use the reserved `.example` domain.


## Mobile layout correction (2026-12-07)

The supplied Android screenshot showed the desktop brand and oversized sidebar controls on a narrow display. The visible brand contradicted the existing <=800px rule that should hide it. This points to the phone layout stylesheet/breakpoint not taking effect in the served page, or the browser using an unexpectedly wide layout viewport. The mobile rules now also apply through 1100px, are duplicated in the primary stylesheet as a fallback if `responsive.css` is not served, and the stylesheet links use a new query string to avoid stale cached CSS. The viewport meta tag remains `width=device-width, initial-scale=1, viewport-fit=cover`.

This is a source-level correction. A live Android browser test was not available in this environment, so the screenshot after replacement still needs confirmation on the user's device.
