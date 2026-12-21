/**
 * DevDNA entry point (Jira project page, see manifest.yml → jira:projectPage).
 *
 * Loads all data once from the backend (resolver "getDevDnaData"): Jira work items for
 * this space plus decision records from the Confluence space with the same key.
 * The page has four screens ("Start here" overview + three features); `screen` state picks which one is shown and every screen
 * receives `onNavigate(name)` to switch, plus the loaded `data`.
 */
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Box, Stack, SectionMessage, Text, Spinner, Inline } from '@forge/react';
import { invoke } from '@forge/bridge';
import Hub from './screens/Hub';
import { TopNav } from './components';
import ProjectMemory from './screens/ProjectMemory';
import DecisionIntelligence from './screens/DecisionIntelligence';
import KnowledgeGaps from './screens/KnowledgeGaps';

// Screen name → component. Add new feature screens here.
const SCREENS = {
  hub: Hub,
  memory: ProjectMemory,
  decisions: DecisionIntelligence,
  gaps: KnowledgeGaps,
};

/** Tells the user where the data comes from, or what is missing. */
// A missing Confluence connection is shown prominently (decisions and docs will be empty);
// when everything is connected a small "where this comes from" note sits under the nav.
const SourceBanner = ({ data }) => {
  const { projectKey, confluence } = data;
  if (!confluence.connected) {
    return (
      <SectionMessage appearance="warning" title="Confluence not connected">
        <Text>
          Showing Jira data for space {projectKey} only. {confluence.message}
        </Text>
      </SectionMessage>
    );
  }
  return (
    <Text size="small" color="color.text.subtlest">
      Live data from Jira space {projectKey} and Confluence space {confluence.space?.name} ({confluence.space?.key}). Refresh the page to update.
    </Text>
  );
};

const App = () => {
  const [screen, setScreen] = useState('hub');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getDevDnaData')
      .then((result) => (result?.error ? setError(result.error) : setData(result)))
      .catch((e) => setError(e?.message || 'Could not load DevDNA data.'));
  }, []);

  if (error) {
    return (
      <Box padding="space.200">
        <SectionMessage appearance="error" title="DevDNA could not load">
          <Text>{error}</Text>
        </SectionMessage>
      </Box>
    );
  }

  if (!data) {
    return (
      <Box padding="space.400">
        <Inline space="space.100" alignBlock="center">
          <Spinner size="medium" />
          <Text>Building your project overview from Jira and Confluence…</Text>
        </Inline>
      </Box>
    );
  }

  const Screen = SCREENS[screen] || Hub;
  return (
    <Box padding="space.200">
      <Stack space="space.300">
        <Stack space="space.100">
          <TopNav current={screen} onNavigate={setScreen} />
          <SourceBanner data={data} />
        </Stack>
        <Screen onNavigate={setScreen} data={data} />
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
