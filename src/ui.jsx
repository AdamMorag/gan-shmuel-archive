import { useMemo } from 'react';
import { Badge, Box, Button, Container, Group, Paper, Text, Title, UnstyledButton } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { sceneSvg } from './scene';
import { filesOf } from './data';

export function Scene({ item, ...props }) {
  const svg = useMemo(() => sceneSvg(item), [item.id, item.type, item.cat]);
  return <Box className="scene" {...props} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function Hl({ text, q }) {
  const ws = (q || '').split(/\s+/).filter(Boolean);
  if (!ws.length) return text;
  const re = new RegExp('(' + ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return text.split(re).map((p, i) => (ws.some((w) => w.toLowerCase() === p.toLowerCase()) ? <mark key={i}>{p}</mark> : p));
}

export function ItemCard({ item, colName, q, admin, onClick }) {
  const n = filesOf(item).length;
  return (
    <Paper component="article" withBorder radius="lg" className="hoverlift" tabIndex={0} bg="#fffdf8" style={{ overflow: 'hidden' }}
      onClick={onClick} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <Box pos="relative">
        <Scene item={item} style={{ aspectRatio: '4/3' }} />
        {admin && item.st !== 'pub' && <Badge color="sun" variant="filled" pos="absolute" top={10} left={10}>טיוטה</Badge>}
      </Box>
      <Box p="md">
        <Text fw={700} lineClamp={2}><Hl text={item.t} q={q} /></Text>
        <Text size="sm" c="dimmed">{colName} · {item.y}{n > 1 ? ` · ${n} קבצים` : ''}</Text>
      </Box>
    </Paper>
  );
}

export function CollTile({ col, cover, count, onClick }) {
  return (
    <UnstyledButton onClick={onClick} className="hoverlift" style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', aspectRatio: '3/2', display: 'block', width: '100%' }}>
      {cover && <Scene item={cover} style={{ position: 'absolute', inset: 0 }} />}
      <Box pos="absolute" bottom={0} left={0} right={0} p="md" pt={40} c="white" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.8))' }}>
        <Text fw={700} size="xl" lh={1.2}>{col.name}</Text>
        <Text size="sm" opacity={0.9}>{count} פריטים</Text>
      </Box>
    </UnstyledButton>
  );
}

// ---- Page structure shared by every screen, so the app reads as one system ----
// Page: the same width and vertical rhythm everywhere.
export const Page = ({ children, size = 'lg' }) => <Container size={size} py={{ base: 24, sm: 36 }}>{children}</Container>;

// PageHeader: title, one line of description, and the page's actions (on phones the actions stretch full width).
export function PageHeader({ title, description, actions }) {
  const mobile = useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false });
  return (
    <Group justify="space-between" align="flex-start" gap="md" mb="xl">
      <Box maw={700} style={{ flex: '1 1 320px' }}>
        <Title order={1} fz={{ base: 28, sm: 34 }}>{title}</Title>
        {description && <Text size="lg" c="dimmed" mt={4}>{description}</Text>}
      </Box>
      {actions && <Group gap="sm" grow={mobile} w={mobile ? '100%' : undefined}>{actions}</Group>}
    </Group>
  );
}

// BackLink: used only on focused flows (item page, add item, create collection). Top-level sections are reached from the header.
export const BackLink = ({ label, onClick }) => <Button variant="subtle" size="md" mb="sm" ms={-12} onClick={onClick}>‹ {label}</Button>;

// ---- Pills: only two kinds, so a pill never has an ambiguous look ----
// ToggleChip: an on/off filter. Off = outlined; on = solid green with a check mark.
export function ToggleChip({ on, onClick, children }) {
  return (
    <UnstyledButton onClick={onClick} aria-pressed={on} className="togglechip" data-on={on}>
      {on && <span aria-hidden="true">✓</span>}{children}
    </UnstyledButton>
  );
}
// TagLink: a label that navigates somewhere. Never "selected"; hover underlines it.
export function TagLink({ onClick, dark, children }) {
  return <UnstyledButton onClick={onClick} className={'taglink' + (dark ? ' dark' : '')}>{children}</UnstyledButton>;
}
