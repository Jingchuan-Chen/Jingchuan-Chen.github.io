# Website maintenance

This repository stores the source of Jingchuan Chen's academic website, deployed through the existing GitHub Pages workflow.

## Add or edit News

Edit `data/news.json`. Each record contains:

- `date`: ISO date used for automatic reverse-chronological sorting (`YYYY-MM-DD`)
- `displayDate`: short date shown on the website
- `en` and `zh`: English and Chinese text
- `link`: URL or `null`
- `detailEn` and `detailZh`: text revealed when an update is opened
- `image`: optional image path or `null`; `imageAltEn` and `imageAltZh` describe it

The website displays the newest six items. Older items automatically appear under “View earlier news”. Each item opens to reveal details and optional images and links. For month-only dates, the first day is a sorting anchor; the displayed label retains month precision. Ongoing service uses the current update month as its anchor.

## Edit publications

Edit `data/publications.json`:

- `selected` controls the four highlighted publications.
- `all` controls the expandable complete list.
- `underReview` controls the separate expandable manuscript list; it is edited manually and excluded from journal article counts.
- `publicationDate` orders journal papers newest first. Where the publisher provides only a year or month, the first day of that period is used for sorting.
- `updatedAt` records the latest metadata refresh. Google Scholar remains a profile link; automated updates use ORCID and Crossref rather than scraping Scholar.

To update from ORCID and Crossref locally, run:

```bash
node scripts/sync-publications.mjs
```

On GitHub, open **Actions → Sync publications → Run workflow** for a manual update. The workflow also runs on the first day of every month at 14:00 UTC. It updates journal metadata, commits changes, and dispatches the existing GitHub Pages workflow to publish them. Manuscript status and selected work remain manually curated. Crossref failures preserve existing records; newly discovered records require journal-article metadata and a matching author. The Chinese review paper (DOI 10.3878/j.issn.1006-9895.2010.20121) is retained manually because Crossref does not index it.

## Change fonts and sizes

Open `app/globals.css` and edit the variables at the beginning of the `:root` block. The variables prefixed with `--type-` control the main text sizes; `--font-sans` and `--font-serif` control font families.

## Work from another computer

Clone this repository, install Node.js 22 and pnpm, then run `pnpm install` and `pnpm run dev`. Commit and push changes when finished. The office computer does not need to remain on.
