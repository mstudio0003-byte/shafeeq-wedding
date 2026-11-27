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
| `google-apps-script/Code.gs` | Server side that writes RSVPs into the Google Sheet |
| `vercel.json` | If this repo is also deployed to Vercel, forwards every URL to the GitHub Pages site above |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

`qa/`, `.backup/` and `.vscode/` are local tooling and are not published.

## RSVP → Google Sheets

The RSVP form posts to a Google Apps Script web app, which appends each
submission as a row in
[this spreadsheet](https://docs.google.com/spreadsheets/d/1twObf3BpRNGlJbu_3yAjhr-a2BNOPoKqR608NgqtL44/edit).
Columns are matched by what their headers contain (Name / Phone-Email /
Guests / Attend / Note), and a **Timestamp** column is filled automatically
if one exists. If the tab is empty, the standard headers are written for you.

### One-time setup (about 2 minutes)

1. Open the spreadsheet → **Extensions → Apps Script**.
2. Delete the placeholder code, paste the contents of
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs), and save.
3. Click **Deploy → New deployment**, choose type **Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Authorise it when Google asks (choose your account → *Advanced* →
   *Go to project* → *Allow*).
5. Copy the **Web app URL** — it ends in `/exec`.
6. Paste that URL into the RSVP form's `data-endpoint` attribute in
   `index.html`, then commit and push.
7. Check it: open the `/exec` URL in a browser. It should show
   `{"result":"ok","service":"rsvp"}`.
8. Send a test RSVP from the site and confirm the row appears in the sheet.

To get an email for every RSVP, set `NOTIFY_EMAIL` at the top of `Code.gs`
to your address and redeploy (or just leave the sheet open).

**Privacy:** the script runs as the sheet owner, so the spreadsheet does
**not** need to be shared publicly. Set its access to *Restricted* once set
up — it will contain guests' phone numbers and email addresses.

**Note:** the `/exec` URL is public by nature (it is in the page source).
The script ignores honeypot spam and validates input, but treat it like any
public form endpoint.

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

- The page is a static front end — no build step. The only server-side
  piece is the optional Google Apps Script RSVP endpoint described above.
- All asset paths are relative, so the site works at any URL path.
- Music playback is user-initiated (browser autoplay policies) and the button
  reports a readable message if `music.mp3` cannot be loaded.
- Calendar files are served as `text/calendar`, so the download links open
  directly in most calendar apps.
