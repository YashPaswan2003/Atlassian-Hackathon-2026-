/**
 * "Ask the Buddy" buttons shown in the welcome banner.
 *
 * Each button opens Rovo chat with the Onboarding Buddy agent (rovo:agent in
 * manifest.yml) and a ready-made prompt, so a new joiner gets an answer in one click.
 *
 * Rovo is not switched on for every site. We check with rovo.isEnabled() when the page
 * loads; if Rovo is off (or opening it fails), the same buttons open a small modal with
 * an answer built from the data already on this page, so the buttons always do something.
 */
import React, { useEffect, useState } from 'react';
import {
  Inline,
  Stack,
  Button,
  Text,
  Strong,
  Lozenge,
  Modal,
  ModalTransition,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
} from '@forge/react';
import { rovo } from '@forge/bridge';

// Must match the rovo:agent key and name in manifest.yml.
const AGENT = { type: 'forge', agentKey: 'onboarding-buddy', agentName: 'Onboarding Buddy' };

// The two questions offered as buttons. `prompt` is what we send to Rovo.
const QUESTIONS = {
  firstWeek: {
    label: 'Ask the Buddy: my first week',
    title: 'Your first week',
    prompt: (key) => `I just joined Jira space ${key}. Guide me through my first week: what to read, who to meet, what to pick up, and a day-by-day plan.`,
  },
  overview: {
    label: '60-second overview',
    title: '60-second overview',
    prompt: (key) => `Give me a 60-second overview of Jira space ${key}: what the team builds, how far along it is, who leads it and the top watch-outs.`,
  },
};

/** Offline answer for "my first week", from onboarding.firstWeek. */
const FirstWeekAnswer = ({ onboarding }) => {
  const { firstWeek } = onboarding;
  return (
    <Stack space="space.200">
      {firstWeek.dayByDay.map((d) => (
        <Stack key={d.day} space="space.050">
          <Inline space="space.100" alignBlock="center">
            <Lozenge appearance="discovery">{d.day}</Lozenge>
            <Text weight="bold">{d.focus}</Text>
          </Inline>
          {d.tasks.filter(Boolean).map((task) => (
            <Text key={task}>• {task}</Text>
          ))}
        </Stack>
      ))}
    </Stack>
  );
};

/** Offline answer for the 60-second overview, from onboarding.project / stats / watchOuts. */
const OverviewAnswer = ({ onboarding }) => {
  const { project, stats, watchOuts } = onboarding;
  const top = watchOuts.slice(0, 3);
  return (
    <Stack space="space.200">
      {project.about && <Text>{project.about}</Text>}
      <Text>
        <Strong>Where it stands:</Strong> {stats.percentDone}% of {stats.total} tickets are done, {stats.inProgress} are in progress
        and {stats.openBugs} bug{stats.openBugs === 1 ? ' is' : 's are'} open. {stats.activeDecisions} decision
        {stats.activeDecisions === 1 ? '' : 's'} still apply and {stats.supersededDecisions} were replaced.
      </Text>
      {project.lead?.displayName && (
        <Text>
          <Strong>Lead:</Strong> {project.lead.displayName}. Go to them for priorities and scope.
        </Text>
      )}
      {top.length > 0 && (
        <Stack space="space.050">
          <Text weight="bold">Read these first</Text>
          {top.map((w) => (
            <Text key={w.id}>• {w.title}</Text>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

const AskBuddy = ({ onboarding, projectKey }) => {
  // null = still checking, true/false = whether Rovo chat can be opened on this site.
  const [rovoEnabled, setRovoEnabled] = useState(null);
  // Which offline answer is open in the modal ('firstWeek' | 'overview' | null).
  const [fallback, setFallback] = useState(null);

  useEffect(() => {
    rovo
      .isEnabled()
      .then((enabled) => setRovoEnabled(!!enabled))
      .catch(() => setRovoEnabled(false));
  }, []);

  const ask = async (questionId) => {
    if (!rovoEnabled) {
      setFallback(questionId);
      return;
    }
    try {
      await rovo.open({ ...AGENT, prompt: QUESTIONS[questionId].prompt(projectKey) });
    } catch (error) {
      // Opening can fail if the agent isn't deployed yet or the user has no Rovo licence.
      console.error('Could not open Rovo chat', error);
      setFallback(questionId);
    }
  };

  return (
    <Stack space="space.100">
      <Inline space="space.100" shouldWrap alignBlock="center">
        <Button appearance="primary" onClick={() => ask('firstWeek')}>
          {QUESTIONS.firstWeek.label}
        </Button>
        <Button onClick={() => ask('overview')}>
          {QUESTIONS.overview.label}
        </Button>
      </Inline>
      <Text size="small" color="color.text.subtlest">
        {rovoEnabled === false
          ? 'Rovo is not available on this site, so answers come straight from this page.'
          : 'Opens the Onboarding Buddy in Rovo chat. You can keep asking follow-up questions there.'}
      </Text>

      <ModalTransition>
        {fallback && (
          <Modal onClose={() => setFallback(null)}>
            <ModalHeader>
              <ModalTitle>{QUESTIONS[fallback].title}</ModalTitle>
            </ModalHeader>
            <ModalBody>
              {fallback === 'firstWeek' ? <FirstWeekAnswer onboarding={onboarding} /> : <OverviewAnswer onboarding={onboarding} />}
            </ModalBody>
            <ModalFooter>
              <Button appearance="primary" onClick={() => setFallback(null)}>
                Close
              </Button>
            </ModalFooter>
          </Modal>
        )}
      </ModalTransition>
    </Stack>
  );
};

export default AskBuddy;
