# ETMC 2026 website (static archive)

Website of **ETMC 2026**, the 2nd HKUST Education and Technology Student Mini
Conference, held on 19, 24 and 26 November 2026 at The Hong Kong University of
Science and Technology, organised by students of the course LANG 2071.

This repository is a **static, backend-free archive** of that website, kept for
reference after the conference. Every page is built to plain HTML, so it can be
hosted anywhere and keeps working without a server or database.

The live conference website also had an online registration form and a
committee view of the registrations. Those ran on a small server and are **not**
part of this archive: the Register buttons lead to a page saying that
registration has closed. No registration data is stored in this repository.

## Build

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev        # local development on http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

The public address and the folder the site is served from are set with two
environment variables (both optional, for local builds neither is needed):

```sh
SITE_URL=https://example.github.io BASE_PATH=/etmc26f/ npm run build
```

## Publishing on GitHub Pages

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and
publishes it. One-time setup: **Settings → Pages → Source: GitHub Actions**. The
workflow reads the address and folder from GitHub, so no edits are needed.
Any other static host works too: upload the contents of `dist/`.

## Editing content

Almost everything is plain text:

- `src/site-config.yml`: name, dates, venue, links, call-for-papers dates.
- `src/content/`: speakers (with abstracts and bios), programme sessions, news,
  FAQ, photo credits.

## Licence and credits

**Source code.** BSD 3-Clause, see [LICENSE](LICENSE). The site is built on the
[Summit](https://github.com/roicort/summit) template by Rodrigo Cortez
(BSD 3-Clause), whose copyright notice must be kept. The footer and the
`/credits/` page of the site carry the same credit.

**Not covered by that licence.** The licence applies to the code only:

- **Text content:** the programme, speaker names, biographies and abstracts
  belong to their authors and were published for the conference. They are not
  offered for reuse.
- **Logo:** the ETMC 2026 logo belongs to the ETMC 2026 organisers and design
  team.
- **Photographs:** the images of Hong Kong and HKUST are from Wikimedia Commons
  under their own licences (CC BY-SA, CC0 or public domain), with author, licence
  and source listed in `src/content/photos.yml` and on the `/credits/` page. The
  invited speakers' photographs were provided by the speakers or come from their
  HKUST profile pages. The press-release photographs come from the ETMC 2026
  Communications Team.

**Open-source software used:** [Astro](https://astro.build) (MIT),
[Tailwind CSS](https://tailwindcss.com) (MIT), [Pagefind](https://pagefind.app)
(MIT), [Tabler Icons](https://tabler.io/icons) (MIT) and the
[Jost](https://fontsource.org/fonts/jost) typeface (SIL Open Font License 1.1).
