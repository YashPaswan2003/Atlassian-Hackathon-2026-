/**
 * Decision Intelligence: why decisions were made, with the Jira and Confluence
 * evidence behind them. Superseded decisions stay visible so newcomers know they no
 * longer apply. Data comes from the ADR pages in Confluence (see resolvers/confluence.js).
 */
import React from 'react';
import { Stack, Inline, Heading, Text, Lozenge, EmptyState } from '@forge/react';
import { Card, PageHeader, IssueLink, DocRef, Field, formatDate } from '../components';

const DecisionCard = ({ decision }) => {
  const isSuperseded = decision.status === 'SUPERSEDED';
  return (
    <Card>
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance="neutral">{decision.id}</Lozenge>
        {isSuperseded ? (
          <Lozenge appearance="moved">Superseded{decision.supersededBy ? ` by ${decision.supersededBy}` : ''}</Lozenge>
        ) : (
          <Lozenge appearance="success">Active</Lozenge>
        )}
        {decision.supersedes && <Lozenge appearance="discovery">Replaces {decision.supersedes}</Lozenge>}
        {decision.decidedOn && <Text size="small" color="color.text.subtlest">Decided {formatDate(decision.decidedOn)}</Text>}
      </Inline>
      <Heading size="small">{decision.title}</Heading>
      <Field label="Decision (quoted from the record)">
        <Text>{decision.reason}</Text>
      </Field>
      {decision.context && (
        <Field label="Why (context)">
          <Text>{decision.context}</Text>
        </Field>
      )}
      <Inline space="space.400" shouldWrap>
        <Field label="Related Jira work">
          <Inline space="space.100" shouldWrap>
            {decision.relatedIssues.length === 0 && <IssueLink issueKey={null} />}
            {decision.relatedIssues.slice(0, 6).map((key) => (
              <IssueLink key={key} issueKey={key} />
            ))}
          </Inline>
        </Field>
        <Field label="Decision record">
          <DocRef title={decision.id} url={decision.url} />
        </Field>
        {decision.owner && (
          <Field label="Owner">
            <Text>{decision.owner}</Text>
          </Field>
        )}
      </Inline>
    </Card>
  );
};

const DecisionIntelligence = ({ onNavigate, data }) => {
  // Active decisions first, then superseded ones (kept for history).
  const sorted = [...data.decisions].sort((a, b) => (a.status === b.status ? 0 : a.status === 'ACTIVE' ? -1 : 1));
  return (
    <Stack space="space.300">
      <PageHeader
        crumb="Decision Intelligence"
        title="Decision Intelligence"
        description="Understand why project decisions were made, with the reasons and the Jira work and Confluence records behind them."
        onNavigate={onNavigate}
      />
      {sorted.length === 0 && (
        <EmptyState
          header="No decision records found"
          description={
            data.confluence.connected
              ? 'Add Confluence pages titled like "ADR-001: …" to the space with the same key as this Jira space.'
              : 'Connect DevDNA to Confluence to read decision records.'
          }
        />
      )}
      {sorted.map((decision) => (
        <DecisionCard key={decision.id} decision={decision} />
      ))}
    </Stack>
  );
};

export default DecisionIntelligence;
