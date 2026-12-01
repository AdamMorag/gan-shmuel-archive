import { useEffect, useState } from 'react';
import { Badge, Box, Button, Chip, Container, Group, Paper, ScrollArea, Select, SimpleGrid, Stack, Text, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMediaQuery } from '@mantine/hooks';
import { go, goBack, useRoute } from './router';
import { cv, useStore } from './store';
import { code, filesOf } from './data';
import { CollTile, Hl, ItemCard, Scene } from './ui';
import { decadeOf, hay, parseQuery, words } from './search';

const DECADES = [1920, 1930, 1940, 1950, 1960, 1970, 1980];

export function Home() {
  const { items, collections, admin } = useStore();
  const { q: params } = useRoute();
  const mobile = useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false });
  const q = params.get('q') || '', col = +params.get('col') || 0, dec = +params.get('dec') || 0, topic = params.get('topic') || '', status = params.get('status') || 'all';
  const [text, setText] = useState(q);
  useEffect(() => { setText(q); }, [q]);
  const set = (patch) => {
    const n = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'all' ? n.set(k, v) : n.delete(k)));
    const s = n.toString();
    go('/' + (s ? '?' + s : ''));
  };
  const submit = (e) => { e.preventDefault(); const p = parseQuery(text); set({ q: p.text, dec: p.dec || dec }); };
  const name = (c) => collections.find((x) => x.id === c)?.name || '';
  const visible = items.filter((i) => (admin ? i.st !== 'trash' : i.st === 'pub'));
  const active = !!(q || col || dec || topic || status !== 'all');
  const results = visible.filter((i) =>
    (!col || i.col === col) && (!dec || decadeOf(i.y) === dec) && (!topic || i.labs.includes(topic)) &&
    (status === 'all' || i.st === status) && words(q).every((w) => hay(i, name(i.col)).includes(w)));
  const topics = [...new Set(visible.flatMap((i) => i.labs))];

  return (
    <>
      <Box bg="brand.8" c="white" py={{ base: 32, sm: 56 }}>
        <Container size="lg">
          <Title order={1} fz={{ base: 30, sm: 42 }} c="white">ארכיון גן שמואל</Title>
          <Text size="lg" c="brand.1" mt={6} mb="lg">{visible.length} תצלומים, מסמכים והקלטות מהיסטוריית הקיבוץ</Text>
          <form onSubmit={submit}>
            <Paper p={6} radius="lg" maw={780}>
              <Group gap={6} wrap="nowrap">
                <TextInput aria-label="חיפוש" placeholder="מה תרצו למצוא? למשל: פרדס בשנות החמישים" value={text} onChange={(e) => setText(e.currentTarget.value)}
                  variant="unstyled" size="lg" style={{ flex: 1 }} styles={{ input: { paddingInline: 16, color: '#1e2b22' } }} />
                <Button type="submit" color="sun.5">חיפוש</Button>
              </Group>
            </Paper>
          </form>
          <Group gap="xs" mt="md">
            <Text size="sm" c="brand.1">נסו:</Text>
            {['חדר אוכל', 'קציר', 'ריאיון', 'חנוכה'].map((x) => (
              <Chip key={x} checked={false} onChange={() => set({ q: x })} variant="light" size="md">{x}</Chip>))}
          </Group>
        </Container>
      </Box>
      <Container size="lg" py="xl">
        {active && (
          <Paper withBorder radius="lg" p="md" mb="xl" bg="#fbf6e8">
            <SimpleGrid cols={{ base: 2, sm: admin ? 3 : 2 }}>
              <Select label="אוסף" data={[{ value: '0', label: 'כל האוספים' }, ...collections.map((c) => ({ value: String(c.id), label: c.name }))]} value={String(col)} onChange={(v) => set({ col: v === '0' ? '' : v })} />
              <Select label="תקופה" data={[{ value: '0', label: 'כל התקופות' }, ...DECADES.map((d) => ({ value: String(d), label: `שנות ה־${String(d).slice(2)}` }))]} value={String(dec)} onChange={(v) => set({ dec: v === '0' ? '' : v })} />
              {admin && <Select label="מצב" data={[{ value: 'all', label: 'הכול' }, { value: 'pub', label: 'מוצגים' }, { value: 'draft', label: 'טיוטות' }]} value={status} onChange={(v) => set({ status: v })} />}
            </SimpleGrid>
            <Text fw={700} size="sm" c="dimmed" mt="md" mb={6}>נושאים</Text>
            <ScrollArea type="auto" offsetScrollbars>
              <Group gap="xs" wrap={mobile ? 'nowrap' : 'wrap'}>
                {topics.map((l) => <Chip key={l} checked={topic === l} onChange={() => set({ topic: topic === l ? '' : l })} size="md">{l}</Chip>)}
              </Group>
            </ScrollArea>
          </Paper>
        )}
        {active ? (
          <>
            <Group justify="space-between" mb="md">
              <Title order={2}>{results.length} תוצאות{q ? ` עבור ״${q}״` : ''}</Title>
              <Button variant="default" size="md" onClick={() => go('/')}>ניקוי חיפוש וסינון</Button>
            </Group>
            {results.length ? (
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
                {results.map((i) => <ItemCard key={i.id} item={i} q={q} admin={admin} colName={name(i.col)} onClick={() => go('/item/' + i.id)} />)}
              </SimpleGrid>
            ) : <Text ta="center" c="dimmed" py={60} size="lg">לא נמצאו תוצאות. נסו לשנות את הסינון או לחפש מילה אחרת.</Text>}
          </>
        ) : (
          <Stack gap={40}>
            <Box>
              <Title order={2} mb="md">עיינו לפי אוסף</Title>
              <SimpleGrid cols={{ base: 2, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
                {collections.map((c) => {
                  const l = visible.filter((i) => i.col === c.id);
                  return <CollTile key={c.id} col={c} cover={l[0]} count={l.length} onClick={() => go('/collection/' + c.id)} />;
                })}
              </SimpleGrid>
            </Box>
            <Box>
              <Title order={2} mb="md">נוספו לאחרונה</Title>
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
                {[...visible].sort((a, b) => b.id - a.id).slice(0, 8).map((i) => <ItemCard key={i.id} item={i} admin={admin} colName={name(i.col)} onClick={() => go('/item/' + i.id)} />)}
              </SimpleGrid>
            </Box>
          </Stack>
        )}
      </Container>
    </>
  );
}

export function CollectionPublic({ id }) {
  const { items, collections, admin } = useStore();
  const col = collections.find((c) => c.id === id);
  const [dec, setDec] = useState(0);
  if (!col) return <Container py="xl"><Text>האוסף לא נמצא.</Text></Container>;
  const l = items.filter((i) => i.col === id && (admin ? i.st !== 'trash' : i.st === 'pub') && (!dec || decadeOf(i.y) === dec));
  return (
    <Container size="lg" py="xl">
      <Button variant="subtle" size="md" onClick={() => go('/')} mb="md">‹ חזרה לדף הבית</Button>
      <Group justify="space-between" align="flex-end" mb="lg">
        <Box><Text c="sun.7" fw={700} size="sm">אוסף</Text><Title order={1}>{col.name}</Title><Text c="dimmed">{col.desc}</Text></Box>
        <Select aria-label="תקופה" w={220} data={[{ value: '0', label: 'כל התקופות' }, ...DECADES.map((d) => ({ value: String(d), label: `שנות ה־${String(d).slice(2)}` }))]} value={String(dec)} onChange={(v) => setDec(+v)} />
      </Group>
      {l.length ? (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
          {l.map((i) => <ItemCard key={i.id} item={i} admin={admin} colName={col.name} onClick={() => go('/item/' + i.id)} />)}
        </SimpleGrid>
      ) : <Text ta="center" c="dimmed" py={60}>אין פריטים להצגה.</Text>}
    </Container>
  );
}

export function ItemPage({ id }) {
  const { items, collections, admin } = useStore();
  const item = items.find((i) => i.id === id);
  const [zoom, setZoom] = useState(1), [rot, setRot] = useState(0);
  if (!item) return <Container py="xl"><Text>הפריט לא נמצא.</Text></Container>;
  const col = collections.find((c) => c.id === item.col);
  const n = (+item.r.split('/')[0]) / (+item.r.split('/')[1]);
  const files = filesOf(item);
  const rows = [['אוסף', <Button key="c" variant="default" size="compact-md" onClick={() => go('/collection/' + col.id)}>{col.name}</Button>], ['שנה', item.y]]
    .concat(col.fields.filter((f) => !f.pr && cv(item, f.k) !== '').map((f) => [f.label, String(cv(item, f.k))]))
    .concat(item.labs.length ? [['נושאים', <Group key="l" gap={6}>{item.labs.map((l) => <Chip key={l} checked={false} onChange={() => go('/?topic=' + encodeURIComponent(l))} size="sm">{l}</Chip>)}</Group>]] : [])
    .concat(files.length > 1 ? [['קבצים', files.join(' · ')]] : []);
  return (
    <Container size="lg" py="xl">
      <Button variant="subtle" size="md" onClick={() => goBack('/')} mb="md">‹ חזרה</Button>
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
        <Box>
          <Box bg="#2a2a24" style={{ borderRadius: 16, overflow: 'hidden', height: 'min(60vh, 520px)', display: 'grid', placeItems: 'center', position: 'relative' }}>
            <Scene item={item} style={{ width: `min(94%, calc(min(60vh, 520px) * 0.88 * ${n}))`, aspectRatio: item.r, transition: 'transform .25s', transform: `scale(${zoom}) rotate(${rot}deg)` }} />
            <Group gap={4} pos="absolute" bottom={12} left="50%" style={{ transform: 'translateX(-50%)', background: 'rgba(0,0,0,.7)', borderRadius: 30, padding: 4 }}>
              <Button variant="subtle" color="white" size="compact-lg" aria-label="הגדלה" onClick={() => setZoom((z) => Math.min(3, z + 0.3))}>＋</Button>
              <Button variant="subtle" color="white" size="compact-lg" aria-label="הקטנה" onClick={() => setZoom((z) => Math.max(1, z - 0.3))}>－</Button>
              <Button variant="subtle" color="white" size="compact-lg" aria-label="סיבוב" onClick={() => setRot((r) => r + 90)}>⟳</Button>
            </Group>
          </Box>
        </Box>
        <Stack gap="md">
          <Text size="sm" c="dimmed" dir="ltr" ta="end">{code(item)}</Text>
          <Title order={1}>{item.t}</Title>
          {item.st !== 'pub' && <Badge color="sun" size="lg" variant="light">טיוטה – לא מוצג לציבור</Badge>}
          <Stack gap={0} style={{ borderBlock: '1px solid #dfd2b0' }}>
            {rows.map(([k, v]) => <Group key={k} py={10} wrap="nowrap" align="flex-start"><Text c="dimmed" w={110} style={{ flex: 'none' }}>{k}</Text><Box style={{ flex: 1 }}>{typeof v === 'string' || typeof v === 'number' ? <Text>{v}</Text> : v}</Box></Group>)}
          </Stack>
          {item.ocr && <Paper p="md" bg="#fbf6e8" withBorder style={{ borderInlineStartWidth: 4, borderInlineStartColor: '#e8751a' }}><Text size="sm" c="dimmed">הטקסט שבחומר</Text><Text>{item.ocr}</Text></Paper>}
          <Group>
            <Button onClick={() => notifications.show({ message: 'ההורדה התחילה', color: 'brand' })}>הורדה</Button>
            <Button variant="default" onClick={() => { navigator.clipboard?.writeText(window.location.href); notifications.show({ message: 'הקישור הועתק', color: 'brand' }); }}>העתקת קישור</Button>
            {admin && <Button color="sun.5" onClick={() => go(`/admin/collection/${col.id}`)}>לניהול האוסף</Button>}
          </Group>
        </Stack>
      </SimpleGrid>
    </Container>
  );
}
