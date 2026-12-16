# Chinwe & Ogbonnaya — Wedding Website

A digital wedding experience for **Chinwe Favour & Ogbonnaya Noble**, Saturday 19 December 2026, RCCG Jesus Court Parish, Rivers State (ceremony and reception at the same venue).

Guests can read the invitation, follow the love story, get directions, add the ceremony to their calendar, browse the gallery, RSVP, and upload their own photos and videos.

**Everything guests send goes to the couple's Google Drive:**
- **Photos & videos**: a private Drive folder.
- **RSVPs**: a Google Sheet in that same folder (one row per response).

There is no admin dashboard and no database. The couple open the Drive folder and the Sheet like any other Google file.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript. The homepage is static, for fast loads on mobile data |
| Styling / motion | Tailwind CSS v4, Motion (Framer Motion), honouring reduced-motion |
| Guest uploads | Google Drive API v3, resumable uploads, OAuth |
| RSVPs | Google Sheets API v4 (append, `RAW` input so guest text is never run as a formula) |

All wedding content lives in **`src/content/wedding.ts`**. Gallery photos are listed in `src/content/photos.ts`.

## How a guest upload reaches Google Drive

1. The guest picks files. The browser checks type (JPEG, PNG, WebP, HEIC, GIF, MP4, MOV, WebM, 3GP) and size (photos ≤ 30 MB, videos ≤ 750 MB, ≤ 20 per batch).
2. `POST /api/uploads/sign` re-checks on the server and opens one **Drive resumable-upload session** per file in the couple's private folder. The browser only receives that one-file upload URL, never a Google password or token.
3. The browser uploads **directly to Google Drive** with a progress bar. Large videos never pass through the website's server.
4. `POST /api/uploads/complete` asks Drive about each file. It checks that the file is in the folder, belongs to this upload batch, has the declared size, and starts with a real photo/video signature. Good files are marked *verified*; anything else (e.g. a web page renamed `.jpg`) goes to the Drive trash.
5. Files are named like `2026-12-19 1432 — Guest Name — a1b2c3d4.jpg`. The guest's caption is saved in the file's Drive description.

## Why the folder link alone isn't enough

A Drive link (e.g. `…/folders/12qCN8X41QN-Bupujo7xCKwoV0nuueTnG`) contains the folder's **ID**, but it only gives **view** access. To put files into Drive, the website must act on behalf of the Google account that owns the folder, and Google requires that account to approve it once. `npm run google:connect` does exactly that: one sign-in, one "Allow".

## Setup (≈ 20 minutes, done once)

### 1. Google Cloud project
1. Go to [console.cloud.google.com](https://console.cloud.google.com/), create a project, and **enable the Google Drive API and the Google Sheets API**.
2. **OAuth consent screen**: User type *External*. Fill in the app name, then **Publish app → In production**. Refresh tokens for apps left in *Testing* stop working after 7 days.
3. **Credentials → Create credentials → OAuth client ID → Desktop app.** Copy the ID and secret into `.env.local` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

### 2. Connect the couple's Google account
The developer runs this; the **client** (who owns the Google account) only has to click a link.
```bash
npm install
npm run google:connect
```
1. Send the printed link to the client. They open it on any device, sign in **with the Google account that should receive the uploads**, and click **Allow**. Google lists the access as *only the specific Drive files you use with this app*.
2. Their browser then shows a "This site can't be reached" page. That's expected. They copy the **full address** from the address bar (it starts with `http://127.0.0.1:53682/callback?…`) and send it back to you.
3. Paste it into the waiting terminal within a few minutes. It works once and expires quickly.

The script then:
- creates a private folder *"Guest Memories — Chinwe & Ogbonnaya (private)"*,
- creates the sheet *"RSVPs — Chinwe & Ogbonnaya"* inside it,
- prints `GOOGLE_REFRESH_TOKEN`, `GOOGLE_DRIVE_FOLDER_ID` and `GOOGLE_RSVP_SHEET_ID`.

To use a folder the couple already own instead: `npm run google:connect -- --folder <FOLDER_ID>`. The folder **must not** be shared with "Anyone with the link"; the script refuses public folders, because guest uploads would inherit that. Using an existing folder needs wider Drive permission, so Google shows an "unverified app" notice that the owner can click through.

Uploads count against the account's Google storage (15 GB free). Consider Google One if many guests will upload videos.

### 3. Deploy to Render
The site lives at **https://icohn-2026.onrender.com**. `render.yaml` holds the settings.
1. Push the repository to GitHub. On [render.com](https://render.com), choose **New → Blueprint** and pick the repo. Render reads `render.yaml`: a Node web service called `icohn-2026`, Node 22, `npm ci && npm run build`, then `npm start`.
2. When asked, paste the five `GOOGLE_*` secrets from `npm run google:connect`. Never set `GOOGLE_API_BASE` / `GOOGLE_TOKEN_URL` in production; they exist only for local testing.
3. **Plan:** `render.yaml` uses **Starter**. The **free** plan sleeps after 15 minutes without visitors, and the next guest then waits about a minute for the page. If you use free while building, switch to Starter before sending invitations.
4. The site can go live before Google is connected. Everything works except RSVPs and uploads, which show a "try again later" error until the secrets are added.
5. **Before sharing the link:** RSVP once and upload one photo and one video from a phone, then confirm they appear in the Sheet and the Drive folder.

**Google consent screen (Branding)** uses these addresses:
- Home page: `https://icohn-2026.onrender.com`
- Privacy policy: `https://icohn-2026.onrender.com/privacy`
- Terms of service: `https://icohn-2026.onrender.com/terms`
- Authorised domain: `icohn-2026.onrender.com`

Don't upload a logo: that triggers Google's brand verification.

### Optional
- **Maps**: works without a key. For the official embed, create a *Maps Embed API* key restricted to your domain and set `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`. Add the church's Place ID or coordinates in `src/content/wedding.ts` for pinpoint directions.
- **Invitation-only RSVP**: set `RSVP_INVITE_CODE`.

## Local development
```bash
cp .env.example .env.local   # fill in the Google values
npm run dev                  # http://localhost:3000
```

## Still needed from the couple
- [ ] Church location pin (Google Maps share link) for exact directions
- [ ] Ceremony end time (calendar entries assume 2:00 PM) and reception start time, if fixed
- [ ] Love story text and a short message to guests (`src/content/wedding.ts`)
- [ ] Traditional wedding details, if it should appear
- [ ] RSVP deadline; whether plus-ones are allowed
- [ ] Hashtag and social links (optional)
- [ ] Background music: "Obim" by Timi Dakolo ft. Ebuka & Noble Igwe (`public/audio/obim.m4a`), chosen by the couple. It's a commercial recording: get the rights holders' permission before the site is public. To change it, replace the file and update `music` in `src/content/wedding.ts`.
