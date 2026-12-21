/**
 * Loads decision records (ADRs) and key documents from Confluence.
 *
 * Convention: the Confluence space with the SAME KEY as the Jira space holds the
 * project's knowledge (Jira space "OB" ↔ Confluence space "OB"). Decision records are
 * pages whose title starts with an ADR id, e.g. "OB-ADR-007: …" or "ADR-E03: …".
 *
 * Uses the Confluence REST API v2 with .asUser(), so page permissions are respected.
 * This only works once the app is connected to Confluence (see manifest compatibility).
 */
import api, { route } from '@forge/api';

// "OB-ADR-007: Process payments…" → id "OB-ADR-007". Also matches "ADR-E03".
const ADR_TITLE = /^((?:[A-Z][A-Z0-9]*-)?ADR-[A-Z]?\d+)\s*[:–-]\s*(.+)$/;
// Pages worth listing as "key documents" besides the ADRs.
// Onboarding / guide / getting-started pages are what a new joiner should read first.
const KEY_DOC_TITLE = /(architecture|history|postmortem|overview|runbook|tech debt|onboarding|guide|getting started|readme|glossary|how we work|setup)/i;

const confluenceGet = async (path) => {
  const response = await api.asUser().requestConfluence(path, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    const error = new Error(`Confluence request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

/**
 * Converts Confluence storage format (XHTML) to plain text that keeps the table
 * structure readable: each table row becomes one line with cells separated by " | ",
 * headings become "## Heading", and <time datetime="2026-09-22"/> becomes the date.
 */
export const storageToText = (html = '') =>
  html
    // Pages written with line breaks between table tags ("<tr>\n  <td>…") would otherwise
    // split one table row over several lines, and "Status | Superseded by …" could not be read.
    .replace(/\s*(<\/?(?:table|thead|tbody|tr|th|td|colgroup|col)\b[^>]*>)\s*/g, '$1')
    // Dates: storage uses <time datetime="…"/>; rendered HTML uses <time datetime="…">text</time>.
    .replace(/<time[^>]*datetime="([^"]+)"[^>]*?(?:\/>|>[^<]*<\/time>)/g, ' $1 ')
    // Status lozenge macro colour parameter ("Red", "Green") is not meaningful text.
    .replace(/<ac:parameter ac:name="colou?r">[^<]*<\/ac:parameter>/g, '')
    // Page links: <ri:page ri:content-title="OB-ADR-007: …"/> has no inner text, so keep the title.
    .replace(/<ri:page[^>]*ri:content-title="([^"]+)"[^>]*\/>/g, '$1')
    // Table cells: flatten paragraphs inside each cell so one table row stays on one line.
    .replace(/<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>/g, (_, _tag, cell) => `${cell.replace(/<\/?p[^>]*>/g, ' ')} | `)
    .replace(/<h[1-6][^>]*>/g, '\n## ')
    .replace(/<\/(h[1-6]|p|li|tr)>/g, '\n')
    .replace(/<\/t[hd]>/g, ' | ')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();

/** Value of a "Label | value" row in the ADR summary table, e.g. row("Status"). */
const tableRow = (text, label) => {
  const line = text.split('\n').find((l) => l.toLowerCase().startsWith(label.toLowerCase()));
  return line ? line.slice(label.length).replace(/^\s*\|\s*/, '').replace(/\|\s*$/, '').trim() : '';
};

/** Text of a "## Section" (until the next heading). */
const section = (text, name) => {
  const match = text.match(new RegExp(`## ${name}\\s*\\n([\\s\\S]*?)(?=\\n## |$)`, 'i'));
  return match ? match[1].trim() : '';
};

/** First sentence-ish chunk of a section, capped so cards stay short. */
const firstSentence = (text, max = 240) => {
  const firstPara = text.split('\n').find((l) => l.trim().length > 20) || text;
  const sentence = firstPara.match(/^(.+?[.!?])(\s|$)/);
  const result = (sentence ? sentence[1] : firstPara).trim();
  return result.length > max ? `${result.slice(0, max - 1)}…` : result;
};

const ISSUE_KEY = /\b([A-Z][A-Z0-9]+-\d+)\b/g;

/** Parses one ADR page into a decision record. Every field is backed by page text. */
export const toDecision = (page, baseUrl) => {
  const [, id, title] = page.title.match(ADR_TITLE);
  const text = storageToText(page.body?.storage?.value);
  const statusText = tableRow(text, 'Status');
  const supersedeRow = tableRow(text, 'Supersedes / Superseded by');
  const isSuperseded = /superseded/i.test(statusText) || /^\s*\*?\*?superseded\b/i.test(text);
  const supersededBy = (statusText.match(/superseded by\s+((?:[A-Z][A-Z0-9]*-)?ADR-[A-Z]?\d+)/i) || [])[1] || null;
  // Prefer the summary-table row; if the table could not be read, look in the whole page text.
  const SUPERSEDES = /supersedes\s+((?:[A-Z][A-Z0-9]*-)?ADR-[A-Z]?\d+)/i;
  const supersedes = (supersedeRow.match(SUPERSEDES) || text.match(SUPERSEDES) || [])[1] || null;
  const dateRow = tableRow(text, 'Date');
  const dates = dateRow.match(/\d{4}-\d{2}-\d{2}/g) || [];
  // Tickets from the "Related Jira" row; if that row is missing, any ticket key in the page.
  const issueKeys = (source) => [...source.matchAll(ISSUE_KEY)].map((m) => m[1]).filter((k) => !/ADR/.test(k));
  const relatedRow = issueKeys(tableRow(text, 'Related Jira'));
  const related = relatedRow.length ? relatedRow : issueKeys(text);
  return {
    id,
    pageId: page.id,
    title,
    status: isSuperseded ? 'SUPERSEDED' : 'ACTIVE',
    statusText,
    supersededBy,
    supersedes,
    decidedOn: dates[dates.length > 1 && !isSuperseded ? 1 : 0] || dates[0] || null,
    supersededOn: isSuperseded ? dates[dates.length - 1] || null : null,
    owner: tableRow(text, 'Owner') || null,
    reason: firstSentence(section(text, 'Decision') || section(text, 'Context') || text),
    context: firstSentence(section(text, 'Context')),
    relatedIssues: [...new Set(related)],
    text, // kept for rule checks (e.g. which tickets an ADR mentions); not sent to the UI
    url: `${baseUrl}${page._links?.webui || ''}`,
    version: page.version?.number || 1,
    updated: (page.version?.createdAt || '').slice(0, 10),
  };
};

/**
 * Finds the Confluence space that belongs to a Jira space.
 *
 * Keys don't always line up one-to-one. On this site, for example:
 *   Jira SALE → Confluence key "Sales" (URL alias "sale")
 *   Jira GWEZ → Confluence key "hr1"   (URL alias "GWEZ")
 *   Jira MAR1 → Confluence key "Marketing" (URL alias "MAR1")
 * So we try, in order:
 *   1. the exact key via the API filter (fast path, works for OB ↔ OB),
 *   2. any space whose key or URL alias (currentActiveAlias) equals the Jira key, ignoring case,
 *   3. any space whose name equals the Jira space name, ignoring case.
 * Personal spaces are skipped: they never hold a team's decision records.
 * Returns { space, baseUrl } with space = null when nothing matches.
 */
const findSpace = async (spaceKey, projectName) => {
  const exact = await confluenceGet(route`/wiki/api/v2/spaces?keys=${spaceKey}`);
  if (exact.results?.[0]) return { space: exact.results[0], baseUrl: exact._links?.base || '' };

  // Fallback: list team spaces (following pagination) and match by alias or name.
  const all = [];
  let baseUrl = exact._links?.base || '';
  let cursor = null;
  do {
    const page = cursor
      ? await confluenceGet(route`/wiki/api/v2/spaces?limit=250&status=current&cursor=${cursor}`)
      : await confluenceGet(route`/wiki/api/v2/spaces?limit=250&status=current`);
    all.push(...(page.results || []).filter((s) => s.type !== 'personal'));
    baseUrl = baseUrl || page._links?.base || '';
    const next = page._links?.next;
    cursor = next ? new URL(next, 'https://x').searchParams.get('cursor') : null;
  } while (cursor);

  const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  const space =
    all.find((s) => same(s.key, spaceKey) || same(s.currentActiveAlias, spaceKey)) ||
    all.find((s) => same(s.name, projectName)) ||
    null;
  return { space, baseUrl };
};

/**
 * Returns { space, decisions, documents } for the Confluence space that belongs to the
 * Jira space `spaceKey` (see findSpace), or throws an error with .status (401/403/404)
 * when Confluence is not reachable or no matching space exists.
 */
export const loadKnowledge = async (spaceKey, projectName = '') => {
  const { space, baseUrl } = await findSpace(spaceKey, projectName);
  if (!space) {
    const error = new Error(`No Confluence space with key "${spaceKey}"`);
    error.status = 404;
    throw error;
  }

  // 1. List page titles (no bodies yet – cheap), following pagination.
  const pages = [];
  let path = route`/wiki/api/v2/spaces/${space.id}/pages?limit=250&status=current`;
  while (path) {
    const page = await confluenceGet(path);
    pages.push(...(page.results || []));
    const next = page._links?.next; // e.g. "/wiki/api/v2/spaces/1/pages?cursor=…"
    path = next ? route`/wiki/api/v2/spaces/${space.id}/pages?limit=250&status=current&cursor=${new URL(next, 'https://x').searchParams.get('cursor')}` : null;
  }

  // 2. Fetch bodies only for decision records, in parallel.
  const adrPages = pages.filter((p) => ADR_TITLE.test(p.title));
  const adrBodies = await Promise.all(
    adrPages.map((p) => confluenceGet(route`/wiki/api/v2/pages/${p.id}?body-format=storage`))
  );
  const decisions = adrBodies.map((p) => toDecision(p, baseUrl)).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

  // 3. Key non-ADR documents (titles only; their version number comes with the list).
  const documents = pages
    .filter((p) => !ADR_TITLE.test(p.title) && KEY_DOC_TITLE.test(p.title))
    .map((p) => ({
      pageId: p.id,
      title: p.title,
      url: `${baseUrl}${p._links?.webui || ''}`,
      version: p.version?.number || 1,
      updated: (p.version?.createdAt || '').slice(0, 10),
    }));

  return { space: { key: space.key, name: space.name, url: `${baseUrl}${space._links?.webui || ''}` }, decisions, documents, pageTitles: pages.map((p) => p.title) };
};

/** Version history of one page (newest first) for the "Version history" button. */
export const loadPageVersions = async (pageId) => {
  const data = await confluenceGet(route`/wiki/api/v2/pages/${pageId}/versions?limit=25&sort=-modified-date`);
  return (data.results || []).map((v) => ({
    number: v.number,
    message: v.message || '',
    date: (v.createdAt || '').slice(0, 10),
    authorId: v.authorId,
    minorEdit: !!v.minorEdit,
  }));
};
