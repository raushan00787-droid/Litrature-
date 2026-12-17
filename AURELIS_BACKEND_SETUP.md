# AURELIS community publishing backend

AURELIS now has a Wattpad-style community publishing interface: every signed-in account gets its own author ID, private drafts and public story shelf. Raushan Raj and Anushka remain the creators of the AURELIS platform; they are not hard-coded as the author of every upload.

## What this backend uses

- Supabase Auth + Postgres with Row Level Security.
- The existing Quiet Scribe Google OAuth Web Client, so the same Google identity can be used.
- The public Supabase project URL and anon/publishable key in `aurelis-platform-config.js`.

The browser never receives a Supabase service-role/secret key or a Google client secret.

## Setup checklist

1. Create a Supabase project.
2. Open **SQL Editor** and run the complete contents of `supabase-schema.sql`.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://raushan00787-droid.github.io/Litrature-/` and add `https://raushan00787-droid.github.io/Litrature-/**` to the Redirect URLs allowlist. Keep the exact production URL rather than adding broad wildcard domains.
4. In Supabase **Authentication → Providers → Google**, enable Google and configure it with the existing Quiet Scribe OAuth Web Client ID and its client secret. Enter that secret only in Supabase; never put it in this repository or send it in chat.
5. In Google Cloud Console, keep the existing AURELIS JavaScript origin:
   `https://raushan00787-droid.github.io`
6. Add the Supabase callback URL shown by the Supabase Google provider setup to the Google OAuth client's **Authorized redirect URIs**. It will look like:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
   Keep Quiet Scribe's existing origin and redirect URI too.
7. In Supabase **Project Settings → API**, copy the Project URL and the anon/publishable key into `aurelis-platform-config.js`. These are public browser values. Do not use a service-role/secret key.
8. Save the config file to GitHub and deploy the AURELIS Pages site.

## Publishing model

- Anyone can browse public stories and search without signing in.
- A Google/Quiet Scribe ID is exchanged for a Supabase Auth session before private account actions.
- Each account gets its own AURELIS username/profile.
- Drafts are private to the account.
- Publishing makes a story public in Discover and on the author's ID page.
- Signed-in readers can submit private story reports. Review pending reports in the Supabase Dashboard; there is not yet a public-facing moderator console.
- Row Level Security enforces ownership in the database. Hiding a button in the browser is not the security boundary.

Before opening community registration widely, review the community guidelines and set a moderation process. Until a real Supabase project is configured, the interface clearly stays in setup/preview mode and does not pretend a local browser draft is publicly published.
