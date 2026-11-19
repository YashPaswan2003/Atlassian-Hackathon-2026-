/**
 * DevDNA landing page: opens when the user clicks the DevDNA entry in the space.
 * Shows one card per feature; clicking a card opens that feature's screen.
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Pressable, Lozenge, xcss } from '@forge/react';
import { PageHeader } from '../components';

// The feature cards. `screen` is the name passed to onNavigate (see index.jsx).
const FEATURES = [
  {
    screen: 'memory',
    title: 'Project Memory',
    description: 'See how your project evolved and where its knowledge lives.',
  },
  {
    screen: 'decisions',
    title: 'Decision Intelligence',
    description: 'Understand why project decisions were made, and which ones still apply.',
  },
  {
    screen: 'gaps',
    title: 'Knowledge Gaps',
    description: 'Find missing, outdated and conflicting project knowledge.',
  },
];

// Clickable card style. Pressable is UI Kit's primitive for a custom clickable area.
const featureCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.300',
  width: '300px',
  minHeight: '140px',
  textAlign: 'left',
  ':hover': { backgroundColor: 'elevation.surface.hovered' },
});

/** One-line live summary shown on each feature card. */
const featureStat = (screen, data) => {
  switch (screen) {
    case 'memory':
      return `${data.issues.total} work items · ${data.timeline.length} timeline events`;
    case 'decisions': {
      const active = data.decisions.filter((d) => d.status === 'ACTIVE').length;
      return `${data.decisions.length} decisions · ${active} active`;
    }
    case 'gaps':
      return `${data.gaps.length} gaps found`;
    default:
      return '';
  }
};

const Hub = ({ onNavigate, data }) => (
  <Stack space="space.400">
    <PageHeader
      title="DevDNA"
      description="Project knowledge and intelligence inside Jira. Choose a feature to explore."
      onNavigate={onNavigate}
    />
    <Stack space="space.200">
      <Heading size="medium">Features</Heading>
      <Inline space="space.200" shouldWrap>
        {FEATURES.map((feature) => (
          <Pressable key={feature.screen} xcss={featureCardStyle} onClick={() => onNavigate(feature.screen)}>
            <Stack space="space.100">
              <Heading size="small">{feature.title}</Heading>
              <Text color="color.text.subtle">{feature.description}</Text>
              <Lozenge appearance="information">{featureStat(feature.screen, data)}</Lozenge>
              <Box paddingBlockStart="space.100">
                <Text color="color.link">Open →</Text>
              </Box>
            </Stack>
          </Pressable>
        ))}
      </Inline>
    </Stack>
  </Stack>
);

export default Hub;
