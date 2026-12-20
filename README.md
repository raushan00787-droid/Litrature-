# AURELIS

**AURELIS** is an independent literary house and community publishing platform created by Raushan Raj and Anushka.

Public site: https://aurelis-lit.pages.dev/

## What it offers

- Public literary catalogue with fiction, poetry, ideas and archive shelves.
- Search by title, author, genre, tags and language, with sorting and shareable filters.
- Author IDs and a multi-chapter writing studio.
- Private local drafts and recovery backups.
- Chapter reader with adjustable text size, night reading, browser Read Aloud and reading progress.
- Personal shelves, follows, likes and private story reports when the Supabase backend is configured.
- Installable offline-first shell with cached public pages.

## Backend status

The frontend works with a small curated public catalogue when Supabase is not configured. Community accounts, cloud publishing, synchronized shelves, likes, follows, reader progress and reports need a real Supabase project.

Set the Supabase Project URL and public anon/publishable key in `aurelis-platform-config.js`. Never commit a service-role key, database password or Google client secret.

See [AURELIS_BACKEND_SETUP.md](AURELIS_BACKEND_SETUP.md) and [Community Guidelines](https://aurelis-lit.pages.dev/guidelines.html).

## Safety principles

AURELIS keeps private drafts private, uses database row ownership policies for member data, supports story reporting when the backend is live, and does not add open direct messages or unmoderated public comments. Writers should publish work they own or have permission to share and avoid posting personal contact or location information.

## Development

The site is a static HTML/CSS/JavaScript application. Public browsing and the curated catalogue do not require a login. Keep search and reader features accessible on mobile, keyboard-friendly, respectful of reduced-motion settings, and usable without third-party AI services.
