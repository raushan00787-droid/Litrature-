# AURELIS community publishing backend

AURELIS is a Wattpad-inspired community publishing platform with its own warm editorial interface. Raushan Raj and Anushka are the platform creators; members sign in with their own Google identity and publish under their own AURELIS author ID.

## Backend services

- Supabase Auth for the Google identity session.
- Supabase Postgres with Row Level Security for profiles, stories, chapters, saved shelves, reading progress, follows, likes and private reports.
- Supabase Storage for public story covers and profile images.
- The existing Quiet Scribe Google OAuth Web Client, so the same Google account can be used in both creative spaces.

The browser receives only the Supabase Project URL and anon/publishable key. Never place a Supabase secret/service-role key or Google client secret in this repository.

## Setup checklist

1. Create a Supabase project.
2. Open **SQL Editor** and run the full, latest `supabase-schema.sql`. This creates the profile/story tables and the feature tables for bookmarks, reading progress, follows, story reports, aggregate likes and cover storage. It is safe to re-run after later schema updates.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://aurelis-lit.pages.dev/` and add `https://aurelis-lit.pages.dev/**` to the Redirect URLs allowlist.
4. In Supabase **Authentication → Providers → Google**, enable Google and configure it with the existing Quiet Scribe OAuth Web Client ID and its client secret. Enter the client secret only in Supabase Dashboard. Do not put it in this repository or send it in chat.
5. In Google Cloud Console, keep this AURELIS value under **Authorized JavaScript origins**:
   `https://aurelis-lit.pages.dev/`
6. Add the Supabase callback URL shown by the Supabase Google provider setup to the Google OAuth client's **Authorized redirect URIs**. It will look like:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
   Keep Quiet Scribe's existing origin and redirect URI too.
7. In Supabase **Project Settings → API**, copy the Project URL and the anon/publishable key into `aurelis-platform-config.js`. These are public browser values. Do not use a service-role/secret key.
8. Save the config file to GitHub and deploy the AURELIS Pages site. Refresh the site after the deployment finishes.

## Identity and security

AURELIS uses Google Identity Services to obtain a Google ID token, then exchanges it for a Supabase Auth session. The sign-in flow uses a one-time nonce: the hashed value is sent to Google and the original value is passed to Supabase for verification. Keep nonce validation enabled. Do not enable “Skip nonce check” as a workaround.

The database enforces row ownership using Row Level Security:
- Readers can view published stories.
- Writers can view and manage their own drafts and stories.
- Every story's author ID is assigned from the signed-in Supabase user, not from a selectable author-name field.
- Each member manages only their own saved shelf, reading progress, follows and likes.
- Story reports are private to the reporter and platform operators.
- Cover/profile uploads are limited to the signed-in user's storage folder.

## Current feature set

- Mobile bottom navigation: Home, Discover, Write, Library and My ID.
- Home search, public story discovery, genre filters, search by story/author/tags and sorting.
- Individual author IDs, editable display name, username, bio and profile photo.
- Story metadata: title, description, genre, tags, language, completion status, reader rating, content notes and optional cover.
- Multi-chapter editor, word count, local recovery backup, private drafts and public publishing.
- Public story reader with chapter navigation, reading font controls, night mode and reading progress.
- Save to My Shelf, author follows, story likes and private reader reports.

Before opening community registration widely, review submissions and set a moderation process. Pending reports can be reviewed in Supabase Dashboard; a dedicated public-facing moderation console and comment system are not included yet.

Until a real Supabase project is configured and its public values are added to `aurelis-platform-config.js`, AURELIS offers a limited local-first fallback: a signed-in user can create a device-local author profile, prepare manuscripts, autosave private local drafts and export a manuscript. These local drafts do not sync to another device and are not public. Cloud profiles, public publishing, cover uploads, follows, likes, saved shelves and synced reading progress remain locked until the Supabase backend is configured. The frontend code being deployed does not mean cloud publishing is already live.


## Public search and discovery

The public Discover page includes a small curated catalogue when Supabase is not configured, so search remains useful instead of failing with an undefined backend fallback. The Quiet Scribe is shown as a clearly labelled community partner card, separate from story results. Language filtering currently covers common languages; the catalogue's language metadata can be expanded as more writers join.

The public canonical domain is `https://aurelis-lit.pages.dev/`. Keep the Supabase Site URL, Google authorized origin, sitemap and canonical metadata aligned with the domain that readers actually use.

## Safety and moderation

AURELIS does not currently provide open direct messages or public comments. Keep these disabled until a staffed moderation process and effective abuse controls exist. Story reports are stored privately when Supabase is configured, but a public moderation console is not yet included. Review reports and submissions before inviting a large community.


## Creator Studio additions

The Writer's Desk includes a browser-side Creator Studio toolkit: reader preview, focus mode, chapter reordering and duplication, word-goal tracking, manuscript statistics, find-and-replace across chapters, TXT/Markdown import, Markdown/TXT/HTML export, local version checkpoints and a live publishing-readiness checklist. Checkpoints and word goals are stored only in the current browser profile; they are not cloud version history and do not sync across devices.

The editor does not claim to support scheduled publishing, collaborative editing, comments or automatic moderation. Public publishing still requires a configured Supabase project, the current database schema and a signed-in author. Do not announce a global open-registration launch until backend, moderation and data-deletion processes have been reviewed.


## AURELIS installable app and offline reader

The AURELIS app shell can be installed where the browser supports the PWA install prompt. On iOS, the install control gives the user the browser's Add to Home Screen steps. The manifest includes shortcuts to Discover, Write and the Library.

Readers can explicitly save a published story to the device from its reader page. The story's title, summary, author byline, metadata and chapter text are stored in IndexedDB on that device. The Library page lists these local copies and lets the reader open or remove them. Offline reading progress is stored locally. Saved copies are not uploaded, synchronised between devices, or a replacement for the author's published source. The feature does not cache account-only actions, likes, reports or follow state.
