/**
 * Backend for the DevDNA project page. The frontend calls these with invoke().
 *
 *  getDevDnaData   → everything the screens need (incl. the new-joiner overview), in one call.
 *  getPageVersions → version history for one Confluence page (Version history button).
 */
import Resolver from '@forge/resolver';
import { loadWorkItems, loadProject } from './jira';
import { loadKnowledge, loadPageVersions } from './confluence';
import { buildTimeline, buildIssueSummary, buildConnections, findGaps } from './analysis';
import { buildOnboarding } from './onboarding';

const resolver = new Resolver();

resolver.define('getDevDnaData', async ({ context }) => {
  // The Jira space DevDNA was opened in (e.g. "OB"), provided by the jira:projectPage module.
  const projectKey = context?.extension?.project?.key;
  if (!projectKey) {
    return { error: 'DevDNA must be opened from a Jira space.' };
  }
  return loadDevDnaData(projectKey);
});

/**
 * Loads and analyses everything DevDNA knows about one Jira space.
 * Shared by the project page (resolver above) and the Rovo Onboarding Buddy actions
 * (src/rovo/onboardingBuddy.js), so both always see exactly the same facts.
 */
export const loadDevDnaData = async (projectKey) => {
  // Work items and project details are independent, so load them in parallel.
  const [items, project] = await Promise.all([loadWorkItems(projectKey), loadProject(projectKey)]);

  // Confluence is optional: if it isn't connected (or there's no matching space),
  // the Jira-based parts still work and the UI explains what is missing.
  let knowledge = { space: null, decisions: [], documents: [], pageTitles: [] };
  let confluence = { connected: true, message: null };
  try {
    knowledge = await loadKnowledge(projectKey, project?.name);
  } catch (error) {
    console.error('Confluence load failed', error.status, error.message);
    confluence = {
      connected: false,
      message:
        error.status === 404
          ? `No Confluence space with key "${projectKey}" was found. Create one with the same key, URL alias or name as this Jira space to add decisions and documents.`
          : 'DevDNA cannot read Confluence yet. Connect the app to Confluence, then reload this page.',
    };
  }

  const { decisions, documents, pageTitles, space } = knowledge;
  // `text` is only needed for the rules above; don't send full page text to the browser.
  const publicDecisions = decisions.map(({ text, ...rest }) => rest);

  // Computed once and shared: the gaps and timeline also feed the new-joiner overview.
  const timeline = buildTimeline(items, decisions);
  const gaps = findGaps(items, decisions, pageTitles);

  return {
    projectKey,
    confluence: { ...confluence, space },
    timeline,
    issues: buildIssueSummary(items),
    documents: [
      ...publicDecisions.map((d) => ({ pageId: d.pageId, title: `${d.id}: ${d.title}`, url: d.url, version: d.version, updated: d.updated, description: d.status === 'SUPERSEDED' ? `Superseded${d.supersededBy ? ` by ${d.supersededBy}` : ''}` : 'Active decision' })),
      ...documents.map((d) => ({ ...d, description: 'Project document' })),
    ],
    connections: buildConnections(decisions, items),
    decisions: publicDecisions,
    gaps,
    // Everything the "Start here" overview needs (see onboarding.js).
    onboarding: buildOnboarding({ items, decisions: publicDecisions, documents, gaps, project, timeline }),
  };
};

resolver.define('getPageVersions', async ({ payload }) => {
  if (!payload?.pageId) return [];
  return loadPageVersions(payload.pageId);
});

export const handler = resolver.getDefinitions();
