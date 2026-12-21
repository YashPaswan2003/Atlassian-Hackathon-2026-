/**
 * Rovo actions for the "Onboarding Buddy" agent (see rovo:agent in manifest.yml).
 *
 * Rovo calls these functions when the agent needs facts about a Jira space. Each one
 * reuses loadDevDnaData(), the same loader the DevDNA project page uses, so the agent
 * and the page always agree. Requests run with .asUser(), so the agent only sees
 * tickets and pages the person chatting is allowed to see.
 *
 * Rovo action handlers receive (payload, requestContext):
 *   - payload holds the action inputs declared in the manifest (e.g. projectKey),
 *     plus payload.context describing where Rovo was opened (Jira issue, project, …).
 *   - Whatever we return is handed to the agent as text/JSON to reason over.
 * We return small, plain objects: the model works better with short, labelled facts
 * than with raw Jira payloads, and it keeps the response well under Rovo's size limit.
 */
import { loadDevDnaData } from '../resolvers';

/** Space key from the action input, or from where Rovo was opened. Always upper-case. */
const resolveProjectKey = (payload) => {
  const key = payload?.projectKey || payload?.context?.jira?.projectKey || '';
  return String(key).trim().toUpperCase();
};

/** Upper-cases issue keys like "ob-51" → "OB-51". */
const resolveIssueKey = (payload) => String(payload?.issueKey || payload?.context?.jira?.issueKey || '').trim().toUpperCase();

/** Shortens text so one long description can't swamp the response. */
const clip = (text, max = 220) => {
  const value = String(text || '');
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
};

/**
 * Loads DevDNA data and turns "not found / no access" into a message the agent
 * can repeat to the user, instead of a stack trace.
 */
const loadOrExplain = async (projectKey) => {
  if (!projectKey) {
    return { error: 'No Jira space key was given. Ask the user which space they joined (for example "OB").' };
  }
  try {
    const data = await loadDevDnaData(projectKey);
    return data?.error ? { error: data.error } : { data };
  } catch (error) {
    console.error('Onboarding Buddy could not load space', projectKey, error?.status, error?.message);
    return { error: `Could not read Jira space "${projectKey}". It may not exist, or the user may not have access to it.` };
  }
};

/**
 * Action "get-onboarding-brief": everything a new joiner needs for one space.
 * The agent uses this for "my first week", "60-second overview", "who should I ask",
 * "which decisions apply" and "what are the knowledge gaps" questions.
 */
export const getOnboardingBrief = async (payload) => {
  const projectKey = resolveProjectKey(payload);
  const { data, error } = await loadOrExplain(projectKey);
  if (error) return { error };

  const { onboarding, decisions, gaps, confluence } = data;
  const { project, stats, firstWeek, thenVsNow } = onboarding;

  return {
    space: {
      key: projectKey,
      name: project.name,
      about: clip(project.about, 400),
      lead: project.lead?.displayName || null,
      confluenceConnected: confluence.connected,
      confluenceNote: confluence.message || null,
    },
    atAGlance: stats,
    watchOuts: onboarding.watchOuts.map((w) => ({ severity: w.severity, title: w.title, detail: clip(w.detail), tickets: w.keys.slice(0, 8) })),
    firstWeek: {
      read: firstWeek.toRead.map((d) => ({ title: d.title, why: d.why, url: d.url })),
      meet: firstWeek.toMeet.map((p) => ({ name: p.name, role: p.role, isLead: p.isLead })),
      pickUp: firstWeek.pickUp.map((t) => ({ key: t.key, summary: t.summary, type: t.type, why: t.reason })),
      dayByDay: firstWeek.dayByDay.map((d) => ({ day: d.day, focus: d.focus, tasks: d.tasks.filter(Boolean) })),
    },
    workstreams: onboarding.workstreams.map((w) => ({ key: w.key, name: w.name, state: w.state, percentDone: Math.round((w.progress || 0) * 100) })),
    people: onboarding.people.slice(0, 12).map((p) => ({
      name: p.name,
      role: p.role,
      isLead: !!p.isLead,
      askThemAbout: p.areas.slice(0, 6),
      openTickets: p.open,
      workingOnNow: p.inProgress.slice(0, 4),
    })),
    decisionsInForce: decisions
      .filter((d) => d.status === 'ACTIVE')
      .map((d) => ({ id: d.id, title: d.title, why: clip(d.reason), owner: d.owner, decidedOn: d.decidedOn, url: d.url })),
    // Superseded decisions: the agent must warn people not to cite or build on these.
    doNotCite: thenVsNow.decisionChanges.map((c) => ({ id: c.oldId, title: c.oldTitle, replacedBy: c.newId, replacedByTitle: c.newTitle, changedOn: c.changedOn })),
    knowledgeGaps: gaps.slice(0, 15).map((g) => ({ type: g.type, title: g.title, detail: clip(g.detail || g.description), ticket: g.issueKey })),
    openBugs: onboarding.bugs.openBugList.map((b) => ({ key: b.key, summary: b.summary, priority: b.priority, assignee: b.assignee })),
  };
};

/**
 * Action "check-ticket": background for one ticket before someone starts it:
 * what it is, who to ask, which decisions apply (and whether any are outdated),
 * and any knowledge gaps flagged against it.
 */
export const checkTicket = async (payload) => {
  const issueKey = resolveIssueKey(payload);
  if (!/^[A-Z][A-Z0-9]*-\d+$/.test(issueKey)) {
    return { error: 'Give a ticket key such as "OB-51".' };
  }
  // The space key is the part before the dash, so the user only has to give the ticket.
  const projectKey = issueKey.split('-')[0];
  const { data, error } = await loadOrExplain(projectKey);
  if (error) return { error };

  const ticket = data.onboarding.tickets.find((t) => t.key === issueKey);
  if (!ticket) {
    return { error: `${issueKey} was not found in space ${projectKey} (it may be an epic, deleted, or not visible to you).` };
  }

  const outdated = ticket.decisions.filter((d) => d.status === 'SUPERSEDED');
  return {
    key: ticket.key,
    summary: ticket.summary,
    type: ticket.type,
    typeMeaning: ticket.typeMeaning,
    status: ticket.status,
    priority: ticket.priority,
    urgent: ticket.urgent,
    stale: ticket.stale,
    about: ticket.about,
    workstream: ticket.epic?.name || null,
    askThisPerson: ticket.askUser?.displayName || null,
    whyThisPerson: ticket.askReason,
    relatedDecisions: ticket.decisions.map((d) => ({ id: d.id, title: d.title, status: d.status, supersededBy: d.supersededBy })),
    knowledgeGaps: ticket.gaps,
    // A simple verdict the agent can lead with. The rules are deliberately explainable.
    safeToStart: outdated.length === 0 && ticket.gaps.length === 0 && !ticket.urgent && ticket.statusCategory === 'new',
    cautions: [
      ...outdated.map((d) => `Relies on ${d.id}, which was superseded${d.supersededBy ? ` by ${d.supersededBy}` : ''}.`),
      ...ticket.gaps.map((g) => g.title),
      ...(ticket.urgent ? ['Urgent priority: pair with someone rather than starting alone.'] : []),
      ...(ticket.statusCategory !== 'new' ? [`Already ${ticket.status}: check with ${ticket.askUser?.displayName || 'the lead'} before touching it.`] : []),
    ],
  };
};
