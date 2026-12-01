import { useState } from 'react';
import { Affix, Badge, Box, Button, Checkbox, Chip, CloseButton, Container, Group, Modal, Paper, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, TextInput, Title, UnstyledButton } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useMediaQuery } from '@mantine/hooks';
import { go } from './router';
import { cv, flagsOf, useStore } from './store';
import { filesOf, fv, TYPES } from './data';
import { hay, words } from './search';
import { Scene, ItemCard } from './ui';

const toast = (message) => notifications.show({ message, color: 'brand' });
const useMobile = () => useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false });

export function AdminCollections() {
  const { collections, items } = useStore();
  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" align="flex-start" mb="xl" gap="md">
        <Box maw={680}>
          <Title order={1}>אוספים</Title>
          <Text size="lg" c="dimmed">אוסף הוא קבוצת פריטים עם אותם שדות. פתחו אוסף כדי לראות את הפריטים שלו ולהוסיף אליו פריטים חדשים.</Text>
        </Box>
        <Button onClick={() => go('/admin/new')}>＋ יצירת אוסף</Button>
      </Group>
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        {collections.map((c) => {
          const all = items.filter((i) => i.col === c.id && i.st !== 'trash');
          const dr = all.filter((i) => i.st === 'draft').length, ck = all.filter((i) => flagsOf(i).length).length;
          return (
            <UnstyledButton key={c.id} onClick={() => go('/admin/collection/' + c.id)} className="hoverlift" style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid #dfd2b0', background: '#fbf6e8' }}>
              <Group wrap="nowrap" gap={0} align="stretch">
                <Stack gap={4} p="lg" style={{ flex: 1, minWidth: 0 }}>
                  <Text fw={700} size="xl">{c.name}</Text>
                  <Text c="dimmed">{c.desc}</Text>
                  <Text fw={500}>{all.length} פריטים{dr ? ` · ${dr} טיוטות` : ''}{ck ? <Text span c="sun.8" fw={700}> · {ck} לבדיקה</Text> : null}</Text>
                  <Text size="xs" c="dimmed" lineClamp={2}>שדות: {c.fields.map((f) => f.label).join(' · ')}</Text>
                </Stack>
                {all[0] && <Scene item={all[0]} style={{ width: '36%', minHeight: 150, flex: 'none' }} />}
              </Group>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
    </Container>
  );
}

export function AdminCollection({ id }) {
  const { collections, items, updateItem, updateMany } = useStore();
  const col = collections.find((c) => c.id === id);
  const mobile = useMobile();
  const [view, setView] = useState(mobile ? 'gal' : 'tab');
  const [status, setStatus] = useState('all'), [query, setQuery] = useState('');
  const [sort, setSort] = useState({ k: '', dir: 1 }), [filters, setFilters] = useState([]), [fcol, setFcol] = useState('t'), [fval, setFval] = useState('');
  const [sel, setSel] = useState({}), [edit, setEdit] = useState(null), [fieldsOpen, setFieldsOpen] = useState(false), [bf, setBf] = useState('y'), [bv, setBv] = useState('');
  if (!col) return <Container py="xl"><Text>האוסף לא נמצא.</Text></Container>;

  const all = items.filter((i) => i.col === id && i.st !== 'trash');
  const cols = [{ k: 't', label: 'כותרת' }, { k: 'y', label: 'שנה' }, ...col.fields.map((f) => ({ k: f.k, label: f.label + (f.pr ? ' (פנימי)' : '') })), { k: 'st', label: 'מצב' }];
  const counts = { all: all.length, pub: all.filter((i) => i.st === 'pub').length, draft: all.filter((i) => i.st === 'draft').length, check: all.filter((i) => flagsOf(i).length).length };
  let rows = all.filter((i) => (status === 'all' || (status === 'check' ? flagsOf(i).length > 0 : i.st === status)) && words(query).every((w) => hay(i, col.name).includes(w)));
  filters.forEach((f) => { const q = f.v.toLowerCase(); rows = rows.filter((i) => String(cv(i, f.k)).toLowerCase().includes(q)); });
  if (sort.k) rows = [...rows].sort((a, b) => {
    const x = cv(a, sort.k), y = cv(b, sort.k);
    if (x === '' && y !== '') return 1; if (y === '' && x !== '') return -1;
    return ((!isNaN(+x) && !isNaN(+y)) ? (+x) - (+y) : String(x).localeCompare(String(y), 'he')) * sort.dir;
  });
  const selIds = rows.filter((i) => sel[i.id]).map((i) => i.id);
  const label = (k) => cols.find((c) => c.k === k)?.label;
  const toggleSort = (k) => setSort((s) => (s.k === k ? { k, dir: -s.dir } : { k, dir: 1 }));
  const commit = (i, k, v) => {
    if (String(cv(i, k)) === v) return;
    if (k === 't') updateItem(i.id, { t: v }); else if (k === 'y') updateItem(i.id, { y: +v || i.y }); else updateItem(i.id, { f: { [k]: v } });
    toast('✓ נשמר');
  };
  const exportCsv = () => {
    const lines = [cols.map((c) => c.label), ...rows.map((i) => cols.map((c) => cv(i, c.k)))].map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines], { type: 'text/csv;charset=utf-8' }));
    a.download = col.name + '.csv'; a.click();
  };
  const bulkSet = (st) => modals.openConfirmModal({
    title: `${st === 'pub' ? 'לפרסם' : 'להסתיר'} ${selIds.length} פריטים?`, labels: { confirm: 'כן, להמשיך', cancel: 'ביטול' }, confirmProps: { size: 'lg' }, cancelProps: { size: 'lg' },
    onConfirm: () => { updateMany(selIds, (i) => ({ ...i, st })); setSel({}); toast('✓ בוצע'); },
  });

  return (
    <Container size="lg" py="xl">
      <Group gap={8} mb="sm" c="dimmed">
        <Button variant="subtle" size="compact-md" onClick={() => go('/admin')}>אוספים</Button><Text>‹</Text><Text fw={700} c="dark">{col.name}</Text>
      </Group>
      <Group justify="space-between" align="flex-start" mb="lg" gap="md">
        <Box maw={640}><Title order={1}>{col.name}</Title><Text c="dimmed">{col.desc}. שדות האוסף: {col.fields.map((f) => f.label).join(', ')}.</Text></Box>
        <Group gap="sm">
          <Button onClick={() => go(`/admin/collection/${id}/add`)}>＋ הוספת פריט</Button>
          <Button variant="default" onClick={() => setFieldsOpen(true)}>שדות האוסף</Button>
          <Button variant="default" onClick={exportCsv}>ייצוא CSV</Button>
        </Group>
      </Group>

      <Group gap="xs" mb="md" role="group" aria-label="סינון פריטים">
        {[['all', 'הכול'], ['pub', 'מוצגים באתר'], ['draft', 'טיוטות'], ['check', 'דורשים בדיקה']].map(([k, l]) => (
          <Chip key={k} checked={status === k} onChange={() => setStatus(k)} size="md">{l} {counts[k]}</Chip>))}
      </Group>

      <Paper withBorder radius="lg" p="md" mb="md" bg="#fbf6e8">
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <Group align="flex-end" gap="xs" wrap="nowrap">
            <Select label="מיון לפי" style={{ flex: 1 }} data={[{ value: '', label: 'ללא מיון' }, ...cols.map((c) => ({ value: c.k, label: c.label }))]} value={sort.k} onChange={(v) => setSort({ k: v, dir: sort.dir })} />
            <Button variant="default" disabled={!sort.k} onClick={() => setSort((s) => ({ ...s, dir: -s.dir }))}>{sort.dir > 0 ? '↑ עולה' : '↓ יורד'}</Button>
          </Group>
          <Group align="flex-end" gap="xs" wrap="wrap">
            <Select label="סינון לפי עמודה" style={{ flex: '1 1 150px' }} data={cols.map((c) => ({ value: c.k, label: c.label }))} value={fcol} onChange={setFcol} />
            <TextInput aria-label="ערך לסינון" placeholder="מכיל…" style={{ flex: '1 1 150px' }} value={fval} onChange={(e) => setFval(e.currentTarget.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && fval.trim()) { setFilters([...filters, { k: fcol, v: fval.trim() }]); setFval(''); } }} />
            <Button variant="default" onClick={() => { if (fval.trim()) { setFilters([...filters, { k: fcol, v: fval.trim() }]); setFval(''); } }}>הוספה</Button>
          </Group>
        </SimpleGrid>
        {(filters.length > 0 || sort.k) && (
          <Group gap="xs" mt="md">
            {filters.map((f, j) => <Badge key={j} size="lg" variant="light" rightSection={<CloseButton size="xs" aria-label="הסרה" onClick={() => setFilters(filters.filter((_, x) => x !== j))} />}>{label(f.k)} מכיל ״{f.v}״</Badge>)}
            {sort.k && <Badge size="lg" variant="light" rightSection={<CloseButton size="xs" aria-label="הסרה" onClick={() => setSort({ k: '', dir: 1 })} />}>מיון: {label(sort.k)} {sort.dir > 0 ? '↑' : '↓'}</Badge>}
            <Button variant="default" size="compact-md" onClick={() => { setFilters([]); setSort({ k: '', dir: 1 }); }}>ניקוי מיון וסינון</Button>
          </Group>
        )}
      </Paper>

      <Group justify="space-between" mb="md" gap="md">
        <TextInput aria-label="חיפוש בטבלה" placeholder="הקלידו שם, שנה או פרט" value={query} onChange={(e) => setQuery(e.currentTarget.value)} style={{ flex: '1 1 260px', maxWidth: 480 }} />
        <SegmentedControl size="md" value={view} onChange={setView} data={[{ value: 'tab', label: 'טבלה' }, { value: 'gal', label: 'תמונות' }]} />
      </Group>

      {!rows.length ? (
        <Paper withBorder radius="lg" p={50} ta="center" bg="#fbf6e8">
          {all.length ? <><Title order={3}>אין פריטים בסינון הזה</Title><Text c="dimmed">נסו לשנות את הסינון או את החיפוש.</Text></> : <><Title order={3}>האוסף עדיין ריק</Title><Text c="dimmed" mb="md">הוסיפו את הפריט הראשון: העלו קבצים והמערכת תמלא את שדות האוסף.</Text><Button onClick={() => go(`/admin/collection/${id}/add`)}>＋ הוספת פריט ראשון</Button></>}
        </Paper>
      ) : view === 'gal' ? (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 'sm', sm: 'lg' }}>
          {rows.map((i) => <ItemCard key={i.id} item={i} admin colName={col.name} q={query} onClick={() => setEdit(i)} />)}
        </SimpleGrid>
      ) : (
        <Table.ScrollContainer minWidth={mobile ? 640 : 900} type="native">
          <Table verticalSpacing={0} horizontalSpacing={0} bg="#fbf6e8" style={{ border: '1px solid #dfd2b0', fontSize: 15 }}>
            <Table.Thead><Table.Tr>
              {cols.map((c) => (
                <Table.Th key={c.k} className={c.k === 't' ? 'stk' : ''} p={12} aria-sort={sort.k === c.k ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'} style={{ whiteSpace: 'nowrap' }}>
                  <button type="button" className="sortbtn" onClick={() => toggleSort(c.k)}>{c.label}<span aria-hidden="true">{sort.k === c.k ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</span></button>
                </Table.Th>))}
              {!mobile && <Table.Th />}
            </Table.Tr></Table.Thead>
            <Table.Tbody>
              {rows.map((i) => (
                <Table.Tr key={i.id} className={sel[i.id] ? 'sel' : ''} style={{ borderTop: '1px solid #dfd2b0' }}>
                  {cols.map((c) => c.k === 't' ? (
                    <Table.Td key="t" className="stk" miw={mobile ? 170 : 300}>
                      <Group wrap="nowrap" gap="sm" pis={10}>
                        <Checkbox aria-label="בחירה" size="md" checked={!!sel[i.id]} onChange={(e) => setSel({ ...sel, [i.id]: e.currentTarget.checked })} />
                        {!mobile && <Scene item={i} style={{ width: 52, aspectRatio: '4/3', borderRadius: 6, flex: 'none' }} />}
                        {mobile ? <UnstyledButton onClick={() => setEdit(i)} fw={500} py={10}>{i.t}</UnstyledButton> : <input className="cell" aria-label="כותרת" key={i.t} defaultValue={i.t} onBlur={(e) => commit(i, 't', e.target.value)} />}
                      </Group>
                    </Table.Td>
                  ) : c.k === 'st' ? (
                    <Table.Td key="st" px={12}><Badge variant="light" color={i.st === 'pub' ? 'brand' : 'sun'}>{i.st === 'pub' ? 'מוצג' : 'טיוטה'}</Badge></Table.Td>
                  ) : (
                    <Table.Td key={c.k} px={mobile ? 12 : 0}>
                      {mobile ? <Text size="sm">{String(cv(i, c.k))}</Text> : <input className="cell" aria-label={c.label} key={String(cv(i, c.k))} defaultValue={cv(i, c.k)} onBlur={(e) => commit(i, c.k, e.target.value)} />}
                    </Table.Td>))}
                  {!mobile && <Table.Td px={8}><Button variant="default" size="compact-md" onClick={() => setEdit(i)}>עריכה</Button></Table.Td>}
                </Table.Tr>))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}

      {selIds.length > 0 && (
        <Affix position={{ bottom: mobile ? 92 : 20, left: 16, right: 16 }}>
          <Paper p="md" radius="lg" shadow="xl" bg="brand.9" c="white" maw={900} mx="auto">
            <Group gap="sm" justify="center">
              <Text fw={700}>נבחרו {selIds.length}</Text>
              <Select aria-label="עמודה" size="md" w={150} data={[{ value: 'y', label: 'שנה' }, ...col.fields.map((f) => ({ value: f.k, label: f.label }))]} value={bf} onChange={setBf} />
              <TextInput aria-label="ערך חדש" size="md" placeholder="הערך החדש" w={150} value={bv} onChange={(e) => setBv(e.currentTarget.value)} />
              <Button color="sun.5" size="md" onClick={() => { updateMany(selIds, (i) => (bf === 'y' ? { ...i, y: +bv || i.y } : { ...i, f: { ...i.f, [bf]: bv } })); toast(`✓ עודכנו ${selIds.length} פריטים`); }}>הגדרה לכולם</Button>
              <Button variant="white" size="md" onClick={() => bulkSet('pub')}>פרסום</Button>
              <Button variant="white" size="md" onClick={() => bulkSet('draft')}>הסתרה</Button>
            </Group>
          </Paper>
        </Affix>
      )}
      {edit && <EditItemModal key={edit.id} item={items.find((x) => x.id === edit.id)} col={col} onClose={() => setEdit(null)} />}
      {fieldsOpen && <FieldsModal col={col} onClose={() => setFieldsOpen(false)} />}
    </Container>
  );
}

function EditItemModal({ item, col, onClose }) {
  const { updateItem } = useStore();
  const [t, setT] = useState(item.t), [y, setY] = useState(String(item.y)), [labs, setLabs] = useState(item.labs.join(', ')), [st, setSt] = useState(item.st), [f, setF] = useState({ ...item.f });
  const save = () => { updateItem(item.id, { t, y: +y || item.y, labs: labs.split(/[,،]/).map((s) => s.trim()).filter(Boolean), st, f }); onClose(); toast('✓ נשמר'); };
  const trash = () => {
    const old = item.st; updateItem(item.id, { st: 'trash' }); onClose();
    notifications.show({ id: 'undo' + item.id, color: 'dark', autoClose: 6000, message: (
      <Group justify="space-between" wrap="nowrap"><Text>הפריט הועבר לפח</Text>
        <Button size="compact-md" variant="white" onClick={() => { updateItem(item.id, { st: old }); notifications.hide('undo' + item.id); }}>ביטול</Button></Group>) });
  };
  return (
    <Modal opened onClose={onClose} title={<Text fw={700} size="xl">עריכת פריט</Text>} size="lg" fullScreen={useMobile()}>
      <Stack gap="md">
        <Text size="sm" c="dimmed">אוסף: {col.name} · {filesOf(item).length} קבצים: {filesOf(item).join(', ')}</Text>
        <TextInput label="כותרת" value={t} onChange={(e) => setT(e.currentTarget.value)} />
        <TextInput label="שנה" inputMode="numeric" value={y} onChange={(e) => setY(e.currentTarget.value)} />
        {col.fields.map((fl) => <TextInput key={fl.k} label={fl.label} value={fv({ f }, fl.k)} onChange={(e) => setF({ ...f, [fl.k]: e.currentTarget.value })} />)}
        <TextInput label="תוויות (מופרדות בפסיק)" value={labs} onChange={(e) => setLabs(e.currentTarget.value)} />
        <Select label="מצב" data={[{ value: 'pub', label: 'מוצג באתר' }, { value: 'draft', label: 'טיוטה (מוסתר)' }]} value={st} onChange={setSt} />
        <Group mt="sm"><Button onClick={save}>שמירה</Button><Button variant="default" onClick={onClose}>ביטול</Button><Button variant="outline" color="red" onClick={trash} ms="auto">העברה לפח</Button></Group>
      </Stack>
    </Modal>
  );
}

function FieldsModal({ col, onClose }) {
  const { updateCollection } = useStore();
  const [fields, setFields] = useState(col.fields.map((f) => ({ ...f })));
  const upd = (i, p) => setFields(fields.map((f, j) => (j === i ? { ...f, ...p } : f)));
  return (
    <Modal opened onClose={onClose} title={<Text fw={700} size="xl">שדות האוסף ״{col.name}״</Text>} size="lg">
      <Text c="dimmed" mb="xs">אלה הפרטים הנוספים שנרשמים על כל פריט באוסף. המערכת תנסה למלא אותם מתוך הקבצים.</Text>
      <Paper bg="brand.1" p="sm" radius="md" mb="md"><Text size="sm">בכל פריט יש תמיד: כותרת, שנה, קבצים ותוויות.</Text></Paper>
      <Group gap="xs" mb={6} wrap="nowrap"><Text size="sm" fw={700} c="dimmed" style={{ flex: 1 }}>שם השדה</Text><Text size="sm" fw={700} c="dimmed" w={175}>סוג</Text></Group>
      <Stack gap="xs">
        {fields.map((f, i) => (
          <Group key={f.k} gap="xs" wrap="nowrap">
            <TextInput aria-label="שם השדה" style={{ flex: 1 }} value={f.label} onChange={(e) => upd(i, { label: e.currentTarget.value })} />
            <Select aria-label="סוג השדה" w={175} disabled={!f.nw} data={Object.entries(TYPES).map(([value, label]) => ({ value, label }))} value={f.type} onChange={(v) => upd(i, { type: v })} />
          </Group>))}
      </Stack>
      <Button variant="default" fullWidth mt="md" onClick={() => setFields([...fields, { k: 'x' + Date.now(), label: 'שדה חדש', type: 'text', nw: true }])}>＋ הוספת שדה</Button>
      <Group mt="lg"><Button onClick={() => { updateCollection(col.id, { fields: fields.map(({ nw, ...f }) => f) }); onClose(); toast('✓ השדות עודכנו'); }}>שמירה</Button><Button variant="default" onClick={onClose}>ביטול</Button></Group>
    </Modal>
  );
}

export function BackupPage() {
  const { backupDays, setBackupDays } = useStore();
  return (
    <Container size="md" py="xl">
      <Title order={1}>גיבוי</Title>
      <Text size="lg" c="dimmed" mb="lg">גיבוי שומר עותק של כל הקבצים וכל האוספים. מומלץ פעם בחודש.</Text>
      <Paper withBorder radius="lg" p="xl" bg="#fbf6e8">
        <Text size="xl" mb="md">{backupDays === 0 ? '✓ גיבוי בוצע היום' : `הגיבוי האחרון בוצע לפני ${backupDays} ימים`}</Text>
        <Button onClick={() => { setBackupDays(0); toast('✓ הגיבוי ירד למחשב (הדגמה)'); }}>הדמיית הורדת גיבוי</Button>
        <Text c="dimmed" mt="md" size="sm">בגרסה המלאה, הגיבוי יכלול את הקבצים המקוריים ואת נתוני האוספים. בהדגמה לא יורד קובץ אמיתי.</Text>
      </Paper>
    </Container>
  );
}
