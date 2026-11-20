/**
 * New-joiner overview ("Start here").
 *
 * Builds everything a person who has NEVER seen this project needs on day one:
 *   - headline numbers (how far along are we, how many open bugs, …)
 *   - what the team is building (epics → workstreams with progress)
 *   - who works on what (and who to meet first)
 *   - watch-outs: things a newcomer would otherwise miss
 *   - a first-week plan: what to read, who to meet, what to pick up
 *   - then vs now: decisions that changed, phases that finished
 *   - bugs & recent changes
 *   - a compact list of every ticket for the "Ticket check" explainer
 *
 * Like analysis.js this is plain, explainable rules (no AI), and every item points at
 * the Jira work item or Confluence page it came from, so a newcomer can verify it.
 */

const isOpen = (item) => item.statusCategory !== 'done';
const firstLine = (text) => (text || '').split('\n').find((l) => l.trim()) || '';
const clip = (text, max = 180) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

// The demo descriptions start with a "Timeline (demo history): …" line. It is bookkeeping,
// not something a newcomer should read as the ticket's purpose, so skip it.
const usefulLine = (text) =>
  (text || '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l && !/^timeline \(demo history\)/i.test(l)) || '';

// Lower number = more urgent. Unknown priorities sort in the middle.
const PRIORITY_RANK = { Highest: 0, Blocker: 0, Critical: 0, High: 1, Medium: 2, Low: 3, Lowest: 4, Minor: 4, Trivial: 4 };
const rank = (item) => PRIORITY_RANK[item.priority] ?? 2;
const isUrgent = (item) => rank(item) <= 1;

const daysBetween = (fromIso, toIso) => Math.round((new Date(toIso) - new Date(fromIso)) / 86400000);

const ADR_MENTION = /\b(?:[A-Z][A-Z0-9]*-)?ADR-([A-Z]?\d+)\b/gi;
const adrNumber = (id) => (id.match(/ADR-([A-Z]?\d+)/i) || [])[1]?.toUpperCase() || null;

// Labels teams commonly use for "safe first tickets".
const STARTER_LABEL = /good.?first|starter|onboarding|beginner|easy|newcomer|first.?issue/i;

/**
 * Orders Confluence documents in the order a newcomer should read them:
 * onboarding/guide → overview/architecture → history → runbooks → postmortems/tech debt.
 * Each entry also gets a one-line "why read this".
 */
const READING_ORDER = [
  { match: /onboarding|getting started|new (team )?member|readme|how we work/i, why: 'How the team works and what is expected of you' },
  { match: /overview|architecture/i, why: 'How the system fits together' },
  { match: /glossary|setup|guide/i, why: 'Set-up steps and the words the team uses' },
  { match: /history/i, why: 'How the project got to where it is today' },
  { match: /runbook/i, why: 'What to do when something breaks' },
  { match: /postmortem|tech debt/i, why: 'Past incidents and known weak spots' },
];

const readingList = (documents) =>
  documents
    .map((doc) => {
      const index = READING_ORDER.findIndex((r) => r.match.test(doc.title));
      return { ...doc, order: index === -1 ? READING_ORDER.length : index, why: index === -1 ? 'Project document' : READING_ORDER[index].why };
    })
    .sort((a, b) => a.order - b.order || (b.updated || '').localeCompare(a.updated || ''));

/** Plain-language explanation of each Jira work type, for people new to Jira too. */
const TYPE_MEANING = {
  Epic: 'A big piece of work (a workstream) that groups many smaller tickets.',
  Story: 'A feature or change described from the user’s point of view.',
  Task: 'A concrete piece of work that needs to be done.',
  'Sub-task': 'A small step inside a bigger ticket.',
  Subtask: 'A small step inside a bigger ticket.',
  Bug: 'Something that is broken or behaves wrongly and needs fixing.',
  Incident: 'A live problem that affected users or systems.',
};

/** Main entry point. Returns one plain object the frontend renders as-is. */
export const buildOnboarding = ({ items, decisions, documents, gaps, project, timeline, today = new Date().toISOString().slice(0, 10) }) => {
  const epics = items.filter((i) => i.type === 'Epic');
  const epicByKey = new Map(epics.map((e) => [e.key, e]));
  const work = items.filter((i) => i.type !== 'Epic');
  const open = work.filter(isOpen);
  const done = work.filter((i) => !isOpen(i));
  const inProgress = open.filter((i) => i.statusCategory === 'indeterminate');
  const bugs = work.filter((i) => /bug|incident/i.test(i.type || ''));
  const openBugs = bugs.filter(isOpen);
  const activeDecisions = decisions.filter((d) => d.status === 'ACTIVE');
  const supersededDecisions = decisions.filter((d) => d.status === 'SUPERSEDED');
  const decisionByNumber = new Map(decisions.map((d) => [adrNumber(d.id), d]));
  const epicName = (item) => epicByKey.get(item.parentKey)?.summary || null;

  // ---------- People: who works on what ----------
  const peopleMap = new Map();
  const touch = (user) => {
    if (!user?.accountId) return null;
    if (!peopleMap.has(user.accountId)) {
      peopleMap.set(user.accountId, { accountId: user.accountId, name: user.displayName, assigned: 0, open: 0, inProgress: [], reported: 0, areas: {}, lastActive: '' });
    }
    return peopleMap.get(user.accountId);
  };
  for (const item of work) {
    const assignee = touch(item.assignee);
    if (assignee) {
      assignee.assigned += 1;
      if (isOpen(item)) assignee.open += 1;
      if (item.statusCategory === 'indeterminate') assignee.inProgress.push(item.key);
      const area = epicName(item) || item.labels[0] || null;
      if (area) assignee.areas[area] = (assignee.areas[area] || 0) + 1;
      if ((item.updated || '') > assignee.lastActive) assignee.lastActive = item.updated;
    }
    const reporter = touch(item.reporter);
    if (reporter) reporter.reported += 1;
  }
  const lead = project.lead ? touch(project.lead) : null;
  const people = [...peopleMap.values()]
    .map((p) => {
      const areas = Object.entries(p.areas).sort((a, b) => b[1] - a[1]).map(([name]) => name).slice(0, 3);
      const isLead = p.accountId === project.lead?.accountId;
      let role;
      if (isLead) role = 'Project lead: priorities, scope and escalations';
      else if (areas.length) role = `Knows ${areas.join(', ')}`;
      else if (p.assigned) role = 'Active on this project';
      else role = 'Raises and tracks tickets';
      return { ...p, areas, isLead, role };
    })
    // Lead first, then whoever carries the most work.
    .sort((a, b) => Number(b.isLead) - Number(a.isLead) || b.assigned - a.assigned || b.reported - a.reported);
  const activePeople = people.filter((p) => p.assigned > 0);

  // Decision owners are free text on the ADR page (not Jira accounts), so list them by name.
  const ownerMap = {};
  for (const d of decisions) {
    if (!d.owner) continue;
    ownerMap[d.owner] = ownerMap[d.owner] || { name: d.owner, decisions: [] };
    ownerMap[d.owner].decisions.push(d.id);
  }
  const decisionOwners = Object.values(ownerMap).sort((a, b) => b.decisions.length - a.decisions.length);

  // ---------- What we are building: epics as workstreams ----------
  const workstreams = epics
    .map((epic) => {
      const children = work.filter((i) => i.parentKey === epic.key);
      const childDone = children.filter((i) => !isOpen(i)).length;
      const owners = [...new Set(children.map((c) => c.assignee?.displayName).filter(Boolean))].slice(0, 3);
      const progress = children.length ? childDone / children.length : epic.statusCategory === 'done' ? 1 : 0;
      let state = 'Not started';
      if (epic.statusCategory === 'done' || (children.length && childDone === children.length)) state = 'Completed';
      else if (epic.statusCategory === 'indeterminate' || childDone > 0 || children.some((c) => c.statusCategory === 'indeterminate')) state = 'In progress';
      return {
        key: epic.key,
        name: epic.summary,
        about: clip(usefulLine(epic.description), 220),
        state,
        total: children.length,
        done: childDone,
        progress,
        openBugs: children.filter((c) => /bug|incident/i.test(c.type || '') && isOpen(c)).length,
        owners,
        started: epic.created,
        finished: epic.resolved,
      };
    })
    // Live work first, then not started, then finished history.
    .sort((a, b) => ['In progress', 'Not started', 'Completed'].indexOf(a.state) - ['In progress', 'Not started', 'Completed'].indexOf(b.state));
  const unplannedCount = work.filter((i) => !i.parentKey || !epicByKey.has(i.parentKey)).length;

  // ---------- Watch-outs: what a newcomer would otherwise miss ----------
  const watchOuts = [];
  const relying = gaps.filter((g) => g.type === 'Relies on a superseded decision');
  if (relying.length) {
    watchOuts.push({
      id: 'superseded',
      severity: 'high',
      title: `${relying.length} open ticket(s) still build on a decision that was replaced`,
      detail: 'Before working on these, read the newer decision. The ticket text may describe an approach the team no longer uses.',
      keys: relying.map((g) => g.issueKey),
    });
  }
  const undocumented = gaps.filter((g) => g.type === 'Recurring bug, no fix documented');
  for (const g of undocumented) {
    watchOuts.push({
      id: g.id,
      severity: 'high',
      title: `${g.title}, and nobody has written down why`,
      detail: 'This problem keeps coming back. If you touch this area, ask the team about the root cause before changing anything.',
      keys: [g.issueKey],
    });
  }
  const urgentOpen = open.filter(isUrgent).sort((a, b) => rank(a) - rank(b));
  if (urgentOpen.length) {
    watchOuts.push({
      id: 'urgent',
      severity: 'medium',
      title: `${urgentOpen.length} open ticket(s) at the top priority`,
      detail: 'These are what the team is most worried about right now. Expect them to come up in stand-ups.',
      keys: urgentOpen.map((i) => i.key),
    });
  }
  const stale = inProgress.filter((i) => i.updated && daysBetween(i.updated, today) > 14);
  if (stale.length) {
    watchOuts.push({
      id: 'stale',
      severity: 'medium',
      title: `${stale.length} ticket(s) marked "in progress" but untouched for 2+ weeks`,
      detail: 'They may be blocked or forgotten. Check with the assignee before assuming someone is working on them.',
      keys: stale.map((i) => i.key),
    });
  }
  const missing = gaps.filter((g) => g.type === 'Missing decision');
  if (missing.length) {
    watchOuts.push({
      id: 'missing',
      severity: 'low',
      title: `${missing.length} ticket(s) refer to a decision record that does not exist`,
      detail: 'The reasoning behind these was never written down, or the record was renamed. Ask the owner.',
      keys: missing.map((g) => g.issueKey),
    });
  }
  if (supersededDecisions.length) {
    watchOuts.push({
      id: 'old-decisions',
      severity: 'low',
      title: `${supersededDecisions.length} older decision(s) no longer apply`,
      detail: 'You may still see them in old tickets, code comments or docs. See "Then vs now" for what replaced them.',
      keys: [],
      docs: supersededDecisions.map((d) => ({ title: d.id, url: d.url })),
    });
  }

  // ---------- First week plan ----------
  const toRead = readingList(documents.filter((d) => !/ADR-/i.test(d.title))).slice(0, 6);
  const mustKnowDecisions = [...activeDecisions]
    .sort((a, b) => (b.decidedOn || '').localeCompare(a.decidedOn || ''))
    .slice(0, 4)
    .map((d) => ({ id: d.id, title: d.title, url: d.url, reason: d.reason }));
  const toMeet = people.slice(0, 4).map((p) => ({ accountId: p.accountId, name: p.name, role: p.role, isLead: p.isLead }));

  // Good first tickets: not started, not urgent, not tangled in old decisions, preferably labelled for starters.
  const riskyKeys = new Set(relying.map((g) => g.issueKey));
  const pickUp = open
    .filter((i) => i.statusCategory === 'new' && !riskyKeys.has(i.key) && !isUrgent(i))
    .map((i) => {
      let score = 0;
      const reasons = [];
      if (i.labels.some((l) => STARTER_LABEL.test(l))) { score += 5; reasons.push('labelled as a starter ticket'); }
      if (!i.assignee) { score += 2; reasons.push('nobody has picked it up'); }
      if (rank(i) >= 2) { score += 1; reasons.push('not on the critical path'); }
      if (i.type === 'Bug') { score += 1; reasons.push('fixing a bug is a quick way to learn the code'); }
      return { key: i.key, summary: i.summary, type: i.type, priority: i.priority, score, reason: reasons.join(', ') || 'small, self-contained piece of work' };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const dayByDay = [
    { day: 'Day 1', focus: 'Get the big picture', tasks: [`Read this overview and the "What we build" tab`, toRead[0] ? `Read "${toRead[0].title}"` : 'Ask the lead for the main project document', 'Get access to Jira, Confluence and the code repository'] },
    { day: 'Day 2', focus: 'Learn the decisions', tasks: [mustKnowDecisions.length ? `Read the ${mustKnowDecisions.length} key active decisions (${mustKnowDecisions.map((d) => d.id).join(', ')})` : 'Ask which decisions shaped the project', supersededDecisions.length ? 'Skim "Then vs now" so you don’t follow outdated decisions' : 'Note any questions about the architecture'] },
    { day: 'Day 3', focus: 'Meet the people', tasks: [toMeet[0] ? `1:1 with ${toMeet[0].name} (${toMeet[0].isLead ? 'project lead' : 'most active'})` : 'Meet the project lead', ...toMeet.slice(1, 3).map((p) => `Intro with ${p.name}: ${p.role.toLowerCase()}`)] },
    { day: 'Day 4', focus: 'Pick up your first ticket', tasks: [pickUp[0] ? `Start ${pickUp[0].key}: ${pickUp[0].summary}` : 'Ask the lead for a first ticket', 'Use "Ticket check" to understand its background before coding'] },
    { day: 'Day 5', focus: 'Know the risks', tasks: ['Review the watch-outs and open bugs', toRead.find((d) => /runbook/i.test(d.title)) ? 'Read the runbooks so you know what to do when something breaks' : 'Ask how incidents are handled', 'Write down what was unclear, then fix the docs (or ask)'] },
  ];

  // ---------- Then vs now ----------
  const decisionChanges = supersededDecisions.map((old) => {
    const replacement = old.supersededBy ? decisionByNumber.get(adrNumber(old.supersededBy)) : null;
    return {
      oldId: old.id,
      oldTitle: old.title,
      oldUrl: old.url,
      oldReason: old.reason,
      newId: replacement?.id || old.supersededBy || null,
      newTitle: replacement?.title || null,
      newUrl: replacement?.url || null,
      newReason: replacement?.reason || null,
      changedOn: old.supersededOn || replacement?.decidedOn || null,
    };
  });
  const phases = workstreams
    .filter((w) => w.started)
    .map((w) => ({ key: w.key, name: w.name, state: w.state, started: w.started, finished: w.finished }))
    .sort((a, b) => (a.started || '').localeCompare(b.started || ''));
  const recentEvents = [...timeline].slice(-6).reverse();

  // ---------- Bugs & changes ----------
  const personName = (u) => u?.displayName || 'Unassigned';
  const openBugList = [...openBugs]
    .sort((a, b) => rank(a) - rank(b) || (b.created || '').localeCompare(a.created || ''))
    .slice(0, 10)
    .map((b) => ({ key: b.key, summary: b.summary, priority: b.priority, status: b.status, assignee: personName(b.assignee), area: epicName(b) }));
  const recurring = gaps.filter((g) => g.type.startsWith('Recurring'));
  const recentlyDone = [...done]
    .filter((i) => i.resolved)
    .sort((a, b) => b.resolved.localeCompare(a.resolved))
    .slice(0, 8)
    .map((i) => ({ key: i.key, summary: i.summary, type: i.type, date: i.resolved }));
  const recentlyAdded = [...open]
    .sort((a, b) => (b.created || '').localeCompare(a.created || ''))
    .slice(0, 8)
    .map((i) => ({ key: i.key, summary: i.summary, type: i.type, date: i.created, status: i.status }));

  // ---------- Ticket check: compact data for every ticket ----------
  const gapsByKey = {};
  for (const g of gaps) (gapsByKey[g.issueKey] = gapsByKey[g.issueKey] || []).push({ type: g.type, title: g.title });
  const tickets = work.map((i) => {
    const mentioned = [...new Set([...`${i.summary}\n${i.description}`.matchAll(ADR_MENTION)].map((m) => m[1].toUpperCase()))]
      .map((n) => decisionByNumber.get(n))
      .filter(Boolean);
    const linked = decisions.filter((d) => d.relatedIssues.includes(i.key));
    const related = [...new Map([...mentioned, ...linked].map((d) => [d.id, d])).values()].map((d) => ({
      id: d.id,
      title: d.title,
      url: d.url,
      status: d.status,
      supersededBy: d.supersededBy,
    }));
    const epic = epicByKey.get(i.parentKey);
    // Who to ask: the assignee, else the most active person in the same workstream, else the lead.
    const epicExpert = epic ? people.find((p) => p.areas.includes(epic.summary)) : null;
    const askUser = i.assignee || (epicExpert ? { accountId: epicExpert.accountId, displayName: epicExpert.name } : project.lead);
    return {
      key: i.key,
      summary: i.summary,
      type: i.type,
      typeMeaning: TYPE_MEANING[i.type] || 'A team-specific kind of work. Ask the lead what it is used for.',
      status: i.status,
      statusCategory: i.statusCategory,
      priority: i.priority,
      urgent: isUrgent(i),
      labels: i.labels,
      about: clip(usefulLine(i.description), 300),
      created: i.created,
      resolved: i.resolved,
      updated: i.updated,
      stale: i.statusCategory === 'indeterminate' && !!i.updated && daysBetween(i.updated, today) > 14,
      assignee: i.assignee,
      askUser: askUser || null,
      askReason: i.assignee ? 'Assigned to this ticket' : epicExpert ? `Most active in "${epic.summary}"` : 'Project lead',
      epic: epic ? { key: epic.key, name: epic.summary } : null,
      decisions: related,
      gaps: gapsByKey[i.key] || [],
    };
  });

  return {
    project: {
      ...project,
      about: clip(project.description || '', 400),
    },
    stats: {
      total: work.length,
      done: done.length,
      open: open.length,
      inProgress: inProgress.length,
      percentDone: work.length ? Math.round((done.length / work.length) * 100) : 0,
      bugsTotal: bugs.length,
      openBugs: openBugs.length,
      urgentOpen: urgentOpen.length,
      decisions: decisions.length,
      activeDecisions: activeDecisions.length,
      supersededDecisions: supersededDecisions.length,
      people: activePeople.length,
      workstreams: epics.length,
      activeWorkstreams: workstreams.filter((w) => w.state === 'In progress').length,
      documents: documents.length,
      watchOuts: watchOuts.length,
    },
    leadIsKnown: !!lead,
    workstreams,
    unplannedCount,
    people,
    decisionOwners,
    watchOuts,
    firstWeek: { toRead, mustKnowDecisions, toMeet, pickUp, dayByDay },
    thenVsNow: { decisionChanges, phases, recentEvents },
    bugs: { openBugList, recurring, recentlyDone, recentlyAdded },
    tickets,
  };
};
