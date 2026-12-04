/**
 * Loads Jira work items for the space (project) DevDNA is opened in.
 *
 * Uses the Jira Cloud REST API v3 enhanced search endpoint (/rest/api/3/search/jql),
 * called with .asUser() so a user only ever sees work items they are allowed to see.
 */
import api, { route } from '@forge/api';

// Fields we need for every DevDNA screen. Keeping this list short keeps the response small.
// assignee / reporter / updated power the new-joiner overview ("who to meet", "what is stale").
const FIELDS = ['summary', 'status', 'issuetype', 'parent', 'labels', 'description', 'created', 'resolutiondate', 'priority', 'assignee', 'reporter', 'updated'];

/**
 * Converts Jira's rich-text description (Atlassian Document Format, a JSON tree)
 * into plain text. We only need the words, so formatting is dropped and each
 * paragraph / list item becomes its own line.
 */
export const adfToText = (node) => {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  const inner = (node.content || []).map(adfToText).join('');
  const blockTypes = ['paragraph', 'heading', 'listItem', 'codeBlock', 'blockquote'];
  return blockTypes.includes(node.type) ? `${inner}\n` : inner;
};

/**
 * The demo work items were created via the API, so Jira's own "created" date is the
 * import day. Their real project history is written in the description as:
 *   "Timeline (demo history): created 2025-01-06, resolved 2025-02-28"
 * When that line exists we use it; otherwise we fall back to Jira's own dates.
 */
const historyDates = (text, fields) => {
  const match = text.match(/created (\d{4}-\d{2}-\d{2})(?:, resolved (\d{4}-\d{2}-\d{2}))?/);
  return {
    created: match ? match[1] : (fields.created || '').slice(0, 10),
    resolved: match ? match[2] || null : (fields.resolutiondate || '').slice(0, 10) || null,
  };
};

/** Turns one raw Jira issue into the small shape DevDNA works with. */
const toWorkItem = (issue) => {
  const f = issue.fields;
  const description = adfToText(f.description).trim();
  const dates = historyDates(description, f);
  return {
    key: issue.key,
    summary: f.summary,
    type: f.issuetype?.name,
    // Epic-level items group other work. Software spaces call them "Epic", business
    // spaces (Marketing, HR) call them "Workstream"; Jira marks both with hierarchy level 1.
    isEpic: f.issuetype?.hierarchyLevel === 1 || f.issuetype?.name === 'Epic',
    // Business spaces (e.g. Marketing) often have no Bug work type, so a Task labelled
    // "bug" or "incident" counts as a bug too.
    isBug:
      /bug|incident/i.test(f.issuetype?.name || '') ||
      (f.labels || []).some((l) => ['bug', 'incident'].includes(l.toLowerCase())),
    status: f.status?.name,
    statusCategory: f.status?.statusCategory?.key, // 'new' | 'indeterminate' | 'done'
    priority: f.priority?.name || null,
    parentKey: f.parent?.key || null,
    labels: f.labels || [],
    description,
    // People are kept small: the id (for the UI Kit <User> avatar) and a display name.
    assignee: f.assignee ? { accountId: f.assignee.accountId, displayName: f.assignee.displayName } : null,
    reporter: f.reporter ? { accountId: f.reporter.accountId, displayName: f.reporter.displayName } : null,
    updated: (f.updated || '').slice(0, 10),
    created: dates.created,
    resolved: dates.resolved,
  };
};

/**
 * Returns every work item in the project, following pagination until done.
 * A hard cap protects the 25-second function time limit on very large projects.
 */
export const loadWorkItems = async (projectKey, maxItems = 500) => {
  const items = [];
  let nextPageToken;
  do {
    const response = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jql: `project = "${projectKey}" ORDER BY created ASC`,
        fields: FIELDS,
        maxResults: 100,
        nextPageToken,
      }),
    });
    if (!response.ok) {
      throw new Error(`Jira search failed (${response.status}): ${await response.text()}`);
    }
    const page = await response.json();
    items.push(...(page.issues || []).map(toWorkItem));
    nextPageToken = page.nextPageToken;
  } while (nextPageToken && items.length < maxItems);
  return items;
};

/**
 * Basic facts about the Jira space itself: its name, description and lead.
 * A new joiner sees these first ("Welcome to <name>", "Project lead: …").
 * Never throws: if the request fails we fall back to the key so the page still loads.
 */
export const loadProject = async (projectKey) => {
  const fallback = { key: projectKey, name: projectKey, description: '', lead: null, category: null };
  try {
    const response = await api.asUser().requestJira(route`/rest/api/3/project/${projectKey}?expand=description,lead`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return fallback;
    const p = await response.json();
    return {
      key: p.key,
      name: p.name || projectKey,
      description: (p.description || '').trim(),
      lead: p.lead ? { accountId: p.lead.accountId, displayName: p.lead.displayName } : null,
      category: p.projectCategory?.name || null,
    };
  } catch (error) {
    console.error('Project load failed', error.message);
    return fallback;
  }
};
