/**
 * "What we build" tab: the project's workstreams (Jira epics) explained for a newcomer.
 * Each card answers: what is it, how far along is it, who works on it, is it healthy?
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, ProgressBar, Strong, xcss } from '@forge/react';
import { IssueLink, SectionTitle, formatDate } from '../../components';

const cardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.250',
  width: '360px',
  minHeight: '220px',
});

const STATE_APPEARANCE = { 'In progress': 'inprogress', 'Not started': 'default', Completed: 'success' };

const WorkstreamCard = ({ w }) => (
  <Box xcss={cardStyle}>
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance={STATE_APPEARANCE[w.state]}>{w.state}</Lozenge>
        <IssueLink issueKey={w.key} />
        {w.openBugs > 0 && <Lozenge appearance="removed">{w.openBugs} open bug{w.openBugs === 1 ? '' : 's'}</Lozenge>}
      </Inline>
      <Heading size="small">{w.name}</Heading>
      <Text color="color.text.subtle">{w.about || 'No description on the epic yet. Ask the owners what this covers.'}</Text>
      <Stack space="space.050">
        <ProgressBar value={w.progress} appearance={w.state === 'Completed' ? 'success' : 'default'} ariaLabel={`${w.name} progress`} />
        <Text size="small" color="color.text.subtlest">
          {w.total ? `${w.done} of ${w.total} tickets done (${Math.round(w.progress * 100)}%)` : 'No tickets linked yet'}
          {w.started ? ` · started ${formatDate(w.started)}` : ''}
          {w.finished ? ` · finished ${formatDate(w.finished)}` : ''}
        </Text>
      </Stack>
      <Text size="small">
        <Strong>Ask about it:</Strong> {w.owners.length ? w.owners.join(', ') : 'nobody assigned yet'}
      </Text>
    </Stack>
  </Box>
);

const WhatWeBuild = ({ onboarding }) => {
  const { workstreams, unplannedCount, project } = onboarding;
  const live = workstreams.filter((w) => w.state !== 'Completed');
  const finished = workstreams.filter((w) => w.state === 'Completed');
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        <Stack space="space.100">
          <SectionTitle
            title="What the team is building"
            subtitle="Work in Jira is grouped into workstreams (called epics). Each card is one big goal and the tickets that deliver it."
          />
          {project.about && (
            <Text>
              <Strong>Project purpose:</Strong> {project.about}
            </Text>
          )}
        </Stack>

        {workstreams.length === 0 && (
          <Text color="color.text.subtle">
            This space has no epics, so work is not grouped into workstreams. Use the Bugs & changes tab and Ticket check to explore individual tickets.
          </Text>
        )}

        {live.length > 0 && (
          <Stack space="space.200">
            <Heading size="small">Current and upcoming work ({live.length})</Heading>
            <Inline space="space.200" shouldWrap alignBlock="start">
              {live.map((w) => (
                <WorkstreamCard key={w.key} w={w} />
              ))}
            </Inline>
          </Stack>
        )}

        {finished.length > 0 && (
          <Stack space="space.200">
            <Heading size="small">Already delivered ({finished.length})</Heading>
            <Text color="color.text.subtle">Finished work is still useful: it explains why the system looks the way it does today.</Text>
            <Inline space="space.200" shouldWrap alignBlock="start">
              {finished.map((w) => (
                <WorkstreamCard key={w.key} w={w} />
              ))}
            </Inline>
          </Stack>
        )}

        {unplannedCount > 0 && (
          <Text size="small" color="color.text.subtlest">
            {unplannedCount} ticket{unplannedCount === 1 ? ' is' : 's are'} not part of any workstream (one-off tasks, support and housekeeping).
          </Text>
        )}
      </Stack>
    </Box>
  );
};

export default WhatWeBuild;
