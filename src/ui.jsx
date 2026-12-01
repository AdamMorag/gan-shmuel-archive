import { useMemo } from 'react';
import { Badge, Box, Paper, Text, UnstyledButton } from '@mantine/core';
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
    <Paper component="article" withBorder radius="lg" className="hoverlift" tabIndex={0} bg="#fbf6e8" style={{ overflow: 'hidden' }}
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
