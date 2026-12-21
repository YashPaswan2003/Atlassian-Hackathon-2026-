/**
 * Knowledge Gaps: missing, outdated or risky project knowledge, found by rules in
 * resolvers/analysis.js. Every gap links to the Jira work item and Confluence record
 * it is based on, and says in plain words why it matters and what a newcomer should do.
 */
import React from 'react';
import { Stack, Inline, Heading, Text, Lozenge, EmptyState, Strong } from '@forge/react';
import { Card, PageHeader, NewcomerGuide, IssueLink, DocRef, Field, StatTile } from '../components';

/**
 * Plain-language explanation per gap type: a friendlier label, why a newcomer should
 * care, and the concrete next step. Keyed by the `type` produced in analysis.js.
 */
const GAP_HELP = {
  'Relies on a superseded decision': {
    label: 'Built on an outdated decision',
    appearance: 'removed',
    why: 'The ticket describes an approach the team has since replaced. If you follow the ticket text, you may build the wrong thing.',
    todo: 'Read the newer decision first, then check with the ticket owner whether the ticket should be updated.',
  },
  'Missing decision': {
    label: 'Refers to a missing decision',
    appearance: 'new',
    why: 'The ticket points to a decision record that does not exist, so the reasoning behind it is not written down anywhere.',
    todo: 'Ask the ticket owner or project lead what was decided, and suggest writing it down.',
  },
  'Recurring bug, no fix documented': {
    label: 'Keeps breaking, cause unknown',
    appearance: 'moved',
    why: 'The same problem has been reported several times and nobody has documented the root cause. It is likely to break again.',
    todo: 'Be extra careful in this area. Read the earlier bug tickets before changing related code.',
  },
  'Recurring bug': {
    label: 'Keeps breaking, fix documented',
    appearance: 'default',
    why: 'This problem came up several times, but a decision or page explains it, so there is a known approach.',
    todo: 'Read the linked record so you understand the fix before touching this area.',
  },
};
const helpFor = (type) => GAP_HELP[type] || { label: type, appearance: 'default', why: '', todo: '' };

const GapCard = ({ gap }) => {
  const help = helpFor(gap.type);
  return (
    <Card>
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance={help.appearance}>{help.label}</Lozenge>
      </Inline>
      <Heading size="small">{gap.title}</Heading>
      <Field label="What DevDNA found">
        <Text>{gap.description}</Text>
      </Field>
      {help.why && (
        <Field label="Why it matters">
          <Text>{help.why}</Text>
        </Field>
      )}
      {help.todo && (
        <Field label="What to do">
          <Text>
            <Strong>{help.todo}</Strong>
          </Text>
        </Field>
      )}
      <Inline space="space.400" shouldWrap>
        <Field label="Related ticket">
          <IssueLink issueKey={gap.issueKey} />
        </Field>
        <Field label="Confluence record">
          <DocRef title={gap.docTitle} url={gap.docUrl} />
        </Field>
      </Inline>
    </Card>
  );
};

const KnowledgeGaps = ({ onNavigate, data }) => {
  const count = (type) => data.gaps.filter((g) => g.type === type).length;
  return (
    <Stack space="space.300">
      <PageHeader
        crumb="Knowledge Gaps"
        title="Knowledge Gaps"
        description="Places where the project's knowledge is missing, outdated or risky, found automatically from Jira and Confluence."
        whyItMatters="these are the traps experienced team members already know about. Check this list before you pick up a ticket."
        onNavigate={onNavigate}
      />
      <NewcomerGuide
        steps={[
          'Red cards first: tickets built on an outdated decision. Following them as written can produce the wrong result.',
          'Read "Why it matters" and "What to do" on each card. They tell you what to check and who to ask.',
          'Use the ticket and record links to see the evidence for yourself.',
        ]}
        terms={[
          ['Superseded decision', 'a decision that a newer one replaced'],
          ['Recurring bug', 'the same kind of problem reported three or more times'],
        ]}
      />
      <Inline space="space.200" shouldWrap>
        <StatTile label="Outdated decision" value={count('Relies on a superseded decision')} hint="Tickets to double-check" />
        <StatTile label="Missing decision" value={count('Missing decision')} hint="Reasoning never written down" />
        <StatTile label="Recurring, cause unknown" value={count('Recurring bug, no fix documented')} hint="Fragile areas" />
        <StatTile label="Recurring, documented" value={count('Recurring bug')} hint="Known fix exists" />
      </Inline>
      {data.gaps.length === 0 && (
        <EmptyState header="No knowledge gaps found" description="Tickets, decisions and docs are consistent. Nothing to watch out for here." />
      )}
      {data.gaps.map((gap) => (
        <GapCard key={gap.id} gap={gap} />
      ))}
      <Text size="small" color="color.text.subtlest">
        How gaps are found: open tickets that cite replaced or missing decisions, and bug themes reported 3+ times. AI conflict checks (new work that contradicts an active decision) are coming next.
      </Text>
    </Stack>
  );
};

export default KnowledgeGaps;
