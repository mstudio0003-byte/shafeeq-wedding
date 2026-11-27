# Shafeeq & Ifrath Ziya — Wedding Invitation

A single-page, responsive digital wedding invitation.

**Live site:** https://mstudio0003-byte.github.io/shafeeq-wedding/

## What's here

| File | Purpose |
| --- | --- |
| `index.html` | The invitation page (entry point) |
| `style.css` | All styling and responsive layout |
| `bismillha.png`, `gold-ring.png`, `image.jpeg` | Artwork used by the page |
| `music.mp3` | Optional background music (starts on tap, never autoplays) |
| `nikkah.ics`, `reception.ics` | "Add to calendar" downloads |
| `share-card.jpg` | 1200×630 link-preview image used by `og:image` |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

`qa/`, `.backup/` and `.vscode/` are local tooling and are not published.

## Updating the invitation

1. Edit `index.html` and/or `style.css`.
2. Commit and push:

   ```sh
   git add -A
   git commit -m "Update invitation"
   git push
   ```

GitHub Pages redeploys automatically within a minute or so.

## Notes

- The page is fully static — no build step, no server-side code.
- All asset paths are relative, so the site works at any URL path.
- Music playback is user-initiated (browser autoplay policies) and the button
  reports a readable message if `music.mp3` cannot be loaded.
- Calendar files are served as `text/calendar`, so the download links open
  directly in most calendar apps.
