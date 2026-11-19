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
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Card, PageHeader, IssueLink, DocRef, statusAppearance, formatDate } from '../components';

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
            <Lozenge appearance={statusAppearance(issue.status)}>{issue.status}</Lozenge>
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

// UI Kit has no graph component, so connections are shown as a readable list.
const Connections = ({ connections }) => (
  <Card title="Knowledge connections" tag={`${connections.length} links`}>
    <Text color="color.text.subtle">How decisions, Jira work items and other decisions link together.</Text>
    {connections.length === 0 && <Text color="color.text.subtlest">No links found yet.</Text>}
    <Stack space="space.100">
      {connections.map((link, index) => (
        <Inline key={index} space="space.100" alignBlock="center" shouldWrap>
          <Text weight="medium">{link.from}</Text>
          <Lozenge appearance="discovery">{link.relation}</Lozenge>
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
      description="Understand what happened, how your project evolved, and where its knowledge lives."
      onNavigate={onNavigate}
    />
    {data.issues.total === 0 && <EmptyState header="No work items in this space yet" />}
    <Timeline events={data.timeline} />
    <Issues issues={data.issues} />
    <Docs documents={data.documents} confluenceConnected={data.confluence.connected} />
    <Connections connections={data.connections} />
  </Stack>
);

export default ProjectMemory;
