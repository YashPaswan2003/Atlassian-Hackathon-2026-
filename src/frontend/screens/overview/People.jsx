/**
 * "People" tab: who is on the project, what each person knows, and who owns which
 * decisions. Built from ticket assignees/reporters in Jira and ADR owners in Confluence.
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Tag, TagGroup, User, xcss } from '@forge/react';
import { IssueLink, SectionTitle, formatDate } from '../../components';

const personCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.250',
  width: '320px',
  minHeight: '180px',
});

const PersonCard = ({ p }) => (
  <Box xcss={personCardStyle}>
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="center">
        <User accountId={p.accountId} />
        {p.isLead && <Lozenge appearance="discovery">Project lead</Lozenge>}
      </Inline>
      <Text color="color.text.subtle">{p.role}</Text>
      <Text size="small">
        {p.assigned} ticket{p.assigned === 1 ? '' : 's'} assigned · {p.open} open · {p.reported} raised
        {p.lastActive ? ` · last active ${formatDate(p.lastActive)}` : ''}
      </Text>
      {p.areas.length > 0 && (
        <TagGroup>
          {p.areas.map((area) => (
            <Tag key={area} text={area} />
          ))}
        </TagGroup>
      )}
      {p.inProgress.length > 0 && (
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Text size="small" color="color.text.subtlest">Working on now:</Text>
          {p.inProgress.slice(0, 4).map((key) => (
            <IssueLink key={key} issueKey={key} />
          ))}
        </Inline>
      )}
    </Stack>
  </Box>
);

const People = ({ onboarding }) => {
  const { people, decisionOwners } = onboarding;
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        <SectionTitle
          title="Who is who"
          subtitle="Everyone who works on or raises tickets in this space, with the areas they know best. The lead is shown first, then by how much work they carry."
        />
        {people.length === 0 && <Text color="color.text.subtle">No tickets have an assignee or reporter yet.</Text>}
        <Inline space="space.200" shouldWrap alignBlock="start">
          {people.map((p) => (
            <PersonCard key={p.accountId} p={p} />
          ))}
        </Inline>

        {decisionOwners.length > 0 && (
          <Stack space="space.150">
            <Heading size="small">Who owns which decisions</Heading>
            <Text color="color.text.subtle">
              If you have a question about why something was built a certain way, these are the people who made the call (from the Owner field of each decision record).
            </Text>
            {decisionOwners.map((o) => (
              <Inline key={o.name} space="space.100" alignBlock="center" shouldWrap>
                <Text weight="medium">{o.name}</Text>
                <Text size="small" color="color.text.subtlest">owns</Text>
                {o.decisions.map((id) => (
                  <Lozenge key={id}>{id}</Lozenge>
                ))}
              </Inline>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default People;
