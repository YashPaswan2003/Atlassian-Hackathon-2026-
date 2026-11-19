/**
 * Backend for the DevDNA project page. The frontend calls these with invoke().
 *
 *  getDevDnaData   → everything the four screens need, in one call.
 *  getPageVersions → version history for one Confluence page (Version history button).
 */
import Resolver from '@forge/resolver';
import { loadWorkItems } from './jira';
import { loadKnowledge, loadPageVersions } from './confluence';
import { buildTimeline, buildIssueSummary, buildConnections, findGaps } from './analysis';

const resolver = new Resolver();

resolver.define('getDevDnaData', async ({ context }) => {
  // The Jira space DevDNA was opened in (e.g. "OB"), provided by the jira:projectPage module.
  const projectKey = context?.extension?.project?.key;
  if (!projectKey) {
    return { error: 'DevDNA must be opened from a Jira space.' };
  }

  const items = await loadWorkItems(projectKey);

  // Confluence is optional: if it isn't connected (or there's no matching space),
  // the Jira-based parts still work and the UI explains what is missing.
  let knowledge = { space: null, decisions: [], documents: [], pageTitles: [] };
  let confluence = { connected: true, message: null };
  try {
    knowledge = await loadKnowledge(projectKey);
  } catch (error) {
    console.error('Confluence load failed', error.status, error.message);
    confluence = {
      connected: false,
      message:
        error.status === 404
          ? `No Confluence space with key "${projectKey}" was found. Create one (same key as this Jira space) to add decisions and documents.`
          : 'DevDNA cannot read Confluence yet. Connect the app to Confluence, then reload this page.',
    };
  }

  const { decisions, documents, pageTitles, space } = knowledge;
  // `text` is only needed for the rules above; don't send full page text to the browser.
  const publicDecisions = decisions.map(({ text, ...rest }) => rest);

  return {
    projectKey,
    confluence: { ...confluence, space },
    timeline: buildTimeline(items, decisions),
    issues: buildIssueSummary(items),
    documents: [
      ...publicDecisions.map((d) => ({ pageId: d.pageId, title: `${d.id}: ${d.title}`, url: d.url, version: d.version, updated: d.updated, description: d.status === 'SUPERSEDED' ? `Superseded${d.supersededBy ? ` by ${d.supersededBy}` : ''}` : 'Active decision' })),
      ...documents.map((d) => ({ ...d, description: 'Project document' })),
    ],
    connections: buildConnections(decisions),
    decisions: publicDecisions,
    gaps: findGaps(items, decisions, pageTitles),
  };
});

resolver.define('getPageVersions', async ({ payload }) => {
  if (!payload?.pageId) return [];
  return loadPageVersions(payload.pageId);
});

export const handler = resolver.getDefinitions();
