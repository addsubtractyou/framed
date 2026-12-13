# Framed

A no-code portfolio maker for teen artists and makers. Upload photos of your art
or crafts, press Auto-design, drag pieces into frames, pick a background, fonts
and style, then share one link like `/u/maya/my-portfolio`.

Built for hack::peel 2026 with Next.js (App Router), Tailwind CSS and Supabase.

## What's in it

- **Landing page** (`/`) with a live example and layout previews.
- **Editor** (`/editor/[id]`) with a Canva-style sidebar:
  Upload, Design (Auto-design, presets, layouts), Background, Fonts, Text, Style.
  Drag and drop between frames, autosave, undo and redo (Ctrl+Z, Ctrl+Shift+Z),
  computer and phone preview, full-screen preview, and a Share menu.
- **4 layouts:** Showcase, Gallery, Spotlight, Minimal.
- **8 presets**, 16 backgrounds (4 of them slowly animated), 7 font pairs,
  4 frame styles, accent colours, spacing and caption options.
- **Dashboard** (`/dashboard`) to make, duplicate and delete as many designs as you want.
- **Public pages:** `/u/username` lists someone's public designs,
  `/u/username/design-slug` shows one. They work on phones.
- **Example** (`/example`) and **photo credits** (`/credits`).

## Run it on your computer

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

With no Supabase keys the app runs in **demo mode**: you pick a username and
everything is saved in your browser (IndexedDB). Share links only open in that
same browser. This is handy for judging and for trying things quickly.

## Connect Supabase (real accounts and sharing)

1. Make a project at https://supabase.com.
2. In the dashboard open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
   It makes the `profiles`, `designs` and `design_images` tables, the `artworks`
   storage bucket, and the security rules.
3. For a quick demo, open **Authentication > Sign In / Providers > Email** and turn off
   **Confirm email**, so new accounts can log in straight away.
   (Leave it on if you want real email confirmation.)
4. Copy `.env.example` to `.env.local` and fill in the two values from
   **Project Settings > API**: the project URL and the anon (public) key.
5. Restart `npm run dev`.

### How the data is protected

Row level security is on for every table:

- Anyone can read profiles, and designs that are published, plus their images.
- Only the owner can create, change or delete their own designs and images.
- Uploads go to `artworks/<user id>/...`, and users can only write in their own folder.
- Only the anon key is used in the browser. Never put the service role key in this app.

## Deploy on Vercel

You can put your own copy of Framed online with one click. Vercel copies the
project to your GitHub account and builds it.

**Try it in demo mode (no setup, designs stay in each visitor's browser):**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Faddsubtractyou%2Fframed)

**With real accounts and share links:** first do steps 1 to 3 of
[Connect Supabase](#connect-supabase-real-accounts-and-sharing), then use this
button. Vercel asks for your project URL and anon key.

[![Deploy with Vercel and Supabase](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Faddsubtractyou%2Fframed&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Project%20URL%20and%20anon%20key%20from%20Supabase%20Project%20Settings%20%3E%20API)

After it deploys, in Supabase go to **Authentication > URL Configuration** and
set the Site URL to your new Vercel address.

If you add or change the keys later in Vercel, redeploy so they take effect.

## Project layout

```
app/                 pages (landing, login, dashboard, editor, public pages)
components/
  PortfolioView.js   draws a design: used by the editor, previews and public pages
  editor/            the editor screen and its sidebar panels
lib/
  presets.js         layouts, backgrounds, fonts, presets, auto-design
  store.js           picks demo mode or Supabase
  local.js           demo mode (saves in the browser)
  supa.js            Supabase mode
supabase/schema.sql  tables, storage bucket and security rules
```

To add a background, font pair, preset or layout, add one entry in `lib/presets.js`
(a new layout also needs a component in `components/PortfolioView.js`).

## Known limits

- Deleting a piece removes it from the design, but the file stays in storage.
- Images are resized in the browser to 1600px wide before upload.
- The sample artwork is hotlinked from Unsplash, so it needs an internet connection.

Photo credits are in `CREDITS.md`.
