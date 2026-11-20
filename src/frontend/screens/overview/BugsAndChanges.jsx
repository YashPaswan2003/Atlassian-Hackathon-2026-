/**
 * "Bugs & changes" tab: what is broken, what keeps breaking, and what changed recently.
 * Helps a newcomer understand the project's current pain points and momentum.
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Button, DynamicTable, xcss } from '@forge/react';
import { IssueLink, DocRef, SectionTitle, formatDate, priorityAppearance, statusAppearance, tintedPanel } from '../../components';

const recurringPanel = tintedPanel('color.background.danger');
const listStyle = xcss({ width: '440px' });

const BUG_HEAD = {
  cells: [
    { key: 'key', content: 'Ticket' },
    { key: 'summary', content: 'What is wrong' },
    { key: 'priority', content: 'Priority' },
    { key: 'status', content: 'Status' },
    { key: 'owner', content: 'Who has it' },
    { key: 'area', content: 'Area' },
  ],
};

const bugRows = (bugs) =>
  bugs.map((b) => ({
    key: b.key,
    cells: [
      { key: 'key', content: <IssueLink issueKey={b.key} /> },
      { key: 'summary', content: <Text>{b.summary}</Text> },
      { key: 'priority', content: b.priority ? <Lozenge appearance={priorityAppearance(b.priority)}>{b.priority}</Lozenge> : <Text>-</Text> },
      { key: 'status', content: <Lozenge appearance={statusAppearance(b.status)}>{b.status}</Lozenge> },
      { key: 'owner', content: <Text>{b.assignee}</Text> },
      { key: 'area', content: <Text size="small" color="color.text.subtle">{b.area || '-'}</Text> },
    ],
  }));

/** Short dated list ("recently finished", "recently added"). */
const DatedList = ({ title, subtitle, items, verb }) => (
  <Box xcss={listStyle}>
    <Stack space="space.150">
      <SectionTitle title={title} subtitle={subtitle} />
      {items.length === 0 && <Text color="color.text.subtle">Nothing yet.</Text>}
      {items.map((i) => (
        <Inline key={i.key} space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtlest">{verb} {formatDate(i.date)}</Text>
          <IssueLink issueKey={i.key} />
          <Lozenge>{i.type}</Lozenge>
          <Text>{i.summary}</Text>
        </Inline>
      ))}
    </Stack>
  </Box>
);

const BugsAndChanges = ({ onboarding, onNavigate }) => {
  const { openBugList, recurring, recentlyDone, recentlyAdded } = onboarding.bugs;
  const { openBugs, bugsTotal } = onboarding.stats;
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        {recurring.length > 0 && (
          <Box xcss={recurringPanel}>
            <Stack space="space.150">
              <Inline spread="space-between" alignBlock="center" shouldWrap>
                <Heading size="small">Problems that keep coming back</Heading>
                <Button appearance="subtle" onClick={() => onNavigate('gaps')}>Details in Knowledge Gaps →</Button>
              </Inline>
              <Text color="color.text.subtle">
                The same kind of bug has been reported several times. Learn these early: they are the parts of the system most likely to break when you change them.
              </Text>
              {recurring.map((g) => (
                <Stack key={g.id} space="space.050">
                  <Inline space="space.100" alignBlock="center" shouldWrap>
                    <Lozenge appearance={g.type.includes('no fix') ? 'removed' : 'moved'}>{g.type.includes('no fix') ? 'No fix documented' : 'Documented'}</Lozenge>
                    <Text weight="medium">{g.title}</Text>
                  </Inline>
                  <Text size="small">{g.description}</Text>
                  <Inline space="space.150" shouldWrap>
                    <IssueLink issueKey={g.issueKey} />
                    {g.docTitle && <DocRef title={g.docTitle} url={g.docUrl} />}
                  </Inline>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}

        <Stack space="space.150">
          <SectionTitle
            title={`Open bugs (${openBugs} of ${bugsTotal})`}
            subtitle="Most urgent first. If you are asked to help with support, these are the ones people will talk about."
          />
          {openBugList.length === 0 ? (
            <Text color="color.text.subtle">No open bugs right now.</Text>
          ) : (
            <DynamicTable head={BUG_HEAD} rows={bugRows(openBugList)} />
          )}
          {openBugs > openBugList.length && (
            <Text size="small" color="color.text.subtlest">Showing the {openBugList.length} most urgent. See the full list in Jira.</Text>
          )}
        </Stack>

        <Inline space="space.400" shouldWrap alignBlock="start">
          <DatedList title="Recently finished" subtitle="What the team shipped or closed lately." items={recentlyDone} verb="Done" />
          <DatedList title="Recently added" subtitle="New work that just landed in the backlog." items={recentlyAdded} verb="Added" />
        </Inline>
      </Stack>
    </Box>
  );
};

export default BugsAndChanges;
