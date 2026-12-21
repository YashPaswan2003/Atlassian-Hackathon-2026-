/**
 * Small, reusable building blocks shared by every DevDNA screen.
 *
 * UI Kit rule reminder: only components exported by @forge/react can be used.
 * Plain HTML elements (<div>, <span>, …) and CSS files are NOT supported, so all
 * layout is done with Box / Stack / Inline and styling with xcss() + design tokens.
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Link, Lozenge, Button, ButtonGroup, SectionMessage, List, ListItem, User, Strong, xcss } from '@forge/react';

// Card style used throughout the screens (white raised surface with a subtle shadow).
// Design tokens (e.g. 'elevation.surface.raised') keep it correct in light and dark mode.
export const cardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.200',
});

/**
 * A titled card. `tag` shows an optional small lozenge next to the title
 * (we use it for "Sample data" until real data is connected).
 */
export const Card = ({ title, tag, children }) => (
  <Box xcss={cardStyle}>
    <Stack space="space.150">
      {title && (
        <Inline space="space.100" alignBlock="center">
          <Heading size="small">{title}</Heading>
          {tag && <Lozenge appearance="neutral">{tag}</Lozenge>}
        </Inline>
      )}
      {children}
    </Stack>
  </Box>
);

/**
 * Navigation shown at the top of every screen, so a newcomer can always get back to
 * "Start here" or jump between features without hunting for a breadcrumb.
 */
export const NAV_ITEMS = [
  { screen: 'hub', label: 'Start here' },
  { screen: 'memory', label: 'Project Memory' },
  { screen: 'decisions', label: 'Decisions' },
  { screen: 'gaps', label: 'Knowledge Gaps' },
];

export const TopNav = ({ current, onNavigate }) => (
  <ButtonGroup label="DevDNA sections">
    {NAV_ITEMS.map((item) => (
      <Button
        key={item.screen}
        spacing="compact"
        appearance={item.screen === current ? 'primary' : 'subtle'}
        onClick={() => onNavigate(item.screen)}
      >
        {item.label}
      </Button>
    ))}
  </ButtonGroup>
);

/**
 * Header shown at the top of every feature screen: breadcrumb, title, a one-line
 * "what is this page" description and a "why you should care as a new joiner" line.
 * `onNavigate('hub')` returns to the Start here overview when the breadcrumb is clicked.
 */
export const PageHeader = ({ crumb, title, description, whyItMatters, onNavigate }) => (
  <Stack space="space.100">
    <Inline space="space.050" alignBlock="center">
      {crumb ? (
        <>
          <Button appearance="subtle" spacing="compact" onClick={() => onNavigate('hub')}>
            DevDNA
          </Button>
          <Text color="color.text.subtlest">/ {crumb}</Text>
        </>
      ) : (
        <Text color="color.text.subtlest">DevDNA</Text>
      )}
    </Inline>
    <Heading size="large">{title}</Heading>
    {description && <Text color="color.text.subtle">{description}</Text>}
    {whyItMatters && (
      <Text size="small" color="color.text.subtlest">
        <Strong>Why it matters when you are new:</Strong> {whyItMatters}
      </Text>
    )}
  </Stack>
);

/**
 * "New here? How to read this page" guide shown at the top of each feature screen.
 * `steps` is a list of short sentences; `terms` (optional) explains jargon on the page.
 */
export const NewcomerGuide = ({ title = 'New here? How to read this page', steps, terms }) => (
  <SectionMessage appearance="discovery" title={title}>
    <Stack space="space.100">
      <List type="ordered">
        {steps.map((step) => (
          <ListItem key={step}>
            <Text>{step}</Text>
          </ListItem>
        ))}
      </List>
      {terms && terms.length > 0 && (
        <Inline space="space.100" shouldWrap alignBlock="center">
          <Text size="small" color="color.text.subtle">Words used here:</Text>
          {terms.map(([term, meaning]) => (
            <Text key={term} size="small">
              <Strong>{term}</Strong> = {meaning}.
            </Text>
          ))}
        </Inline>
      )}
    </Stack>
  </SectionMessage>
);

// Small metric tile ("Work done 19%") used on the overview.
const statTileStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  boxShadow: 'elevation.shadow.raised',
  borderRadius: 'radius.large',
  padding: 'space.200',
  width: '172px',
  minHeight: '128px',
});

/** A metric tile: label, big value, one-line explanation in plain words. */
export const StatTile = ({ label, value, hint, children }) => (
  <Box xcss={statTileStyle}>
    <Stack space="space.075">
      <Text size="small" weight="medium" color="color.text.subtle">{label}</Text>
      <Heading size="large">{String(value)}</Heading>
      {children}
      {hint && <Text size="small" color="color.text.subtlest">{hint}</Text>}
    </Stack>
  </Box>
);

/** A person with avatar (when we have a Jira account id) and a role line underneath. */
export const PersonLine = ({ accountId, name, role }) => (
  <Stack space="space.050">
    {accountId ? <User accountId={accountId} /> : <Text weight="medium">{name}</Text>}
    {role && <Text size="small" color="color.text.subtle">{role}</Text>}
  </Stack>
);

/** Section heading with an optional one-line explanation. */
export const SectionTitle = ({ title, subtitle }) => (
  <Stack space="space.050">
    <Heading size="medium">{title}</Heading>
    {subtitle && <Text color="color.text.subtle">{subtitle}</Text>}
  </Stack>
);

/** A Jira work item key that opens the item, e.g. "OB-57". Shows "None" when missing. */
export const IssueLink = ({ issueKey }) =>
  issueKey ? <Link href={`/browse/${issueKey}`}>{issueKey}</Link> : <Text color="color.text.subtlest">None</Text>;

/**
 * A Confluence document reference. Opens the page in a new tab when we have its URL,
 * otherwise shows the title as text, or "Nothing linked" when there is no document.
 */
export const DocRef = ({ title, url }) => {
  if (!title) return <Text color="color.text.subtlest">Nothing linked</Text>;
  return url ? (
    <Link href={url} openNewTab>
      {title}
    </Link>
  ) : (
    <Text weight="medium">{title}</Text>
  );
};

/** Formats "2026-09-22" as "22 Sep 2026". */
export const formatDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d).padStart(2, '0')} ${months[m - 1]} ${y}`;
};

/** Label + value pair used on decision and gap cards ("Related Jira issue: OB-28"). */
export const Field = ({ label, children }) => (
  <Stack space="space.050">
    <Text size="small" color="color.text.subtlest">{label}</Text>
    {children}
  </Stack>
);

/** Maps a Jira status name to a Lozenge colour. */
export const statusAppearance = (status) => {
  switch (status) {
    case 'Done':
    case 'Closed':
    case 'Resolved':
      return 'success';
    case 'In Progress':
    case 'In Review':
      return 'inprogress';
    default:
      return 'default';
  }
};

/** Maps a Jira priority name to a Lozenge colour (urgent = red). */
export const priorityAppearance = (priority) => {
  if (['Highest', 'Blocker', 'Critical'].includes(priority)) return 'removed';
  if (priority === 'High') return 'moved';
  if (['Low', 'Lowest', 'Minor', 'Trivial'].includes(priority)) return 'default';
  return 'inprogress';
};

/** Plain-language meaning of a status category, for people new to Jira. */
export const statusMeaning = (statusCategory) =>
  ({ new: 'Not started yet', indeterminate: 'Someone is working on it', done: 'Finished' })[statusCategory] || 'Unknown state';

/** Coloured tinted panel (used for watch-outs and the first-week columns). */
export const tintedPanel = (backgroundColor) =>
  xcss({ backgroundColor, borderRadius: 'radius.large', padding: 'space.250' });
