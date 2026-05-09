# Ragnar NWP 2026 Tracker

A team relay tracker for Ragnar Northwest Passage 2026 (Blaine → Langley).
Estimates leg times, projects finish based on actuals, and syncs all edits across
the team via a shared Google Sheet.

## What you'll end up with

A public URL (e.g. `https://yourname.github.io/ragnar-2026/`) that any teammate
can open on any phone or laptop. Every change saves to a Google Sheet within a
couple of seconds, and every other open browser pulls the update within 30 seconds.

No accounts, no logins. Anyone with the link can view and edit.

---

## One-time setup (≈ 30 minutes)

You'll do this once, before sharing the link with the team.

### 1. Make the Google Sheet

1. Open Google Sheets and create a new blank sheet.
2. Rename it something memorable like `Ragnar NWP 2026 State`.
3. In **row 1**, put exactly two column headers: `state` and `updated_at`.
   That's it. Don't add anything else.
4. Click **Share** (top right) → **General access** → **Anyone with the link**
   → **Editor**. Copy the share link somewhere safe (you won't actually share
   this link with teammates; SheetDB will use it).

### 2. Connect SheetDB

[SheetDB](https://sheetdb.io) is a free service that wraps a Google Sheet
with a REST API. The free tier (500 requests/month) is plenty for one race.

1. Go to [sheetdb.io](https://sheetdb.io) and sign up (Google sign-in works).
2. Click **Create new API**.
3. Paste your Google Sheet URL.
4. Authorize SheetDB to read/write your sheet.
5. Copy the API URL it gives you. It looks like
   `https://sheetdb.io/api/v1/abc123def456`. **Save this.**

> **Note:** SheetDB's free tier limits you to 500 API calls per month. With
> debounced saves (1.5 s) and a 30 s refresh interval, a 24-hour race with 12
> teammates checking in occasionally will use maybe 200 calls. You're fine.
> If you exceed it, paid plans start around $10/mo.

### 3. Set up the project locally

You need [Node.js 18+](https://nodejs.org) installed.

```bash
# Clone or unzip this project
cd ragnar-app

# Install dependencies
npm install

# Create your local environment file
cp .env.example .env.local

# Edit .env.local and paste in your SheetDB URL
# (use any text editor)
```

`.env.local` should look like:

```
VITE_SHEETDB_URL=https://sheetdb.io/api/v1/abc123def456
```

### 4. Try it locally first

```bash
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). The header should
show **synced** in the top right (not "local only"). Make a change — type
into a runner name, change a pace. After ~1.5 seconds you should see
"syncing…" then "✓ synced". Open the Google Sheet in another tab and confirm
a row was appended with your state JSON.

If it shows "local only", `.env.local` isn't being read — check the filename
exactly and restart `npm run dev`.

### 5. Push to GitHub and deploy

#### Create the repo

1. On GitHub, click **New repository**.
2. Name it whatever you like. `ragnar-2026` is suggested because it'll appear
   in the URL.
3. Make it **Public** (required for free GitHub Pages).
4. Don't initialize with a README — the project already has one.
5. After creation, follow GitHub's "push an existing repository" instructions:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/ragnar-2026.git
   git push -u origin main
   ```

#### Configure Vite for your repo name

Open `vite.config.js` and change the `base` value to match your repo name,
keeping the leading and trailing slashes:

```js
base: '/ragnar-2026/',  // change to match your repo
```

If you named the repo something other than `ragnar-2026`, update this.
**This step is required** — get this wrong and the deployed page will show
a blank screen with broken script paths.

#### Configure GitHub Pages

1. On the GitHub repo page, go to **Settings** → **Pages** (left sidebar).
2. Under **Source**, choose **Deploy from a branch**.
3. Set branch to **gh-pages** and folder to **/ (root)**.
4. Save. (The branch doesn't exist yet; we'll create it with the next step.)

#### Set the SheetDB URL as a deploy-time env var

Since `.env.local` isn't pushed to GitHub (it's gitignored — good), the
production build won't have your SheetDB URL unless you provide it at build
time. Easiest path: just hard-code it for the build.

Open `vite.config.js` and add the env value as a `define`:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/ragnar-2026/',
  define: {
    'import.meta.env.VITE_SHEETDB_URL': JSON.stringify('https://sheetdb.io/api/v1/abc123def456'),
  },
});
```

Replace the URL with yours. Yes, this puts the SheetDB URL in your built JS,
which means anyone viewing the page source can see it. That's fine for this
use case — the SheetDB URL doesn't grant any access beyond what the deployed
app already grants. Anyone with the page URL can already write to the sheet
through the app; knowing the SheetDB URL just lets them do it via curl
instead. If that bothers you, see "Tightening security" below.

> **Why not GitHub Secrets?** GitHub Actions secrets work for server-side
> deploys, but `gh-pages` deploys client-side files only. The env var has to
> end up in the bundled JS one way or another. Hardcoding via `define` is
> simplest.

#### Deploy

```bash
npm run deploy
```

This builds the project and pushes the contents of `dist/` to the `gh-pages`
branch. After a minute, your site is live at:

**`https://YOUR_USERNAME.github.io/ragnar-2026/`**

Test it. Open in a private window (so you know it's not cached). Make a
change. Open in a different browser (or hand it to a teammate). The change
should appear within 30 seconds.

### 6. Share the link

Send your teammates the URL. That's the whole onboarding.

---

## Day-to-day use

- **Edits sync automatically** — change anything, wait ~1.5 s, the row appends
  to the sheet. Other teammates' open browsers refresh from the sheet every
  30 s, so they see your changes within half a minute.
- **The sheet grows** — every save adds a row. After a 24-hour race with
  active editing you might end up with a few hundred rows. The app only ever
  reads the last row, so this is harmless. If you want to clean up after the
  race, delete all rows below row 1 manually.
- **Reset all data** in Settings clears the entire sheet. Anyone can do this.
  Don't use it during the race.

## Concurrent edits

Last-write-wins. If two people edit the same field within the 1.5 s debounce
window, the second save overwrites the first. In practice:

- During race-day leg-time logging, only one runner is active at a time, so
  only one person is logging. Not an issue.
- During pre-race setup, have one person do it.
- If you want to stagger setup edits, just verbally coordinate.

## Updating the app

To push code changes:

```bash
# After making changes
git add .
git commit -m "describe the change"
git push
npm run deploy
```

`npm run deploy` is what actually rebuilds and republishes — `git push` just
updates the source code on GitHub.

---

## Tightening security (optional)

The default setup is "anyone with the link can edit." If you want to restrict
this, here are the options in order of effort:

1. **Don't share the GitHub Pages URL publicly.** Send it via DM, don't post
   it. Probably enough.
2. **Add a simple password gate.** Wrap the app in a check for a hardcoded
   password stored in localStorage. 10 minutes of work, blocks casual
   visitors.
3. **Restrict SheetDB to specific origins.** SheetDB Pro lets you whitelist
   the GitHub Pages domain so the URL can't be called from elsewhere.
4. **Use Firebase or Supabase instead** with proper auth. Significantly more
   work; probably overkill for a 12-person relay.

---

## Troubleshooting

**"local only" appears in the header**
The build couldn't find your SheetDB URL. Check that `define` block in
`vite.config.js` for the deployed version, or `.env.local` for local dev.

**Changes save locally but never appear for teammates**
Confirm the SheetDB URL is correct. Open Google Sheets and verify rows are
being appended when you edit. Check your browser console for fetch errors.

**Page is blank after deploy**
The `base` value in `vite.config.js` doesn't match your repo name. Open the
deployed page, view source, and look at the script paths — they should start
with `/your-repo-name/`. If they don't, fix `base` and redeploy.

**Sheet has way too many rows**
Normal. Only the last row matters. Delete older rows manually if you want.

**Hit SheetDB free tier limit (500 calls/month)**
Increase the debounce delay in `RagnarTracker.jsx` (find the `setTimeout`
with `1500`) or the refresh interval (find `30_000`). Or upgrade SheetDB.

---

## Project structure

```
ragnar-app/
├── index.html              # HTML entry
├── package.json            # npm dependencies and scripts
├── vite.config.js          # build config (you edit this for your repo)
├── .env.example            # template for local env vars
├── .gitignore              # excludes node_modules, .env.local, dist
├── README.md               # this file
└── src/
    ├── main.jsx            # React mount point
    └── RagnarTracker.jsx   # the entire app
```
