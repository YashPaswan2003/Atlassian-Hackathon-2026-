/**
 * Knowledge Gaps: missing, outdated or risky project knowledge, found by rules in
 * resolvers/analysis.js. Every gap links to the Jira work item and Confluence record
 * it is based on.
 */
import React from 'react';
import { Stack, Inline, Heading, Text, Lozenge, EmptyState, SectionMessage } from '@forge/react';
import { Card, PageHeader, IssueLink, DocRef, Field } from '../components';

// Colour each gap type so the most serious ones stand out.
const gapAppearance = (type) => {
  if (type.startsWith('Relies on')) return 'removed';
  if (type.startsWith('Missing')) return 'new';
  if (type.includes('no fix')) return 'moved';
  return 'default';
};

const GapCard = ({ gap }) => (
  <Card>
    <Inline space="space.100" alignBlock="center" shouldWrap>
      <Lozenge appearance={gapAppearance(gap.type)}>{gap.type}</Lozenge>
    </Inline>
    <Heading size="small">{gap.title}</Heading>
    <Field label="Details">
      <Text>{gap.description}</Text>
    </Field>
    <Inline space="space.400" shouldWrap>
      <Field label="Related Jira work">
        <IssueLink issueKey={gap.issueKey} />
      </Field>
      <Field label="Confluence record">
        <DocRef title={gap.docTitle} url={gap.docUrl} />
      </Field>
    </Inline>
  </Card>
);

const KnowledgeGaps = ({ onNavigate, data }) => (
  <Stack space="space.300">
    <PageHeader
      crumb="Knowledge Gaps"
      title="Knowledge Gaps"
      description="Find missing, outdated and risky project knowledge so your team knows where it needs improving."
      onNavigate={onNavigate}
    />
    <SectionMessage appearance="information">
      <Text>
        These gaps come from rules: open work citing superseded or missing decisions, and bugs that keep recurring.
        AI conflict checks (new work that contradicts an active decision) are coming next.
      </Text>
    </SectionMessage>
    {data.gaps.length === 0 && <EmptyState header="No knowledge gaps found" />}
    {data.gaps.map((gap) => (
      <GapCard key={gap.id} gap={gap} />
    ))}
  </Stack>
);

export default KnowledgeGaps;
