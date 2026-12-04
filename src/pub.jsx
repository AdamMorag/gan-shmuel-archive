import { useEffect, useState } from 'react';
import { Badge, Box, Button, Container, Group, Paper, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Text, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMediaQuery } from '@mantine/hooks';
import { go, goBack, useRoute } from './router';
import { cv, useStore } from './store';
import { code, filesOf } from './data';
import { BackLink, CollTile, Hl, ItemCard, Page, PageHeader, Scene, TagLink, ToggleChip } from './ui';
import { EditItemModal } from './admin';
import { DataTable } from './datatable';
import { SortFilter, useTableControls } from './tabletools';
import { decadeOf, hay, hiddenKeys, parseQuery, words } from './search';

const DECADES = [1920, 1930, 1940, 1950, 1960, 1970, 1980];

// Three loose prints at the hero's edge: the first thing a visitor sees is the material itself.
function PrintStack({ items }) {
  const rot = [-5, 3, -2], left = [0, 96, 36], top = [0, 46, 112];
  return (
    <Box visibleFrom="md" pos="relative" w={400} h={330} style={{ flex: 'none' }} aria-hidden="true">
      {items.map((it, i) => (
        <Box key={it.id} pos="absolute" w={220} p={9} bg="#fffdf8" style={{ top: top[i], left: left[i], transform: `rotate(${rot[i]}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,.4)', zIndex: i }}>
          <Scene item={it} style={{ aspectRatio: '4/3' }} />
        </Box>))}
    </Box>
  );
}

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
    (status === 'all' || i.st === status) && words(q).every((w) => hay(i, name(i.col), admin ? [] : hiddenKeys(collections.find((c) => c.id === i.col))).includes(w)));
  const topics = [...new Set(visible.flatMap((i) => i.labs))];

  return (
    <>
      <Box c="white" py={{ base: 36, sm: 60 }} style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(115deg, #173e31 0%, #20513e 64%, #2e6049 100%)' }}>
        <Box aria-hidden="true" style={{ position: 'absolute', left: '48%', right: '-8%', bottom: '-78%', height: 320, border: '1px solid rgba(255,255,255,.07)', borderRadius: '50%', boxShadow: '0 0 0 35px rgba(255,255,255,.03), 0 0 0 70px rgba(255,255,255,.024)', pointerEvents: 'none' }} />
        <Container size="lg" style={{ position: 'relative', zIndex: 1 }}>
          <Group justify="space-between" align="center" wrap="nowrap" gap={48}>
            <Box style={{ flex: 1, minWidth: 0 }}>
              <Title order={1} fz={{ base: 36, sm: 54 }} c="white" lh={1.1}>ארכיון גן שמואל</Title>
              <Text size="xl" c="#e0e9de" mt={10} mb="lg" maw={560}>תצלומים, מסמכים והקלטות מההיסטוריה של הקיבוץ. חפשו לפי שם, מקום או שנה.</Text>
              <form onSubmit={submit}>
                <Paper p={6} radius="md" maw={720}>
                  <Group gap={6} wrap="nowrap">
                    <TextInput aria-label="חיפוש בארכיון" placeholder="למשל: פרדס בשנות החמישים" value={text} onChange={(e) => setText(e.currentTarget.value)}
                      variant="unstyled" size="lg" style={{ flex: 1 }} styles={{ input: { paddingInline: 16, color: '#1e2b22' } }} />
                    <Button type="submit" color="sun.5">חיפוש</Button>
                  </Group>
                </Paper>
              </form>
              <Group gap="xs" mt="md">
                <Text size="sm" c="#e0e9de">חיפוש מהיר:</Text>
                {['חדר אוכל', 'קציר', 'ריאיון', 'חנוכה'].map((x) => (<TagLink key={x} dark onClick={() => set({ q: x })}>{x}</TagLink>))}
              </Group>
              <Text size="sm" c="#c5d4c8" mt="md">{visible.length} פריטים בארכיון{admin ? ', כולל חומרים פרטיים' : ''}</Text>
            </Box>
            <PrintStack items={visible.filter((i) => i.type === 'תצלום').slice(0, 3)} />
          </Group>
        </Container>
      </Box>
      <Page>
        <Paper withBorder radius="lg" p="md" mb="xl" bg="#fffdf8">
            <SimpleGrid cols={{ base: 2, sm: admin ? 3 : 2 }}>
              <Select label="אוסף" data={[{ value: '0', label: 'כל האוספים' }, ...collections.map((c) => ({ value: String(c.id), label: c.name }))]} value={String(col)} onChange={(v) => set({ col: v === '0' ? '' : v })} />
              <Select label="תקופה" data={[{ value: '0', label: 'כל התקופות' }, ...DECADES.map((d) => ({ value: String(d), label: `שנות ה־${String(d).slice(2)}` }))]} value={String(dec)} onChange={(v) => set({ dec: v === '0' ? '' : v })} />
              {admin && <Select label="מצב" data={[{ value: 'all', label: 'הכול' }, { value: 'pub', label: 'מוצגים' }, { value: 'draft', label: 'טיוטות' }]} value={status} onChange={(v) => set({ status: v })} />}
            </SimpleGrid>
            <Text fw={700} size="sm" c="dimmed" mt="md" mb={6}>נושאים</Text>
            <ScrollArea type="auto" offsetScrollbars>
              <Group gap="xs" wrap={mobile ? 'nowrap' : 'wrap'}>
                {topics.map((l) => <ToggleChip key={l} on={topic === l} onClick={() => set({ topic: topic === l ? '' : l })}>{l}</ToggleChip>)}
              </Group>
            </ScrollArea>
          </Paper>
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
      </Page>
    </>
  );
}

export function CollectionPublic({ id }) {
  const { items, collections, admin } = useStore();
  const col = collections.find((c) => c.id === id);
  const mobile = useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false });
  const [view, setView] = useState('gal'), [dec, setDec] = useState(0), [query, setQuery] = useState('');
  const tc = useTableControls();
  if (!col) return <Page><Text>האוסף לא נמצא.</Text></Page>;
  // Public tables show only public fields; the status column is for managers.
  const cols = [{ k: 't', label: 'כותרת', type: 'title' }, { k: 'y', label: 'שנה', type: 'year' }, ...col.fields.filter((f) => !f.pr).map((f) => ({ k: f.k, label: f.label, type: f.type }))];
  const hide = admin ? [] : hiddenKeys(col);
  let l = items.filter((i) => i.col === id && (admin ? i.st !== 'trash' : i.st === 'pub') && (!dec || decadeOf(i.y) === dec) && words(query).every((w) => hay(i, col.name, hide).includes(w)));
  l = tc.apply(l);
  return (
    <Page>
      <PageHeader title={col.name} description={col.desc} />
      <Paper withBorder radius="lg" p="md" mb="lg" bg="#fffdf8">
        <Group justify="space-between" gap="md">
          <TextInput aria-label="חיפוש בתוך האוסף" placeholder="חיפוש בתוך האוסף: שם, מקום או שנה" value={query} onChange={(e) => setQuery(e.currentTarget.value)} style={{ flex: '1 1 260px' }} />
          <Select aria-label="תקופה" w={mobile ? '100%' : 200} data={[{ value: '0', label: 'כל התקופות' }, ...DECADES.map((d) => ({ value: String(d), label: `שנות ה־${String(d).slice(2)}` }))]} value={String(dec)} onChange={(v) => setDec(+v)} />
          <SegmentedControl size="md" value={view} onChange={setView} data={[{ value: 'gal', label: 'תמונות' }, { value: 'tab', label: 'טבלה' }]} />
        </Group>
        <SortFilter cols={cols} sort={tc.sort} setSort={tc.setSort} filters={tc.filters} setFilters={tc.setFilters} />
      </Paper>
      {!l.length ? <Text ta="center" c="dimmed" py={60} size="lg">אין פריטים להצגה. נסו לשנות את החיפוש או הסינון.</Text>
        : view === 'gal' ? (
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
            {l.map((i) => <ItemCard key={i.id} item={i} q={query} admin={admin} colName={col.name} onClick={() => go('/item/' + i.id)} />)}
          </SimpleGrid>
        ) : <DataTable rows={l} cols={cols} sort={tc.sort} onSort={tc.toggleSort} onOpen={(r) => go('/item/' + r.id)} mobile={mobile} selectable={false} actionLabel="צפייה" hint="לחיצה על שורה פותחת את הפריט." />}
    </Page>
  );
}

export function ItemPage({ id }) {
  const { items, collections, admin } = useStore();
  const item = items.find((i) => i.id === id);
  const [zoom, setZoom] = useState(1), [rot, setRot] = useState(0), [editing, setEditing] = useState(false);
  if (!item) return <Page><Text>הפריט לא נמצא.</Text></Page>;
  const col = collections.find((c) => c.id === item.col);
  const n = (+item.r.split('/')[0]) / (+item.r.split('/')[1]);
  const files = filesOf(item);
  const sibs = items.filter((i) => i.col === item.col && (admin ? i.st !== 'trash' : i.st === 'pub')).sort((a, b) => a.id - b.id);
  const at = sibs.findIndex((i) => i.id === id), prev = sibs[at - 1], next = sibs[at + 1];
  const dl = (what) => notifications.show({ message: `ההורדה של ${what} התחילה`, color: 'brand' });
  const rows = [['אוסף', <TagLink key="c" onClick={() => go('/collection/' + col.id)}>{col.name}</TagLink>], ['שנה', String(item.y)]]
    .concat(col.fields.filter((f) => !f.pr && cv(item, f.k) !== '').map((f) => [f.label, String(cv(item, f.k))]))
    .concat(item.labs.length ? [['נושאים', <Group key="l" gap={8}>{item.labs.map((l) => <TagLink key={l} onClick={() => go('/?topic=' + encodeURIComponent(l))}>{l}</TagLink>)}</Group>]] : [])
    .concat([[files.length > 1 ? `קבצים (${files.length})` : 'קובץ', <Stack key="f" gap={6}>{files.map((f) => <Group key={f} justify="space-between" wrap="nowrap" gap="xs"><Text size="sm" dir="ltr" style={{ wordBreak: 'break-all' }}>{f}</Text><Button size="compact-md" variant="default" onClick={() => dl(f)}>הורדה</Button></Group>)}</Stack>]]);
  return (
    <Page>
      <BackLink label="חזרה" onClick={() => goBack('/')} />
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
        <Stack gap="sm">
          <Box bg="#2c3b34" style={{ borderRadius: 4, padding: '32px 18px', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
            <Box className="mount" style={{ width: `min(100%, calc(min(52vh, 440px) * ${n} + 24px))` }}>
              <Scene item={item} style={{ aspectRatio: item.r, transition: 'transform .25s', transform: `scale(${zoom}) rotate(${rot}deg)` }} />
            </Box>
          </Box>
          <Group gap="xs" grow>
            <Button variant="default" size="md" onClick={() => setZoom((z) => Math.min(3, z + 0.3))}>הגדלה</Button>
            <Button variant="default" size="md" onClick={() => setZoom((z) => Math.max(1, z - 0.3))}>הקטנה</Button>
            <Button variant="default" size="md" onClick={() => setRot((r) => r + 90)}>סיבוב</Button>
          </Group>
          {sibs.length > 1 && (
            <Group justify="space-between" mt="xs" wrap="nowrap">
              <Button variant="subtle" size="md" disabled={!prev} onClick={() => go('/item/' + prev.id)}>→ הקודם</Button>
              <Text size="sm" c="dimmed">{at + 1} מתוך {sibs.length} באוסף</Text>
              <Button variant="subtle" size="md" disabled={!next} onClick={() => go('/item/' + next.id)}>הבא ←</Button>
            </Group>)}
        </Stack>
        <Stack gap="md">
          <Box className="catalog">
            <span className="reftab">{code(item)}</span>
            <Title order={1} fz={{ base: 28, sm: 36 }} lh={1.2}>{item.t}</Title>
            {item.st !== 'pub' && <Badge color="sun" size="lg" variant="light" mt="xs">טיוטה, לא מוצג לציבור</Badge>}
            <div className="rule" />
            {rows.map(([k, v]) => <div className="row" key={k}><Text className="k">{k}</Text><Box style={{ flex: 1, minWidth: 0 }}>{typeof v === 'string' ? <Text>{v}</Text> : v}</Box></div>)}
            {item.ocr && <Box mt="md" pt="md" style={{ borderTop: '1px solid #e6e0d0' }}><Text size="sm" c="dimmed">הטקסט שבחומר</Text><Text>{item.ocr}</Text></Box>}
          </Box>
          <Group>
            <Button onClick={() => dl(files.length > 1 ? 'כל הקבצים' : files[0])}>{files.length > 1 ? 'הורדת כל הקבצים' : 'הורדה'}</Button>
            <Button variant="default" onClick={() => { navigator.clipboard?.writeText(window.location.href); notifications.show({ message: 'הקישור הועתק', color: 'brand' }); }}>העתקת קישור</Button>
          </Group>
          {admin && <Paper withBorder p="md" radius="md" bg="#f8e6d3"><Text size="sm" fw={700} mb={8}>פעולות מנהל</Text><Group><Button color="sun.5" onClick={() => setEditing(true)}>עריכת הפריט</Button><Button variant="default" onClick={() => go(`/admin/collection/${col.id}`)}>לניהול האוסף</Button></Group></Paper>}
        </Stack>
      </SimpleGrid>
      {editing && <EditItemModal key={item.id} item={item} col={col} onClose={() => setEditing(false)} />}
    </Page>
  );
}
