/**
 * "Ticket check" tab: pick any ticket and get a plain-language briefing before you
 * start on it: what it is, where it fits, which decisions apply, known risks and
 * who to ask. Everything is computed in resolvers/onboarding.js (data.onboarding.tickets).
 */
import React, { useState } from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Select, SectionMessage, User, Strong, Label, xcss } from '@forge/react';
import { IssueLink, DocRef, Field, SectionTitle, formatDate, priorityAppearance, statusAppearance, statusMeaning } from '../../components';

const cardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.300',
});
const selectStyle = xcss({ maxWidth: '640px' });

/** Builds the "before you start" checklist for a ticket from its risks. */
const checklist = (t) => {
  const steps = [];
  if (t.statusCategory === 'done') steps.push('This ticket is finished. Read it to learn how a past problem was solved.');
  if (t.assignee && t.statusCategory !== 'done') steps.push(`It is assigned to ${t.assignee.displayName}. Talk to them before you change anything.`);
  if (!t.assignee && t.statusCategory !== 'done') steps.push('Nobody has it yet. Agree with the lead before you pick it up.');
  if (t.epic) steps.push(`Skim the workstream "${t.epic.name}" (${t.epic.key}) for context.`);
  t.decisions.filter((d) => d.status === 'SUPERSEDED').forEach((d) =>
    steps.push(`It mentions ${d.id}, which was replaced${d.supersededBy ? ` by ${d.supersededBy}` : ''}. Follow the newer decision, not the ticket text.`)
  );
  t.decisions.filter((d) => d.status === 'ACTIVE').forEach((d) => steps.push(`Read ${d.id} (${d.title}). Your change must respect it.`));
  if (t.stale) steps.push('It has been "in progress" for over two weeks with no update. It may be blocked.');
  if (t.urgent && t.statusCategory !== 'done') steps.push('It is top priority, so expect close attention and quick reviews.');
  if (t.gaps.some((g) => g.type.startsWith('Recurring'))) steps.push('It belongs to a bug pattern that keeps recurring. Look at the earlier tickets first.');
  if (steps.length === 0) steps.push('No special risks found. Read the description in Jira and you are good to go.');
  return steps;
};

const Briefing = ({ t }) => (
  <Box xcss={cardStyle}>
    <Stack space="space.250">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <IssueLink issueKey={t.key} />
        <Lozenge>{t.type}</Lozenge>
        <Lozenge appearance={statusAppearance(t.status)}>{t.status}</Lozenge>
        {t.priority && <Lozenge appearance={priorityAppearance(t.priority)}>{t.priority} priority</Lozenge>}
        {t.stale && <Lozenge appearance="moved">No update for 2+ weeks</Lozenge>}
      </Inline>
      <Heading size="medium">{t.summary}</Heading>

      <Inline space="space.500" shouldWrap alignBlock="start">
        <Field label="What kind of work this is">
          <Text>{t.typeMeaning}</Text>
        </Field>
        <Field label="Where it is right now">
          <Text>
            {statusMeaning(t.statusCategory)}
            {t.resolved ? ` (finished ${formatDate(t.resolved)})` : t.created ? ` (opened ${formatDate(t.created)})` : ''}
          </Text>
        </Field>
        <Field label="Part of">
          {t.epic ? (
            <Inline space="space.100" alignBlock="center">
              <IssueLink issueKey={t.epic.key} />
              <Text>{t.epic.name}</Text>
            </Inline>
          ) : (
            <Text color="color.text.subtle">Not part of a workstream</Text>
          )}
        </Field>
      </Inline>

      {t.about && (
        <Field label="In the ticket's own words">
          <Text>{t.about}</Text>
        </Field>
      )}

      <Field label="Decisions that apply">
        {t.decisions.length === 0 ? (
          <Text color="color.text.subtle">No decision record mentions this ticket.</Text>
        ) : (
          <Stack space="space.075">
            {t.decisions.map((d) => (
              <Inline key={d.id} space="space.100" alignBlock="center" shouldWrap>
                <Lozenge appearance={d.status === 'ACTIVE' ? 'success' : 'moved'}>
                  {d.status === 'ACTIVE' ? 'Applies' : `Replaced${d.supersededBy ? ` by ${d.supersededBy}` : ''}`}
                </Lozenge>
                <DocRef title={d.id} url={d.url} />
                <Text>{d.title}</Text>
              </Inline>
            ))}
          </Stack>
        )}
      </Field>

      {t.gaps.length > 0 && (
        <SectionMessage appearance="warning" title="Known knowledge gaps on this ticket">
          <Stack space="space.050">
            {t.gaps.map((g) => (
              <Text key={g.title}>
                <Strong>{g.type}:</Strong> {g.title}
              </Text>
            ))}
          </Stack>
        </SectionMessage>
      )}

      <Field label="Before you start">
        <Stack space="space.075">
          {checklist(t).map((step, i) => (
            <Text key={step}>
              {i + 1}. {step}
            </Text>
          ))}
        </Stack>
      </Field>

      <Field label={`Who to ask: ${t.askReason.toLowerCase()}`}>
        {t.askUser ? <User accountId={t.askUser.accountId} /> : <Text color="color.text.subtle">No one identified. Ask in the team channel.</Text>}
      </Field>

      {t.labels.length > 0 && (
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtlest">Labels:</Text>
          {t.labels.map((l) => (
            <Lozenge key={l}>{l}</Lozenge>
          ))}
        </Inline>
      )}
    </Stack>
  </Box>
);

const TicketCheck = ({ onboarding }) => {
  const { tickets } = onboarding;
  const [selectedKey, setSelectedKey] = useState(null);

  // Open tickets first (that is what a newcomer is about to work on), then finished ones.
  const options = [
    ...tickets.filter((t) => t.statusCategory !== 'done').map((t) => ({ label: `${t.key} · ${t.summary}`, value: t.key })),
    ...tickets.filter((t) => t.statusCategory === 'done').map((t) => ({ label: `${t.key} · ${t.summary} (finished)`, value: t.key })),
  ];
  const selected = tickets.find((t) => t.key === selectedKey);

  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.300">
        <SectionTitle
          title="Ticket check"
          subtitle="Pick any ticket to get a briefing before you work on it: what it is, where it fits, which decisions apply, what could go wrong and who to ask."
        />
        <Box xcss={selectStyle}>
          <Stack space="space.050">
            <Label labelFor="devdna-ticket-select">Ticket</Label>
            <Select
              inputId="devdna-ticket-select"
              isSearchable
              isClearable
              placeholder="Type a key or a few words, e.g. “login” or the ticket number"
              options={options}
              onChange={(option) => setSelectedKey(option ? option.value : null)}
            />
          </Stack>
        </Box>
        {selected ? (
          <Briefing t={selected} />
        ) : (
          <Text color="color.text.subtle">
            Tip: try one of the tickets from “Pick up” on the Start here tab first.
          </Text>
        )}
      </Stack>
    </Box>
  );
};

export default TicketCheck;
