/**
 * DevDNA analysis: turns raw Jira work items + Confluence decision records into
 * what the screens show. Everything here is plain, explainable rules (no AI yet),
 * and every finding points at the Jira item or Confluence page it came from.
 */

// "ADR-003", "OB-ADR-003" and "adr-003" all refer to decision number "003".
const adrNumber = (id) => (id.match(/ADR-([A-Z]?\d+)/i) || [])[1]?.toUpperCase() || null;
const mentionedAdrNumbers = (text) => [...new Set([...text.matchAll(/\bADR-([A-Z]?\d+)\b/gi)].map((m) => m[1].toUpperCase()))];

const isOpen = (item) => item.statusCategory !== 'done';
const firstLine = (text) => (text || '').split('\n').find((l) => l.trim()) || '';

/**
 * Recurring bug themes. A theme with 3+ bugs is reported as a knowledge gap
 * unless a decision record or a Confluence page already documents it.
 */
// Each bug is counted in the FIRST theme it matches only.

// Labels that mark an item as a bug, not a theme.
const BUG_MARKER_LABELS = new Set(['bug', 'incident']);

/**
 * Themes taken from the team's own labels (e.g. "landing-page", "tracking").
 * A label is a bug theme when 3+ bugs use it and it is mostly used on bugs – that
 * filters out campaign labels like "black-friday-2026", used on lots of normal tasks.
 */
export const labelThemes = (items, bugs) => {
  const lower = (labels) => labels.map((l) => l.toLowerCase());
  const bugCount = {};
  for (const b of bugs) for (const l of lower(b.labels)) if (!BUG_MARKER_LABELS.has(l)) bugCount[l] = (bugCount[l] || 0) + 1;
  return Object.entries(bugCount)
    .filter(([label, count]) => {
      const used = items.filter((i) => lower(i.labels).includes(label)).length;
      return count >= 3 && count / used > 0.6;
    })
    .sort((a, b) => b[1] - a[1])
    .map(([label]) => {
      const words = label.replace(/[-_]+/g, ' ');
      return {
        name: `${words.charAt(0).toUpperCase()}${words.slice(1)} problems`,
        matches: (bug) => lower(bug.labels).includes(label),
        // A Confluence page whose title mentions the theme (e.g. "landing page") documents it.
        docHint: new RegExp(words.replace(/\s+/g, '[\\s-]+'), 'i'),
      };
    });
};

// Fallback themes for bugs without useful labels, matched on the summary text.
// "Duplicate charge … after a timeout" counts as a duplicate charge, not a timeout.
const keywordTheme = (name, pattern, docHint) => ({ name, matches: (bug) => pattern.test(bug.summary), docHint });
const BUG_THEMES = [
  keywordTheme('Duplicate charges', /duplicate charge|charged twice/i, /duplicate charge/i),
  keywordTheme('Currency rounding errors', /rounding|differ by/i, /rounding/i),
  keywordTheme('Payment timeouts', /time\s?out|deadline/i, /timeout/i),
];

/** Project timeline: phases (epics) and decision events, oldest first. */
export const buildTimeline = (items, decisions) => {
  const events = [];
  for (const epic of items.filter((i) => i.isEpic)) {
    events.push({ id: `${epic.key}-start`, date: epic.created, title: `${epic.summary} started`, summary: firstLine(epic.description), issueKey: epic.key, kind: 'Phase' });
    if (epic.resolved) {
      events.push({ id: `${epic.key}-done`, date: epic.resolved, title: `${epic.summary} completed`, summary: '', issueKey: epic.key, kind: 'Phase' });
    }
  }
  for (const d of decisions) {
    if (d.decidedOn) {
      events.push({ id: `${d.id}-decided`, date: d.decidedOn, title: `Decision: ${d.title}`, summary: d.reason, issueKey: d.relatedIssues[0] || null, docTitle: d.id, docUrl: d.url, kind: 'Decision' });
    }
    if (d.supersededOn) {
      events.push({ id: `${d.id}-superseded`, date: d.supersededOn, title: `${d.id} superseded${d.supersededBy ? ` by ${d.supersededBy}` : ''}`, summary: '', issueKey: null, docTitle: d.id, docUrl: d.url, kind: 'Decision' });
    }
  }
  return events.filter((e) => e.date).sort((a, b) => a.date.localeCompare(b.date));
};

/** Open work (not epics), most recent first, plus a count per status. */
export const buildIssueSummary = (items, limit = 12) => {
  const work = items.filter((i) => !i.isEpic);
  const counts = work.reduce((acc, i) => ({ ...acc, [i.status]: (acc[i.status] || 0) + 1 }), {});
  const open = work.filter(isOpen).sort((a, b) => b.created.localeCompare(a.created)).slice(0, limit);
  return { counts, total: work.length, open: open.map(({ key, summary, status, statusCategory, type }) => ({ key, summary, status, statusCategory, type })) };
};

/**
 * How decisions, work items and other decisions link together. Three sources:
 *   1. a decision that replaced an older one ("supersedes"),
 *   2. tickets listed in a decision's "Related Jira" row ("implements"),
 *   3. tickets whose summary or description mention a decision id ("cites"),
 *      e.g. a bug that says "since we moved to GA4 (MAR1-ADR-007)…".
 * Each pair is listed once; the strongest relation wins (they are added in that order).
 */
export const buildConnections = (decisions, items = [], limit = 40) => {
  const links = [];
  const seen = new Set();
  const add = (from, relation, to) => {
    const pair = `${from}→${to}`;
    if (seen.has(pair)) return;
    seen.add(pair);
    links.push({ from, relation, to });
  };

  for (const d of decisions) {
    if (d.supersedes) add(d.id, 'supersedes', d.supersedes);
    for (const key of d.relatedIssues.slice(0, 4)) add(key, 'implements', d.id);
  }

  // Tickets citing a decision. Decision numbers are matched the same way as the gap rules.
  const byNumber = new Map(decisions.map((d) => [adrNumber(d.id), d]));
  for (const item of items.filter((i) => !i.isEpic)) {
    for (const num of mentionedAdrNumbers(`${item.summary}\n${item.description}`)) {
      const decision = byNumber.get(num);
      if (decision) add(item.key, 'cites', decision.id);
    }
  }
  return links.slice(0, limit);
};

/** Knowledge gaps found by rules. Each gap cites its evidence. */
export const findGaps = (items, decisions, pageTitles) => {
  const gaps = [];
  const byNumber = new Map(decisions.map((d) => [adrNumber(d.id), d]));

  // Rule 1 + 2: open work that cites a superseded decision, or a decision that doesn't exist.
  for (const item of items.filter((i) => isOpen(i) && !i.isEpic)) {
    for (const num of mentionedAdrNumbers(`${item.summary}\n${item.description}`)) {
      const decision = byNumber.get(num);
      if (!decision && decisions.length) {
        gaps.push({
          id: `${item.key}-missing-${num}`,
          type: 'Missing decision',
          title: `${item.key} cites ADR-${num}, which does not exist`,
          description: `"${item.summary}" refers to ADR-${num}, but no decision record with that number exists in Confluence.`,
          issueKey: item.key,
          docTitle: null,
        });
      } else if (decision?.status === 'SUPERSEDED') {
        gaps.push({
          id: `${item.key}-superseded-${num}`,
          type: 'Relies on a superseded decision',
          title: `${item.key} relies on ${decision.id}, which was superseded${decision.supersededBy ? ` by ${decision.supersededBy}` : ''}`,
          description: `"${item.summary}" still builds on ${decision.id} (${decision.title}). Re-check it against ${decision.supersededBy || 'the newer decision'}.`,
          issueKey: item.key,
          docTitle: decision.id,
          docUrl: decision.url,
        });
      }
    }
  }

  // Rule 3: recurring bug themes, and whether any decision or page documents them.
  const bugs = items.filter((i) => i.isBug);
  const unassigned = new Set(bugs.map((b) => b.key));
  // Active decisions first, so "addressed by" names the decision that still applies.
  const activeFirst = [...decisions].sort((a, b) => (a.status === b.status ? 0 : a.status === 'ACTIVE' ? -1 : 1));
  for (const theme of [...labelThemes(items, bugs), ...BUG_THEMES]) {
    const matches = bugs.filter((b) => unassigned.has(b.key) && theme.matches(b));
    matches.forEach((b) => unassigned.delete(b.key));
    if (matches.length < 3) continue;
    const keys = matches.map((b) => b.key);
    // Match whole keys only, so "OB-3" does not match inside "OB-34".
    const mentions = (text, k) => new RegExp(`\\b${k}\\b`).test(text);
    const addressedBy = activeFirst.find((d) => keys.some((k) => mentions(d.text, k)));
    const page = pageTitles.find((t) => theme.docHint.test(t));
    const stillOpen = matches.filter(isOpen).map((b) => b.key);
    const documented = addressedBy || page;
    gaps.push({
      id: `theme-${theme.name}`,
      type: documented ? 'Recurring bug' : 'Recurring bug, no fix documented',
      title: `${theme.name} reported ${matches.length} times`,
      description:
        `${keys.join(', ')}.` +
        (stillOpen.length ? ` Still open: ${stillOpen.join(', ')}.` : ' All closed.') +
        (addressedBy ? ` Addressed by ${addressedBy.id} (${addressedBy.status === 'SUPERSEDED' ? 'superseded' : 'active'}).` : '') +
        (!documented ? ' No decision record or Confluence page explains the root cause.' : ''),
      issueKey: stillOpen[0] || keys[keys.length - 1],
      docTitle: addressedBy ? addressedBy.id : page || null,
      docUrl: addressedBy ? addressedBy.url : null,
    });
  }

  // Order: most actionable first.
  const order = ['Relies on a superseded decision', 'Missing decision', 'Recurring bug, no fix documented', 'Recurring bug'];
  return gaps.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
};
