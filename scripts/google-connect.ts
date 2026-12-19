/**
 * One-time setup: connects the couple's Google account so guest uploads are
 * saved to their Google Drive and RSVPs go into a Google Sheet beside them.
 * The person running this (e.g. the developer) doesn't need to own the Drive:
 * the account owner just signs in once via the printed link, from any device.
 *
 *   npm run google:connect                 creates a new private folder (recommended)
 *   npm run google:connect -- --folder ID  uses an existing folder you own
 *   npm run google:connect -- --folder ID --allow-public
 *                                          uses a folder you can edit, even if link-shared
 *
 * Requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (an OAuth client of type
 * "Desktop app") in .env.local. Prints the values to put in your hosting
 * provider's environment variables.
 */
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { createInterface } from "node:readline";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first (see README → Google Drive).");
  process.exit(1);
}

const folderArg = process.argv.indexOf("--folder");
const existingFolder = folderArg > -1 ? process.argv[folderArg + 1] : undefined;
// Accept a folder shared with "anyone with the link" (uploads will be visible to anyone with it).
const allowPublic = process.argv.includes("--allow-public");
const FOLDER_NAME = "Guest Memories — Chinwe & Ogbonnaya (private)";

// drive.file only lets the website touch files it created itself: the least
// access possible. Using an existing folder needs the broader drive scope.
const scope = existingFolder
  ? "https://www.googleapis.com/auth/drive"
  : "https://www.googleapis.com/auth/drive.file";

const PORT = 53682;
const redirectUri = `http://127.0.0.1:${PORT}/callback`;
const state = randomBytes(16).toString("hex");

const authUrl =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope,
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();

/** Pulls the authorisation code out of the address Google redirected to. */
function codeFrom(address: string): string {
  const url = new URL(address.trim(), redirectUri);
  const err = url.searchParams.get("error");
  if (err) throw new Error(`Google sign-in was not completed: ${err}`);
  if (url.searchParams.get("state") !== state) throw new Error("That address is from a different sign-in attempt.");
  const got = url.searchParams.get("code");
  if (!got) throw new Error("That address has no code in it. Copy the full address from the browser bar.");
  return got;
}

/**
 * Two ways to finish, whichever happens first:
 *  - same computer: Google redirects to this script's local listener;
 *  - client on another device: their browser shows a "can't be reached" page
 *    after they click Allow. They copy the full address from the address bar
 *    and send it to you, and you paste it here (it expires in a few minutes).
 */
const code = await new Promise<string>((resolve, reject) => {
  let rl: ReturnType<typeof createInterface> | null = null;
  const finish = (fn: () => void) => {
    server.close();
    rl?.close();
    fn();
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", redirectUri);
    if (url.pathname !== "/callback") {
      res.writeHead(404).end();
      return;
    }
    try {
      const got = codeFrom(url.toString());
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h2>Connected ✓</h2><p>You can close this tab.</p>");
      finish(() => resolve(got));
    } catch (e) {
      res.writeHead(400).end("Authorisation failed. Please run the command again.");
      finish(() => reject(e));
    }
  });
  server.listen(PORT, "127.0.0.1", () => {
    console.log("\n1. The Google account that should RECEIVE the uploads must open this link and click Allow:\n");
    console.log(authUrl + "\n");
    console.log("   • Same computer: it finishes automatically.");
    console.log("   • Client on their own phone/laptop: after Allow they'll see a \"site can't be reached\" page.");
    console.log("     That's expected. Ask them to copy the FULL address from the address bar and send it to you.\n");
    rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question("   Paste that address here (or wait if signing in on this computer): ", (answer) => {
      try {
        const got = codeFrom(answer);
        finish(() => resolve(got));
      } catch (e) {
        finish(() => reject(e));
      }
    });
  });
});

const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  }),
});
const tokens = (await tokenRes.json()) as { access_token?: string; refresh_token?: string; error?: string };
if (!tokens.refresh_token || !tokens.access_token) {
  console.error("Google didn't return a refresh token:", tokens.error ?? tokens);
  process.exit(1);
}
const auth = { Authorization: `Bearer ${tokens.access_token}` };

let folderId = existingFolder;
if (folderId) {
  // Guest uploads must stay private: refuse folders shared with "anyone with the link".
  const permsRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${folderId}/permissions?fields=permissions(type,role)`,
    { headers: auth },
  );
  if (!permsRes.ok && !allowPublic) {
    console.error(`Couldn't open folder ${folderId} (${permsRes.status}). Check the ID and that this account owns it.`);
    process.exit(1);
  }
  // Editors may not be allowed to read sharing settings; with --allow-public that's fine.
  const perms = (permsRes.ok ? await permsRes.json() : { permissions: [] }) as { permissions: { type: string }[] };
  const capRes = await fetch(`https://www.googleapis.com/drive/v3/files/${folderId}?fields=name,capabilities(canAddChildren)`, {
    headers: auth,
  });
  const cap = (await capRes.json()) as { name?: string; capabilities?: { canAddChildren?: boolean } };
  if (!cap.capabilities?.canAddChildren) {
    console.error(
      `\n✗ This Google account can't add files to "${cap.name ?? folderId}".\n` +
        "  Ask the folder's owner to share it with this account as Editor, then run this again.",
    );
    process.exit(1);
  }
  console.log(`2. Using folder "${cap.name}" (this account can add files).`);
  if (allowPublic && perms.permissions.some((p) => p.type === "anyone")) {
    console.warn("   ⚠ The folder is shared with 'Anyone with the link': guest uploads will be visible to anyone with that link.");
  } else if (perms.permissions.some((p) => p.type === "anyone")) {
    console.error(
      "\n✗ That folder is shared with 'Anyone with the link', so guests' private uploads would be public.\n" +
        "  Turn off link sharing for it, run without --folder to create a new private folder,\n" +
        "  or add --allow-public to use it anyway.",
    );
    process.exit(1);
  }
} else {
  const createRes = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" }),
  });
  if (!createRes.ok) {
    console.error("Couldn't create the Drive folder:", await createRes.text());
    process.exit(1);
  }
  folderId = ((await createRes.json()) as { id: string }).id;
  console.log(`2. Created private folder "${FOLDER_NAME}" in My Drive.`);
}

// RSVP sheet, created by this app inside the same folder.
const sheetRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({
    properties: { title: "RSVPs — Chinwe & Ogbonnaya" },
    sheets: [
      {
        properties: { title: "RSVPs", gridProperties: { frozenRowCount: 1 } },
        data: [
          {
            rowData: [
              {
                values: ["Received", "Name", "Phone", "Email", "Response", "Events", "Additional guests", "Note"].map(
                  (v) => ({ userEnteredValue: { stringValue: v }, userEnteredFormat: { textFormat: { bold: true } } }),
                ),
              },
            ],
          },
        ],
      },
    ],
  }),
});
if (!sheetRes.ok) {
  console.error("Couldn't create the RSVP sheet (is the Google Sheets API enabled?):", await sheetRes.text());
  process.exit(1);
}
const sheetId = ((await sheetRes.json()) as { spreadsheetId: string }).spreadsheetId;
const moveRes = await fetch(
  `https://www.googleapis.com/drive/v3/files/${sheetId}?addParents=${folderId}&removeParents=root&fields=id`,
  { method: "PATCH", headers: auth },
);
if (!moveRes.ok) console.warn("Note: couldn't move the RSVP sheet into the folder; it's in My Drive instead.");
console.log(`   Created RSVP sheet "RSVPs — Chinwe & Ogbonnaya".`);

console.log("\n3. Add these environment variables (keep them secret):\n");
console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
console.log(`GOOGLE_DRIVE_FOLDER_ID=${folderId}`);
console.log(`GOOGLE_RSVP_SHEET_ID=${sheetId}`);
console.log(`\nFolder: https://drive.google.com/drive/folders/${folderId}`);
console.log(`RSVPs:  https://docs.google.com/spreadsheets/d/${sheetId}\n`);
