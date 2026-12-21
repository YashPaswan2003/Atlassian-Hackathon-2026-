/**
 * "Start here" tab: the first thing a new joiner reads.
 *   - Watch-outs: things a newcomer would otherwise miss (yellow panel)
 *   - Your first week: Read / Meet / Pick up, generated from Jira + Confluence
 *   - Decisions you must know before touching the code
 *   - Optional day-by-day plan (toggle)
 */
import React, { useState } from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Button, Strong, xcss } from '@forge/react';
import { IssueLink, DocRef, PersonLine, SectionTitle, priorityAppearance, tintedPanel } from '../../components';

const watchOutPanel = tintedPanel('color.background.warning');
const readPanel = tintedPanel('color.background.accent.blue.subtlest');
const meetPanel = tintedPanel('color.background.accent.lime.subtlest');
const pickPanel = tintedPanel('color.background.neutral');
const dontCitePanel = tintedPanel('color.background.accent.orange.subtlest');

// Fixed-width columns so Read / Meet / Pick up sit side by side and wrap on narrow screens.
const columnStyle = xcss({ width: '320px' });

const dayRowStyle = xcss({
  borderLeftWidth: 'border.width.selected',
  borderLeftStyle: 'solid',
  borderLeftColor: 'color.border.discovery',
  paddingInlineStart: 'space.200',
});

const SEVERITY = {
  high: { label: 'Act on this', appearance: 'removed' },
  medium: { label: 'Be aware', appearance: 'moved' },
  low: { label: 'Good to know', appearance: 'default' },
};

/** Shows up to `max` issue links, then "+N more". */
const KeyList = ({ keys, max = 8 }) => (
  <Inline space="space.100" shouldWrap alignBlock="center">
    {keys.slice(0, max).map((key) => (
      <IssueLink key={key} issueKey={key} />
    ))}
    {keys.length > max && <Text size="small" color="color.text.subtlest">+{keys.length - max} more</Text>}
  </Inline>
);

const WatchOuts = ({ watchOuts }) => (
  <Box xcss={watchOutPanel}>
    <Stack space="space.200">
      <Heading size="small">
        {watchOuts.length
          ? `Watch out: ${watchOuts.length} thing${watchOuts.length === 1 ? '' : 's'} a new joiner would miss`
          : 'No watch-outs right now'}
      </Heading>
      {watchOuts.length === 0 && (
        <Text>Nothing is flagged as risky or outdated. You can go straight to your first-week plan below.</Text>
      )}
      {watchOuts.map((w) => (
        <Stack key={w.id} space="space.075">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <Lozenge appearance={SEVERITY[w.severity].appearance}>{SEVERITY[w.severity].label}</Lozenge>
            <Text weight="medium">{w.title}</Text>
          </Inline>
          <Text color="color.text.subtle">{w.detail}</Text>
          {w.keys.length > 0 && <KeyList keys={w.keys} />}
          {w.docs && (
            <Inline space="space.100" shouldWrap>
              {w.docs.map((d) => (
                <DocRef key={d.title} title={d.title} url={d.url} />
              ))}
            </Inline>
          )}
        </Stack>
      ))}
    </Stack>
  </Box>
);

const ReadColumn = ({ toRead }) => (
  <Box xcss={columnStyle}>
    <Box xcss={readPanel}>
      <Stack space="space.200">
        <Heading size="small">1 · Read</Heading>
        <Text size="small" color="color.text.subtle">In this order. Start at the top.</Text>
        {toRead.length === 0 && (
          <Text color="color.text.subtle">No overview documents found in Confluence yet. Ask the project lead where the docs live.</Text>
        )}
        {toRead.map((doc) => (
          <Stack key={doc.pageId} space="space.050">
            <DocRef title={doc.title} url={doc.url} />
            <Text size="small" color="color.text.subtle">{doc.why}</Text>
          </Stack>
        ))}
      </Stack>
    </Box>
  </Box>
);

const MeetColumn = ({ toMeet }) => (
  <Box xcss={columnStyle}>
    <Box xcss={meetPanel}>
      <Stack space="space.200">
        <Heading size="small">2 · Meet</Heading>
        <Text size="small" color="color.text.subtle">The people who carry the most context.</Text>
        {toMeet.length === 0 && <Text color="color.text.subtle">No one is assigned to tickets yet. Ask your manager who to meet.</Text>}
        {toMeet.map((p) => (
          <PersonLine key={p.accountId} accountId={p.accountId} name={p.name} role={p.role} />
        ))}
      </Stack>
    </Box>
  </Box>
);

const PickUpColumn = ({ pickUp }) => (
  <Box xcss={columnStyle}>
    <Box xcss={pickPanel}>
      <Stack space="space.200">
        <Heading size="small">3 · Pick up</Heading>
        <Text size="small" color="color.text.subtle">Safe first tickets: not started, not urgent, not tied to an outdated decision.</Text>
        {pickUp.length === 0 && <Text color="color.text.subtle">No unstarted tickets right now. Ask the lead for a first task.</Text>}
        {pickUp.map((t) => (
          <Stack key={t.key} space="space.050">
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <IssueLink issueKey={t.key} />
              <Lozenge>{t.type}</Lozenge>
              {t.priority && <Lozenge appearance={priorityAppearance(t.priority)}>{t.priority}</Lozenge>}
            </Inline>
            <Text>{t.summary}</Text>
            <Text size="small" color="color.text.subtlest">Why: {t.reason}.</Text>
          </Stack>
        ))}
      </Stack>
    </Box>
  </Box>
);

// "Don't cite": decisions that were replaced. Newcomers often find these first in
// Confluence search, so we list them next to the first-week plan as a warning.
const DontCiteColumn = ({ changes }) => (
  <Box xcss={columnStyle}>
    <Box xcss={dontCitePanel}>
      <Stack space="space.200">
        <Heading size="small">4 · Don&apos;t cite</Heading>
        <Text size="small" color="color.text.subtle">Replaced decisions. Don&apos;t quote them or build on them.</Text>
        {changes.length === 0 && <Text color="color.text.subtle">No decisions have been replaced. Everything in Confluence still applies.</Text>}
        {changes.map((c) => (
          <Stack key={c.oldId} space="space.050">
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Lozenge appearance="removed">Replaced</Lozenge>
              <DocRef title={c.oldId} url={c.oldUrl} />
            </Inline>
            <Text>{c.oldTitle}</Text>
            {c.newId && (
              <Inline space="space.100" alignBlock="center" shouldWrap>
                <Text size="small" color="color.text.subtlest">Use instead:</Text>
                <DocRef title={c.newId} url={c.newUrl} />
                {c.changedOn && <Text size="small" color="color.text.subtlest">since {c.changedOn}</Text>}
              </Inline>
            )}
          </Stack>
        ))}
      </Stack>
    </Box>
  </Box>
);

const MustKnowDecisions =({ decisions, onNavigate }) => (
  <Stack space="space.150">
    <Inline spread="space-between" alignBlock="center" shouldWrap>
      <SectionTitle
        title="Decisions you must know"
        subtitle="The most recent decisions that still apply. Code and tickets assume you know these."
      />
      <Button appearance="subtle" onClick={() => onNavigate('decisions')}>See all decisions →</Button>
    </Inline>
    {decisions.length === 0 && <Text color="color.text.subtle">No decision records found in Confluence.</Text>}
    {decisions.map((d) => (
      <Stack key={d.id} space="space.050">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Lozenge appearance="success">Applies</Lozenge>
          <DocRef title={d.id} url={d.url} />
          <Text weight="medium">{d.title}</Text>
        </Inline>
        {d.reason && <Text color="color.text.subtle">{d.reason}</Text>}
      </Stack>
    ))}
  </Stack>
);

const DayByDay = ({ days }) => (
  <Stack space="space.200">
    {days.map((d) => (
      <Box key={d.day} xcss={dayRowStyle}>
        <Stack space="space.050">
          <Inline space="space.100" alignBlock="center">
            <Lozenge appearance="discovery">{d.day}</Lozenge>
            <Text weight="bold">{d.focus}</Text>
          </Inline>
          {d.tasks.filter(Boolean).map((task) => (
            <Text key={task}>• {task}</Text>
          ))}
        </Stack>
      </Box>
    ))}
  </Stack>
);

const StartHere = ({ onboarding, onNavigate }) => {
  const [showDays, setShowDays] = useState(false);
  const { watchOuts, firstWeek } = onboarding;
  return (
    <Box paddingBlockStart="space.300">
      <Stack space="space.400">
        <WatchOuts watchOuts={watchOuts} />

        <Stack space="space.200">
          <Inline spread="space-between" alignBlock="center" shouldWrap>
            <SectionTitle
              title="Your first week"
              subtitle="Generated from this project's Jira tickets and Confluence pages."
            />
            <Button appearance={showDays ? 'default' : 'primary'} onClick={() => setShowDays(!showDays)}>
              {showDays ? 'Hide day-by-day plan' : 'Make it day-by-day'}
            </Button>
          </Inline>
          {showDays && <DayByDay days={firstWeek.dayByDay} />}
          <Inline space="space.200" shouldWrap alignBlock="start">
            <ReadColumn toRead={firstWeek.toRead} />
            <MeetColumn toMeet={firstWeek.toMeet} />
            <PickUpColumn pickUp={firstWeek.pickUp} />
            <DontCiteColumn changes={onboarding.thenVsNow.decisionChanges} />
          </Inline>
          <Text size="small" color="color.text.subtlest">
            <Strong>Tip:</Strong> before you start a ticket, open the <Strong>Ticket check</Strong> tab. It shows the decisions,
            risks and the best person to ask for that ticket.
          </Text>
        </Stack>

        <MustKnowDecisions decisions={firstWeek.mustKnowDecisions} onNavigate={onNavigate} />
      </Stack>
    </Box>
  );
};

export default StartHere;
