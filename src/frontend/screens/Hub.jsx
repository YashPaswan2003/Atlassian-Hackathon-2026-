/**
 * DevDNA "Start here": the landing page, written for someone who has just joined the
 * project and knows nothing about it yet.
 *
 * Top to bottom:
 *   1. Welcome banner: project name, what it is, who leads it.
 *   2. "At a glance" tiles: progress, active work, bugs, decisions, people, watch-outs.
 *   3. Tabs that answer a newcomer's questions in order:
 *      Start here · What we build · People · Then vs now · Bugs & changes · Ticket check · Glossary
 *   4. "Go deeper" cards that open the three detailed DevDNA features.
 *
 * All numbers come from data.onboarding (built in resolvers/onboarding.js).
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Lozenge, Pressable, ProgressBar, Tabs, TabList, Tab, TabPanel, User, Strong, xcss } from '@forge/react';
import { StatTile, SectionTitle } from '../components';
import StartHere from './overview/StartHere';
import WhatWeBuild from './overview/WhatWeBuild';
import People from './overview/People';
import ThenVsNow from './overview/ThenVsNow';
import BugsAndChanges from './overview/BugsAndChanges';
import TicketCheck from './overview/TicketCheck';
import Glossary from './overview/Glossary';
import AskBuddy from '../AskBuddy';

// Purple welcome banner (same idea as Jira's own "discovery" colour).
const heroStyle = xcss({
  backgroundColor: 'color.background.discovery',
  borderRadius: 'radius.large',
  padding: 'space.400',
});

// "Go deeper" feature cards. Pressable is UI Kit's primitive for a custom clickable area.
const featureCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.300',
  width: '320px',
  minHeight: '200px',
  textAlign: 'left',
  ':hover': { backgroundColor: 'elevation.surface.hovered' },
});

// The three detailed features, described as the newcomer question each one answers.
const FEATURES = [
  {
    screen: 'memory',
    title: 'Project Memory',
    question: '“How did this project get here?”',
    description: 'A dated story of the project: phases, key decisions, open work and every important document with its edit history.',
    useWhen: 'Use it in your first days to learn the history.',
  },
  {
    screen: 'decisions',
    title: 'Decision Intelligence',
    question: '“Why is it built this way?”',
    description: 'Every architecture decision with its reasoning, the tickets that implement it, and which ones were replaced.',
    useWhen: 'Use it before changing anything that looks odd.',
  },
  {
    screen: 'gaps',
    title: 'Knowledge Gaps',
    question: '“What is nobody telling me?”',
    description: 'Tickets built on outdated decisions, missing records and bugs that keep coming back without a documented fix.',
    useWhen: 'Use it before you pick up a ticket in a risky area.',
  },
];

const featureStat = (screen, data) => {
  switch (screen) {
    case 'memory':
      return `${data.issues.total} work items · ${data.timeline.length} timeline events`;
    case 'decisions': {
      const active = data.decisions.filter((d) => d.status === 'ACTIVE').length;
      return `${data.decisions.length} decisions · ${active} still apply`;
    }
    case 'gaps':
      return data.gaps.length ? `${data.gaps.length} gaps to be aware of` : 'No gaps found';
    default:
      return '';
  }
};

/** One sentence that summarises the whole project, built from the numbers. */
const projectInOneSentence = (name, s) => {
  const parts = [`${name} has ${s.total} tickets`];
  if (s.workstreams) parts.push(`across ${s.workstreams} workstream${s.workstreams === 1 ? '' : 's'} (${s.activeWorkstreams} in progress)`);
  let sentence = `${parts.join(' ')}. About ${s.percentDone}% of the work is finished`;
  sentence += s.inProgress ? `, ${s.inProgress} ticket${s.inProgress === 1 ? ' is' : 's are'} being worked on right now` : '';
  sentence += s.openBugs ? ` and ${s.openBugs} bug${s.openBugs === 1 ? ' is' : 's are'} still open.` : ' and there are no open bugs.';
  return sentence;
};

const Welcome = ({ onboarding, projectKey }) => {
  const { project, stats } = onboarding;
  return (
    <Box xcss={heroStyle}>
      <Stack space="space.200">
        <Inline space="space.100" alignBlock="center" shouldWrap>
          <Lozenge appearance="discovery" isBold>New joiner overview</Lozenge>
          <Text size="small" color="color.text.subtle">
            Built live from Jira space {projectKey} and its Confluence space. Nothing here is typed in by hand.
          </Text>
        </Inline>
        <Heading size="xlarge">Welcome to {project.name}</Heading>
        <Text>
          {project.about ||
            'Everything a new joiner needs in one place: what we build, who to ask, what changed and what broke.'}
        </Text>
        <Text color="color.text.subtle">
          <Strong>The project in one sentence:</Strong> {projectInOneSentence(project.name, stats)}
        </Text>
        <Inline space="space.400" alignBlock="center" shouldWrap>
          {project.lead && (
            <Inline space="space.100" alignBlock="center">
              <Text color="color.text.subtle">Project lead</Text>
              <User accountId={project.lead.accountId} />
            </Inline>
          )}
          {project.category && (
            <Inline space="space.100" alignBlock="center">
              <Text color="color.text.subtle">Category</Text>
              <Lozenge>{project.category}</Lozenge>
            </Inline>
          )}
          <Text size="small" color="color.text.subtle">
            New here? Start with the <Strong>Start here</Strong> tab below, it takes about 10 minutes.
          </Text>
        </Inline>
        <AskBuddy onboarding={onboarding} projectKey={projectKey} />
      </Stack>
    </Box>
  );
};

const AtAGlance = ({ stats }) => (
  <Stack space="space.150">
    <SectionTitle title="At a glance" subtitle="The six numbers that describe where this project is today." />
    <Inline space="space.200" shouldWrap>
      <StatTile label="Work done" value={`${stats.percentDone}%`} hint={`${stats.open} open of ${stats.total} tickets`}>
        <ProgressBar value={stats.percentDone / 100} appearance={stats.percentDone === 100 ? 'success' : 'default'} ariaLabel="Share of tickets finished" />
      </StatTile>
      <StatTile label="In progress now" value={stats.inProgress} hint={`Across ${stats.activeWorkstreams} active workstream${stats.activeWorkstreams === 1 ? '' : 's'}`} />
      <StatTile label="Open bugs" value={stats.openBugs} hint={`${stats.bugsTotal} bugs or incidents in total${stats.urgentOpen ? ` · ${stats.urgentOpen} urgent tickets` : ''}`} />
      <StatTile label="Decisions" value={stats.activeDecisions} hint={`still apply · ${stats.supersededDecisions} were replaced`} />
      <StatTile label="People" value={stats.people} hint="Active on tickets. See who to meet in the People tab" />
      <StatTile label="Watch-outs" value={stats.watchOuts} hint={stats.watchOuts ? 'Read these first' : 'Nothing urgent to flag'} />
    </Inline>
  </Stack>
);

const GoDeeper = ({ data, onNavigate }) => (
  <Stack space="space.200">
    <SectionTitle
      title="Go deeper"
      subtitle="Once you have the overview, these three tools answer the harder questions. Each finding links back to its Jira ticket or Confluence page."
    />
    <Inline space="space.200" shouldWrap>
      {FEATURES.map((feature) => (
        <Pressable key={feature.screen} xcss={featureCardStyle} onClick={() => onNavigate(feature.screen)}>
          <Stack space="space.100">
            <Heading size="small">{feature.title}</Heading>
            <Text weight="medium">{feature.question}</Text>
            <Text color="color.text.subtle">{feature.description}</Text>
            <Text size="small" color="color.text.subtlest">{feature.useWhen}</Text>
            <Inline space="space.100" alignBlock="center" spread="space-between">
              <Lozenge appearance="information">{featureStat(feature.screen, data)}</Lozenge>
              <Text color="color.link">Open →</Text>
            </Inline>
          </Stack>
        </Pressable>
      ))}
    </Inline>
  </Stack>
);

const Hub = ({ onNavigate, data }) => {
  const { onboarding } = data;
  return (
    <Stack space="space.400">
      <Welcome onboarding={onboarding} projectKey={data.projectKey} />
      <AtAGlance stats={onboarding.stats} />
      <Tabs id="devdna-onboarding-tabs">
        <TabList>
          <Tab>Start here</Tab>
          <Tab>What we build</Tab>
          <Tab>People</Tab>
          <Tab>Then vs now</Tab>
          <Tab>Bugs & changes</Tab>
          <Tab>Ticket check</Tab>
          <Tab>Glossary</Tab>
        </TabList>
        <TabPanel>
          <StartHere onboarding={onboarding} onNavigate={onNavigate} />
        </TabPanel>
        <TabPanel>
          <WhatWeBuild onboarding={onboarding} />
        </TabPanel>
        <TabPanel>
          <People onboarding={onboarding} />
        </TabPanel>
        <TabPanel>
          <ThenVsNow onboarding={onboarding} onNavigate={onNavigate} />
        </TabPanel>
        <TabPanel>
          <BugsAndChanges onboarding={onboarding} onNavigate={onNavigate} />
        </TabPanel>
        <TabPanel>
          <TicketCheck onboarding={onboarding} />
        </TabPanel>
        <TabPanel>
          <Glossary data={data} />
        </TabPanel>
      </Tabs>
      <GoDeeper data={data} onNavigate={onNavigate} />
    </Stack>
  );
};

export default Hub;
