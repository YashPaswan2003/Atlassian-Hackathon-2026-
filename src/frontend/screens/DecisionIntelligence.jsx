/**
 * Decision Intelligence: why decisions were made, with the Jira and Confluence
 * evidence behind them. Written for a newcomer: decisions are split into "still applies"
 * and "replaced", and each card says in plain words what it means for your work.
 * Data comes from the ADR pages in Confluence (see resolvers/confluence.js).
 */
import React from 'react';
import { Stack, Inline, Heading, Text, Lozenge, EmptyState, Strong } from '@forge/react';
import { Card, PageHeader, NewcomerGuide, SectionTitle, IssueLink, DocRef, Field, formatDate } from '../components';

/** One plain-language sentence: what does this decision mean for someone starting today? */
const meaningForYou = (decision) => {
  if (decision.status === 'SUPERSEDED') {
    return `Do not follow this any more. It was replaced${decision.supersededBy ? ` by ${decision.supersededBy}` : ''}. You may still see it in older tickets, docs or code. Treat those as history.`;
  }
  const tickets = decision.relatedIssues.length;
  return tickets
    ? `This still applies. ${tickets} ticket${tickets === 1 ? '' : 's'} put it into practice. If you work on any of them, your change has to fit this decision.`
    : 'This still applies. Any new work in this area has to fit this decision.';
};

const DecisionCard = ({ decision }) => {
  const isSuperseded = decision.status === 'SUPERSEDED';
  return (
    <Card>
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance="neutral">{decision.id}</Lozenge>
        {isSuperseded ? (
          <Lozenge appearance="moved">Replaced{decision.supersededBy ? ` by ${decision.supersededBy}` : ''}</Lozenge>
        ) : (
          <Lozenge appearance="success">Still applies</Lozenge>
        )}
        {decision.supersedes && <Lozenge appearance="discovery">Replaces {decision.supersedes}</Lozenge>}
        {decision.decidedOn && <Text size="small" color="color.text.subtlest">Decided {formatDate(decision.decidedOn)}</Text>}
      </Inline>
      <Heading size="small">{decision.title}</Heading>
      <Field label="What was decided (quoted from the record)">
        <Text>{decision.reason}</Text>
      </Field>
      {decision.context && (
        <Field label="Why: the problem it solved">
          <Text>{decision.context}</Text>
        </Field>
      )}
      <Field label="What this means for you">
        <Text>
          <Strong>{meaningForYou(decision)}</Strong>
        </Text>
      </Field>
      <Inline space="space.400" shouldWrap>
        <Field label="Tickets that implement it">
          <Inline space="space.100" shouldWrap>
            {decision.relatedIssues.length === 0 && <IssueLink issueKey={null} />}
            {decision.relatedIssues.slice(0, 6).map((key) => (
              <IssueLink key={key} issueKey={key} />
            ))}
          </Inline>
        </Field>
        <Field label="Full decision record">
          <DocRef title={decision.id} url={decision.url} />
        </Field>
        {decision.owner && (
          <Field label="Who to ask (owner)">
            <Text>{decision.owner}</Text>
          </Field>
        )}
      </Inline>
    </Card>
  );
};

const DecisionIntelligence = ({ onNavigate, data }) => {
  const active = data.decisions.filter((d) => d.status === 'ACTIVE');
  const replaced = data.decisions.filter((d) => d.status !== 'ACTIVE');
  return (
    <Stack space="space.300">
      <PageHeader
        crumb="Decision Intelligence"
        title="Decision Intelligence"
        description="Every important technical decision on this project: what was chosen, why, and which tickets depend on it."
        whyItMatters="most “why is it built like this?” questions are answered here. Read the active decisions before you change anything that looks strange."
        onNavigate={onNavigate}
      />
      <NewcomerGuide
        steps={[
          'Start with "Still applies". These are the rules the current code follows.',
          'For each one, read "What this means for you". That is the one-line summary.',
          'Skim "Replaced decisions" so you recognise outdated ideas when old tickets mention them.',
          'Open the full decision record in Confluence when you need the details, and ask the owner if something is unclear.',
        ]}
        terms={[
          ['ADR', 'architecture decision record, a Confluence page explaining one decision'],
          ['Replaced / superseded', 'an older decision a newer one has overridden'],
        ]}
      />
      {data.decisions.length === 0 && (
        <EmptyState
          header="No decision records found"
          description={
            data.confluence.connected
              ? 'Add Confluence pages titled like "ADR-001: …" to the space with the same key as this Jira space.'
              : 'Connect DevDNA to Confluence to read decision records.'
          }
        />
      )}
      {active.length > 0 && (
        <Stack space="space.200">
          <SectionTitle title={`Still applies (${active.length})`} subtitle="Follow these. New work is expected to respect them." />
          {active.map((decision) => (
            <DecisionCard key={decision.id} decision={decision} />
          ))}
        </Stack>
      )}
      {replaced.length > 0 && (
        <Stack space="space.200">
          <SectionTitle
            title={`Replaced decisions (${replaced.length})`}
            subtitle="Kept for history. If a ticket or document still refers to one of these, follow the decision that replaced it."
          />
          {replaced.map((decision) => (
            <DecisionCard key={decision.id} decision={decision} />
          ))}
        </Stack>
      )}
    </Stack>
  );
};

export default DecisionIntelligence;
