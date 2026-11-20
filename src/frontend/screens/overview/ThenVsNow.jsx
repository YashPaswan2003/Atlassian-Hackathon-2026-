/**
 * "Then vs now" tab: how the project changed over time, so a newcomer doesn't follow
 * an old decision they found in an outdated ticket, doc or code comment.
 *   - Decisions that were replaced: old approach → current approach
 *   - Project phases (epics) in date order
 *   - Latest events from the project timeline
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Button, Strong, xcss } from '@forge/react';
import { DocRef, IssueLink, SectionTitle, formatDate, tintedPanel } from '../../components';

const thenPanel = tintedPanel('color.background.neutral');
const nowPanel = tintedPanel('color.background.accent.green.subtlest');
const halfStyle = xcss({ width: '420px' });

const timelineItemStyle = xcss({
  borderLeftWidth: 'border.width.selected',
  borderLeftStyle: 'solid',
  borderLeftColor: 'color.border.brand',
  paddingInlineStart: 'space.200',
});

const ChangeRow = ({ c }) => (
  <Stack space="space.100">
    <Text size="small" color="color.text.subtlest">
      {c.changedOn ? `Changed ${formatDate(c.changedOn)}` : 'Change date not recorded'}
    </Text>
    <Inline space="space.200" shouldWrap alignBlock="stretch">
      <Box xcss={halfStyle}>
        <Box xcss={thenPanel}>
          <Stack space="space.075">
            <Inline space="space.100" alignBlock="center">
              <Lozenge appearance="moved">Then (no longer applies)</Lozenge>
              <DocRef title={c.oldId} url={c.oldUrl} />
            </Inline>
            <Text weight="medium">{c.oldTitle}</Text>
            {c.oldReason && <Text size="small" color="color.text.subtle">{c.oldReason}</Text>}
          </Stack>
        </Box>
      </Box>
      <Box xcss={halfStyle}>
        <Box xcss={nowPanel}>
          <Stack space="space.075">
            <Inline space="space.100" alignBlock="center">
              <Lozenge appearance="success">Now (follow this)</Lozenge>
              {c.newId ? <DocRef title={c.newId} url={c.newUrl} /> : <Text size="small">Replacement not recorded</Text>}
            </Inline>
            <Text weight="medium">{c.newTitle || 'Ask the decision owner what replaced it.'}</Text>
            {c.newReason && <Text size="small" color="color.text.subtle">{c.newReason}</Text>}
          </Stack>
        </Box>
      </Box>
    </Inline>
  </Stack>
);

const ThenVsNow = ({ onboarding, onNavigate }) => {
  const { decisionChanges, phases, recentEvents } = onboarding.thenVsNow;
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        <Stack space="space.200">
          <SectionTitle
            title="Decisions that changed"
            subtitle="Older tickets, docs and code may still describe the old approach. When you see one, follow the “Now” column."
          />
          {decisionChanges.length === 0 && (
            <Text color="color.text.subtle">No decisions have been replaced. Everything in the decision records still applies.</Text>
          )}
          {decisionChanges.map((c) => (
            <ChangeRow key={c.oldId} c={c} />
          ))}
        </Stack>

        {phases.length > 0 && (
          <Stack space="space.200">
            <SectionTitle title="Project phases" subtitle="The big workstreams in the order they started." />
            {phases.map((p) => (
              <Inline key={p.key} space="space.150" alignBlock="center" shouldWrap>
                <Text size="small" color="color.text.subtlest">
                  {formatDate(p.started)}
                  {p.finished ? ` → ${formatDate(p.finished)}` : ' → today'}
                </Text>
                <Lozenge appearance={p.state === 'Completed' ? 'success' : p.state === 'In progress' ? 'inprogress' : 'default'}>{p.state}</Lozenge>
                <Text weight="medium">{p.name}</Text>
                <IssueLink issueKey={p.key} />
              </Inline>
            ))}
          </Stack>
        )}

        <Stack space="space.200">
          <Inline spread="space-between" alignBlock="center" shouldWrap>
            <SectionTitle title="Latest events" subtitle="The most recent milestones and decisions." />
            <Button appearance="subtle" onClick={() => onNavigate('memory')}>Full history in Project Memory →</Button>
          </Inline>
          {recentEvents.length === 0 && <Text color="color.text.subtle">No dated events yet.</Text>}
          {recentEvents.map((e) => (
            <Box key={e.id} xcss={timelineItemStyle}>
              <Stack space="space.050">
                <Inline space="space.100" alignBlock="center" shouldWrap>
                  <Lozenge appearance={e.kind === 'Decision' ? 'discovery' : 'default'}>{e.kind}</Lozenge>
                  <Heading size="xsmall">{e.title}</Heading>
                  <Text size="small" color="color.text.subtlest">{formatDate(e.date)}</Text>
                </Inline>
                {e.summary && <Text color="color.text.subtle">{e.summary}</Text>}
              </Stack>
            </Box>
          ))}
        </Stack>

        <Text size="small" color="color.text.subtlest">
          <Strong>Rule of thumb:</Strong> if a ticket or page mentions a decision marked “Then”, check the newer one before you build anything.
        </Text>
      </Stack>
    </Box>
  );
};

export default ThenVsNow;
