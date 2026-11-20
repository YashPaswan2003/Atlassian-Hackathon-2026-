/**
 * "Glossary" tab: the words a newcomer will hear in stand-ups, tickets and docs.
 * General Jira / engineering terms are fixed; the project-specific part (statuses,
 * work types, decision ids) is read from the live data so it matches this space.
 */
import React from 'react';
import { Box, Stack, Inline, Text, Lozenge, DynamicTable } from '@forge/react';
import { SectionTitle, statusAppearance } from '../../components';

const TERMS = [
  ['Space / project', 'The Jira area for this team. DevDNA reads everything from this one space.'],
  ['Epic / workstream', 'A large goal that groups many tickets, e.g. a new feature or a migration.'],
  ['Ticket / work item / issue', 'One unit of work in Jira (story, task, bug, …). It has a key like ABC-12.'],
  ['Status', 'Where a ticket is in its life: not started, in progress or done.'],
  ['Priority', 'How urgent a ticket is. Highest and High are what the team is most worried about.'],
  ['ADR (decision record)', 'A Confluence page that explains one important technical decision: what was chosen and why.'],
  ['Active decision', 'A decision that still applies. New work must respect it.'],
  ['Superseded / replaced', 'An old decision that was replaced by a newer one. Don’t follow it, even if old tickets mention it.'],
  ['Runbook', 'Step-by-step instructions for operating or fixing the system.'],
  ['Postmortem', 'A write-up after an incident: what broke, why, and what was changed.'],
  ['Knowledge gap', 'Something DevDNA found that is missing, outdated or contradictory in the project knowledge.'],
  ['Recurring bug', 'The same kind of problem reported 3+ times. Usually a sign of an unfixed root cause.'],
];

const head = { cells: [{ key: 'term', content: 'Term' }, { key: 'meaning', content: 'What it means here' }] };

const Glossary = ({ data }) => {
  const statuses = Object.keys(data.issues.counts);
  // Work type → plain meaning, as computed on the backend for each ticket (onboarding.js TYPE_MEANING).
  const typeMeaning = {};
  data.onboarding.tickets.forEach((t) => {
    if (t.type) typeMeaning[t.type] = t.typeMeaning;
  });
  const types = Object.keys(typeMeaning);
  const rows = TERMS.map(([term, meaning]) => ({
    key: term,
    cells: [
      { key: 'term', content: <Text weight="medium">{term}</Text> },
      { key: 'meaning', content: <Text>{meaning}</Text> },
    ],
  }));
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        <SectionTitle title="Glossary" subtitle="Words you will hear in stand-ups, tickets and docs, explained simply." />
        <DynamicTable head={head} rows={rows} />

        <Stack space="space.150">
          <SectionTitle title="Work types used in this space" subtitle="Every ticket has one of these types." />
          {types.map((type) => (
            <Inline key={type} space="space.150" alignBlock="center">
              <Lozenge>{type}</Lozenge>
              <Text>{typeMeaning[type]}</Text>
            </Inline>
          ))}
        </Stack>

        <Stack space="space.150">
          <SectionTitle title="Statuses used in this space" subtitle="The steps a ticket moves through, with how many tickets are in each right now." />
          <Inline space="space.100" shouldWrap>
            {statuses.map((status) => (
              <Lozenge key={status} appearance={statusAppearance(status)}>
                {status}: {data.issues.counts[status]}
              </Lozenge>
            ))}
          </Inline>
        </Stack>

        {data.decisions.length > 0 && (
          <Stack space="space.150">
            <SectionTitle title="Decision ids" subtitle="When someone says an id like these, they mean a decision record." />
            <Inline space="space.100" shouldWrap>
              {data.decisions.map((d) => (
                <Lozenge key={d.id} appearance={d.status === 'ACTIVE' ? 'success' : 'moved'}>
                  {d.id}
                </Lozenge>
              ))}
            </Inline>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default Glossary;
