/**
 * Small, reusable building blocks shared by every DevDNA screen.
 *
 * UI Kit rule reminder: only components exported by @forge/react can be used.
 * Plain HTML elements (<div>, <span>, …) and CSS files are NOT supported, so all
 * layout is done with Box / Stack / Inline and styling with xcss() + design tokens.
 */
import React from 'react';
import { Box, Stack, Inline, Heading, Text, Link, Lozenge, Button, xcss } from '@forge/react';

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
 * Header shown at the top of every screen: breadcrumb, title and short description.
 * `onNavigate('hub')` returns to the DevDNA landing page when the breadcrumb is clicked.
 */
export const PageHeader = ({ crumb, title, description, onNavigate }) => (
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
      return 'success';
    case 'In Progress':
    case 'In Review':
      return 'inprogress';
    default:
      return 'default';
  }
};
