/**
 * Project Memory: what happened, how the project evolved, and where its knowledge lives.
 * Four cards: timeline, open Jira work, Confluence documents (with version history),
 * and knowledge connections. All data comes from getDevDnaData (see index.jsx).
 */
import React, { useState } from 'react';
import {
  Box,
  Stack,
  Inline,
  Heading,
  Text,
  Lozenge,
  Button,
  Modal,
  ModalTransition,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
  Spinner,
  EmptyState,
  Tooltip,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Card, PageHeader, NewcomerGuide, IssueLink, DocRef, statusAppearance, statusMeaning, formatDate } from '../components';

// A thin left border makes the list of events read like a vertical timeline.
const timelineItemStyle = xcss({
  borderLeftWidth: 'border.width.selected',
  borderLeftStyle: 'solid',
  borderLeftColor: 'color.border.brand',
  paddingInlineStart: 'space.200',
});

// Divider between rows in the issue and document lists.
const rowStyle = xcss({
  borderBottomWidth: 'border.width',
  borderBottomStyle: 'solid',
  borderBottomColor: 'color.border',
  paddingBlock: 'space.100',
});

const Timeline = ({ events }) => (
  <Card title="Project timeline" tag={`${events.length} events`}>
    <Text color="color.text.subtle">
      The project's story, oldest first. "Phase" = a workstream started or finished. "Decision" = an important technical choice was made or replaced.
    </Text>
    {events.length === 0 && <Text color="color.text.subtle">No dated phases or decisions found yet.</Text>}
    <Stack space="space.200">
      {events.map((event) => (
        <Box key={event.id} xcss={timelineItemStyle}>
          <Stack space="space.050">
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Lozenge appearance={event.kind === 'Decision' ? 'discovery' : 'neutral'}>{event.kind}</Lozenge>
              <Heading size="xsmall">{event.title}</Heading>
              <Text size="small" color="color.text.subtlest">{formatDate(event.date)}</Text>
            </Inline>
            {event.summary && <Text>{event.summary}</Text>}
            <Inline space="space.150" alignBlock="center" shouldWrap>
              {event.issueKey && <IssueLink issueKey={event.issueKey} />}
              {event.docTitle && <DocRef title={event.docTitle} url={event.docUrl} />}
            </Inline>
          </Stack>
        </Box>
      ))}
    </Stack>
  </Card>
);

const Issues = ({ issues }) => (
  <Card title="Open Jira work" tag={`${issues.open.length} most recent`}>
    <Text color="color.text.subtle">
      What the team still has to do, newest first. The coloured counts show how many tickets are at each step.
    </Text>
    <Inline space="space.100" shouldWrap>
      {Object.entries(issues.counts).map(([status, count]) => (
        <Lozenge key={status} appearance={statusAppearance(status)}>
          {status}: {count}
        </Lozenge>
      ))}
    </Inline>
    <Stack>
      {issues.open.map((issue) => (
        <Box key={issue.key} xcss={rowStyle}>
          <Inline space="space.150" alignBlock="center" shouldWrap>
            <IssueLink issueKey={issue.key} />
            <Tooltip content={statusMeaning(issue.statusCategory)}>
              <Lozenge appearance={statusAppearance(issue.status)}>{issue.status}</Lozenge>
            </Tooltip>
            <Text>{issue.summary}</Text>
            <Text size="small" color="color.text.subtlest">{issue.type}</Text>
          </Inline>
        </Box>
      ))}
    </Stack>
  </Card>
);

/** Modal listing a Confluence page's versions, loaded when opened. */
const VersionHistory = ({ doc, onClose }) => {
  const [versions, setVersions] = useState(null);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    invoke('getPageVersions', { pageId: doc.pageId })
      .then(setVersions)
      .catch(() => setError('Could not load the version history.'));
  }, [doc.pageId]);

  return (
    <Modal onClose={onClose}>
      <ModalHeader>
        <ModalTitle>Version history: {doc.title}</ModalTitle>
      </ModalHeader>
      <ModalBody>
        {error && <Text>{error}</Text>}
        {!error && !versions && <Spinner />}
        {versions && (
          <Stack space="space.100">
            {versions.map((v) => (
              <Inline key={v.number} space="space.150" alignBlock="center" shouldWrap>
                <Lozenge appearance="neutral">v{v.number}</Lozenge>
                <Text size="small" color="color.text.subtle">{formatDate(v.date)}</Text>
                <Text>{v.message || (v.minorEdit ? 'Minor edit' : 'No change note')}</Text>
              </Inline>
            ))}
          </Stack>
        )}
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose}>Close</Button>
      </ModalFooter>
    </Modal>
  );
};

const Docs = ({ documents, confluenceConnected }) => {
  const [openDoc, setOpenDoc] = useState(null);
  return (
    <Card title="Confluence documents" tag={`${documents.length} documents`}>
      <Text color="color.text.subtle">
        Where the project's knowledge is written down. A high version number means a page changed a lot. Open "Version history" to see what changed and when.
      </Text>
      {!confluenceConnected && <Text color="color.text.subtle">Connect Confluence to see decision records and documents.</Text>}
      <Stack>
        {documents.map((doc) => (
          <Box key={doc.pageId} xcss={rowStyle}>
            <Inline spread="space-between" alignBlock="center" shouldWrap>
              <Stack space="space.050">
                <DocRef title={doc.title} url={doc.url} />
                <Text size="small" color="color.text.subtlest">
                  {doc.description} · updated {formatDate(doc.updated)} · v{doc.version}
                </Text>
              </Stack>
              <Button appearance="subtle" onClick={() => setOpenDoc(doc)}>
                Version history
              </Button>
            </Inline>
          </Box>
        ))}
      </Stack>
      <ModalTransition>{openDoc && <VersionHistory doc={openDoc} onClose={() => setOpenDoc(null)} />}</ModalTransition>
    </Card>
  );
};

// Plain-language wording for each link type, so "OB-12 implements ADR-003" reads as a sentence.
const RELATION_TEXT = {
  implements: 'puts into practice',
  supersedes: 'replaced',
  cites: 'refers to',
};

// UI Kit has no graph component, so connections are shown as readable sentences.
const Connections = ({ connections }) => (
  <Card title="Knowledge connections" tag={`${connections.length} links`}>
    <Text color="color.text.subtle">
      How tickets and decisions depend on each other. Follow these links to understand why a ticket exists or what a decision affects.
    </Text>
    {connections.length === 0 && <Text color="color.text.subtlest">No links found yet.</Text>}
    <Stack space="space.100">
      {connections.map((link, index) => (
        <Inline key={index} space="space.100" alignBlock="center" shouldWrap>
          <Text weight="medium">{link.from}</Text>
          <Lozenge appearance="discovery">{RELATION_TEXT[link.relation] || link.relation}</Lozenge>
          <Text weight="medium">{link.to}</Text>
        </Inline>
      ))}
    </Stack>
  </Card>
);

const ProjectMemory = ({ onNavigate, data }) => (
  <Stack space="space.300">
    <PageHeader
      crumb="Project Memory"
      title="Project Memory"
      description="The project's history in one place: what happened, in what order, what is still open, and where its knowledge is written down."
      whyItMatters="knowing how the project got here explains most of what looks odd in the code and the backlog today."
      onNavigate={onNavigate}
    />
    <NewcomerGuide
      steps={[
        'Read the timeline top to bottom. It is the project story in about two minutes.',
        'Look at "Open Jira work" to see what the team is busy with now. Hover a status to see what it means.',
        'Bookmark the Confluence documents. Decision records (ADR) explain the "why"; other pages explain the "how".',
        'Use "Knowledge connections" to see which tickets carry out which decisions.',
      ]}
      terms={[
        ['Phase', 'a workstream (epic) starting or finishing'],
        ['ADR', 'a decision record page in Confluence'],
      ]}
    />
    {data.issues.total === 0 && <EmptyState header="No work items in this space yet" />}
    <Timeline events={data.timeline} />
    <Issues issues={data.issues} />
    <Docs documents={data.documents} confluenceConnected={data.confluence.connected} />
    <Connections connections={data.connections} />
  </Stack>
);

export default ProjectMemory;
