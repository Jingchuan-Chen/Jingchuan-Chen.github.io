import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ORCID = '0000-0002-5200-982X';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = path.join(root, 'data', 'publications.json');
const headers = {
  Accept: 'application/json',
  'User-Agent': 'JingchuanChenAcademicSite/1.0 (mailto:jingchuanchen@tamu.edu)',
};

async function getJson(url) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  return response.json();
}

function orcidDois(payload) {
  const dois = new Set();
  for (const group of payload.group ?? []) {
    for (const work of group['work-summary'] ?? []) {
      for (const id of work['external-ids']?.['external-id'] ?? []) {
        if (id['external-id-type']?.toLowerCase() === 'doi' && id['external-id-value']) {
          dois.add(id['external-id-value'].trim().toLowerCase());
        }
      }
    }
  }
  return dois;
}

function yearOf(message) {
  return String(message.published?.['date-parts']?.[0]?.[0]
    ?? message['published-print']?.['date-parts']?.[0]?.[0]
    ?? message['published-online']?.['date-parts']?.[0]?.[0]
    ?? '');
}

function publicationDate(message) {
  const parts = message.published?.['date-parts']?.[0]
    ?? message['published-print']?.['date-parts']?.[0]
    ?? message['published-online']?.['date-parts']?.[0];
  return parts ? [parts[0], String(parts[1] ?? 1).padStart(2, '0'), String(parts[2] ?? 1).padStart(2, '0')].join('-') : null;
}

function plainText(value) {
  return value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

function authorName(author) {
  const authorOrcid = String(author.ORCID ?? '').toUpperCase();
  if (authorOrcid.includes(ORCID)) return 'Jingchuan Chen';
  const name = `${author.given ?? ''} ${author.family ?? ''}`.trim();
  return /jingchuan\s+chen/i.test(name) ? 'Jingchuan Chen' : name;
}

function excludedDoi(doi) {
  return doi.endsWith('-supplement') || doi.includes('/egusphere-egu');
}

async function crossrefRecord(doi, existing) {
  try {
    const payload = await getJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
    const message = payload.message;
    // Crossref types distinguish journal articles from abstracts and posted preprints.
    if (message.type !== 'journal-article') return null;
    const authors = (message.author ?? []).map(authorName).filter(Boolean);
    if (!existing && !authors.includes('Jingchuan Chen')) {
      console.warn(`Skipping record without a matching author: ${doi}`);
      return null;
    }
    return {
      year: yearOf(message) || existing?.year || '',
      publicationDate: publicationDate(message) || existing?.publicationDate || `${existing?.year ?? yearOf(message)}-01-01`,
      title: plainText(message.title?.[0] || existing?.title || doi),
      journal: plainText(message['container-title']?.[0] || existing?.journal || ''),
      doi,
      authors: authors.some((name) => name === 'Jingchuan Chen') ? authors : (existing?.authors ?? authors),
    };
  } catch (error) {
    if (existing) {
      console.warn(`Keeping existing metadata for ${doi}: ${error.message}`);
      return existing;
    }
    console.warn(`Skipping ${doi}: ${error.message}`);
    return null;
  }
}

const current = JSON.parse(await readFile(dataPath, 'utf8'));
const existingByDoi = new Map(current.all.filter((paper) => !excludedDoi(paper.doi.toLowerCase())).map((paper) => [paper.doi.toLowerCase(), paper]));
const underReviewDois = new Set((current.underReview ?? []).map((paper) => paper.doi.toLowerCase()));
const orcid = await getJson(`https://pub.orcid.org/v3.0/${ORCID}/works`);
const dois = orcidDois(orcid);

// Preserve manually curated records even if ORCID temporarily omits one.
for (const doi of existingByDoi.keys()) dois.add(doi);

const all = [];
for (const doi of dois) {
  if (excludedDoi(doi) || underReviewDois.has(doi)) continue;
  const paper = await crossrefRecord(doi, existingByDoi.get(doi));
  if (paper) all.push(paper);
}

// DOI normalization removes duplicates without merging distinct papers with similar titles.
const deduplicated = [...new Map(all.map((paper) => [paper.doi.toLowerCase(), paper])).values()];

deduplicated.sort((a, b) => (b.publicationDate ?? `${b.year}-01-01`).localeCompare(a.publicationDate ?? `${a.year}-01-01`) || a.title.localeCompare(b.title));
await writeFile(dataPath, `${JSON.stringify({ ...current, all: deduplicated, updatedAt: new Date().toISOString().slice(0, 10) }, null, 2)}\n`, 'utf8');
console.log(`Updated ${deduplicated.length} publication records from ORCID and Crossref.`);
