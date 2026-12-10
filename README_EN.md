# NikkiWebsite

The independent website for the NikkiCube (Nikki³) Infinity Nikki toolkit. It is built with Vue 3, TypeScript, and Vite and can be developed, built, and deployed to Cloudflare Pages separately. Its own Pages Function accesses the existing D1 database shared with the toolkit.

## Local preview

On Windows, double-click `Start-Website.bat`. It checks Node.js 22.14.0 and npm, downloading a project-local runtime under `.tools/` from nodejs.org with SHA-256 verification if needed, without changing global Node. It checks dependency fingerprints and missing or mismatched packages, runs `npm ci --include=dev` when needed, and verifies the result before starting. The browser opens after the server is ready, using `http://127.0.0.1:5180` or a free port from 5181 to 5190. Initial setup requires a network connection. Use `Start-Website.bat --check` to prepare the environment without starting the server.

With Node.js 22.14.0 already installed, you can also run:

```powershell
npm install
npm run dev
```

Build and preview the production output with:

```powershell
npm run build
npm run preview
```

## Cloudflare Pages

Create a separate Cloudflare Pages project connected to this website repository and use:

- Framework preset: Vue
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Environment: Node.js 22.14.0 (matching .node-version)

The included `wrangler.toml` declares the Pages output directory. The page is static; its likes Function uses the existing wxnn-likes database bound as DB, without an API proxy or additional secrets. Bind a domain in the Cloudflare Pages project after deployment.

## Search indexing

The canonical website is `https://nikki3.pages.dev/`; the online toolkit is at `https://nikkicube.pages.dev/`. The title and copy use the brand 暖立方 (Nikki³) and the actual Infinity Nikki album management and resonance record features.

After type checking, behavior tests and client bundling, `npm run build` prerenders the Chinese homepage from the same Vue components. Deploy `dist` as before; no server or new dependency is required. The initial HTML includes the introduction, default feature preview, usage guide and FAQ. Hydration preserves language, theme, category selection and screenshot previews. Text is visible initially: entrance movement remains, but text no longer starts fully transparent. Carousels and other interactive animations remain. Saved language preferences are restored after hydration. Prerender failures stop the build; temporary modules stay in the ignored `.verify/prerender/` directory and are not deployed.

The homepage has a self-referencing canonical; `public/robots.txt` references `public/sitemap.xml`, which lists only the homepage. Update `index.html` and both files when changing the website domain. Crawling is allowed without manual submission, but indexing and rankings are not guaranteed; public links to the website help discovery. After deployment, check that page source contains the introduction, `/robots.txt` and `/sitemap.xml` serve the correct content, and the site is accessible in mainland China. This project does not change the toolkit's canonical.

## Assets

- Keep source WebP files in the project-root `images/` directory, outside the public deployment tree. Hero photos are in `images/hero/`. Light hero photos use `1.webp`–`10.webp`, dark photos use `11.webp`–`20.webp`, and gallery photos in `images/gallerys/` use `gallery-1.webp`–`gallery-10.webp`.
- Feature previews cover Home & profile, Album, Outfit codes, Home schemes, Camera presets, Nikki Archive, and Backup & tools. They include character profiles, evolution animations, animated avatar frames and outfit insights. Content lives in `src/data/showcase.ts`; screenshots belong in `images/screenshots/`. New desktop home, character profile, evolution animation and album entry screenshots are connected, and eight existing screenshots are updated. Mobile home and redeem-code notices include app screenshots. Other features without screenshots retain text illustrations.
- The tutorial source is `images/auto-update-outfit-code.webp`, displayed at its original portrait ratio with a link to the complete image.
- The brand image is `public/images/brand-mark.png`; browser icons are `public/favicon.ico` and `public/favicon.svg`.
- Optionally archive JPEG/JPG originals under `images/originals/`. With Python and Pillow installed, run `python scripts/convert_webp.py` to regenerate source WebP files. Archives are not published.
- See [image asset instructions](images/README.md) for filenames and replacement steps. Changing formats requires coordinated updates to paths, generation and preloading; changing only the extension is insufficient.

## Page content

The website presents photos and inspiration, collection records, backups and everyday tools. Getting started covers saving ideas, importing an archive, connecting a desktop album and backing up data. FAQ covers bookmarking module URLs, folder backup, all-data ZIP, manual cloud sync and migration from the old URL. Read the toolkit [Chinese README](https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README.md) or [English README](https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README_EN.md) for detailed instructions.

## Motion and accessibility

- motion-v drives text entrances, scroll reveals, screenshot tilt and gallery stacking. Hero photos use Vue Transition and CSS: the outgoing photo remains opaque underneath until the incoming photo finishes fading in. Only the current photo remains afterward.
- The hero starts its 2-second timer (`HERO_SLIDE_INTERVAL = 2000`) when the current photo has loaded for display. If the next photo is not ready at the deadline, the current photo remains until another is ready, then switches immediately without an additional interval. A single hero photo remains static. The gallery interval is 2 seconds (`GALLERY_SLIDE_INTERVAL = 2000`). Hero timing lives in `src/composables/useHeroCarousel.ts`, and gallery timing in `src/composables/useGallery.ts`.
- Hero autoplay pauses outside the viewport, on hidden pages, or with reduced motion. Gallery autoplay pauses on hidden pages, with reduced motion, or through its pause button. Hover, keyboard focus and manual navigation do not pause autoplay.
- The page provides a skip link, visible focus and focus return after closing screenshot previews. Reduced motion disables parallax and pointer tilt.
- Motion references include [Motion for Vue](https://motion.dev/docs/vue), [Vue Bits](https://vue-bits.dev/) and [AutoAnimate](https://auto-animate.formkit.com/). The runtime uses motion-v only.

## Links

- App: [NikkiCube toolkit](https://nikkicube.pages.dev/), [alternate site](https://infinity-nikki-album-manager.vercel.app/)
- Source and releases: [GitHub](https://github.com/sumopenny/Infinity-Nikki-Toolkit), [Gitee](https://gitee.com/sumopenny/Infinity-Nikki-Toolkit)

This is an independent community tool. It is not affiliated with, authorized, or endorsed by the Infinity Nikki team or publisher.

## Image loading and updates

1. Replace source WebP files under `images/`, then run `npm run dev` or `npm run build`. Restart the dev server after replacing files to regenerate its manifest.
2. `scripts/prepare-images.mjs` writes full-size and up-to-960px variants to `public/images/optimized/`. Filenames hash the actual output bytes, so changes to images, compression or encoding produce new URLs. Images no wider than 960px reuse the full-size file.
3. Do not edit the generated `src/data/imageManifest.json` or `optimized/` directory manually; both are ignored by Git.
4. Hero probing uses two concurrent requests, prioritizing the first two photos. Screenshots preload with up to five concurrent requests after the hero is ready to display, prioritizing the first image of each category before preloading all categories (active category only on slow connections). Missing images are skipped using the build manifest. Gallery loading starts within 600px of the viewport for the current and following four slots. The tutorial is lazy-loaded. Responsive images account for display width and pixel density; full-size screenshots load only after opening the dialog. A failed original retains the loaded thumbnail and can be retried on reopening. Image loads time out after 10 seconds and retry at most once.
5. `dist` contains generated images and public assets, excluding the `images/` source tree. All `/images/*` responses, including optimized variants, use a seven-day cache; hashed JS/CSS bundles retain long-term caching.
6. After building, run `node scripts/verify-image-loading.mjs` to check output hashes, dimensions, deployment references, source exclusion and image cache rules.

Run `npm test` for module and mounted Vue component tests covering theme restoration, image failures and retries, on-demand dialogs, carousel timing and like timeouts. `npm run check:types` checks both the frontend and Pages Function.

Build validation: npm run build automatically checks deployed images and hero timing and stops on failure. Incremental image metadata lives in .verify/image-cache.json. Missing or damaged outputs and source or encoder changes trigger regeneration; unchanged thumbnails are reused. Clean cloud builds work without the cache. Use Node 22.14.0 for Cloudflare builds, including any explicit NODE_VERSION override.

## GitHub Pages deployment

Set Settings → Pages → Source to GitHub Actions. A push to main or manual Deploy GitHub Pages run installs locked dependencies, builds and validates, and publishes only dist. No deployment secret is needed. configure-pages supplies base_path through SITE_BASE_PATH for project paths or custom domains. Cloudflare leaves this variable unset and keeps root paths.

## Shared likes

The header calls same-origin `/api/like`. The Pages Function uses `DB` to access the existing toolkit database `wxnn-likes`, table `like_counter`, row `id=1`. The binding is configured in `wrangler.toml`; no database creation, migration, counter reset, toolkit API or CORS configuration is needed.

Deploy from the project root including `functions/` and `wrangler.toml`, not only static `dist` files, and confirm the Pages DB binding. `public/_routes.json` routes only `/api/like` to Functions. The local launcher and Vite dev/preview proxy /api/like to the toolkit API, sharing the live total without Cloudflare login. Production still uses its own D1-bound Function. GitHub Pages does not run Functions; the button hides when the API is unavailable. Requests, including response-body reading, time out after 10 seconds. Failures roll back their optimistic increment and release subsequent requests, without retrying POST. Up to 50 likes may be pending; unmounting cancels outstanding work.
