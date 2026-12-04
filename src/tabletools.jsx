import { useState } from 'react';
import { Badge, Box, Button, CloseButton, Collapse, Group, Select, SimpleGrid, TextInput } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { cv } from './store';

// Sorting and filtering state shared by every table (admin and public), so both behave identically.
export function useTableControls() {
  const [sort, setSort] = useState({ k: '', dir: 1 });
  const [filters, setFilters] = useState([]);
  const toggleSort = (k) => setSort((s) => (s.k === k ? { k, dir: -s.dir } : { k, dir: 1 }));
  const apply = (rows) => {
    let r = rows;
    filters.forEach((f) => { const q = f.v.toLowerCase(); r = r.filter((i) => String(cv(i, f.k)).toLowerCase().includes(q)); });
    if (sort.k) r = [...r].sort((a, b) => {
      const x = cv(a, sort.k), y = cv(b, sort.k);
      if (x === '' && y !== '') return 1; if (y === '' && x !== '') return -1;
      return ((!isNaN(+x) && !isNaN(+y)) ? (+x) - (+y) : String(x).localeCompare(String(y), 'he')) * sort.dir;
    });
    return r;
  };
  return { sort, setSort, filters, setFilters, toggleSort, apply };
}

export function SortFilter({ cols, sort, setSort, filters, setFilters }) {
  const [open, h] = useDisclosure(false);
  const [fcol, setFcol] = useState('t'), [fval, setFval] = useState('');
  const label = (k) => cols.find((c) => c.k === k)?.label;
  const add = () => { if (fval.trim()) { setFilters([...filters, { k: fcol, v: fval.trim() }]); setFval(''); } };
  const n = filters.length + (sort.k ? 1 : 0);
  return (
    <>
      <Button variant="subtle" size="md" mt="xs" ms={-12} onClick={h.toggle} aria-expanded={open}>{open ? '▾' : '‹'} מיון וסינון מתקדם{n ? ` (${n})` : ''}</Button>
      <Collapse in={open}>
        <Box py="xs">
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            <Group align="flex-end" gap="xs" wrap="nowrap">
              <Select label="מיון לפי" style={{ flex: 1 }} data={[{ value: '', label: 'ללא מיון' }, ...cols.map((c) => ({ value: c.k, label: c.label }))]} value={sort.k} onChange={(v) => setSort({ k: v, dir: sort.dir })} />
              <Button variant="default" disabled={!sort.k} onClick={() => setSort((s) => ({ ...s, dir: -s.dir }))}>{sort.dir > 0 ? '↑ עולה' : '↓ יורד'}</Button>
            </Group>
            <Group align="flex-end" gap="xs" wrap="wrap">
              <Select label="סינון לפי עמודה" style={{ flex: '1 1 150px' }} data={cols.map((c) => ({ value: c.k, label: c.label }))} value={fcol} onChange={setFcol} />
              <TextInput aria-label="ערך לסינון" placeholder="מכיל…" style={{ flex: '1 1 150px' }} value={fval} onChange={(e) => setFval(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
              <Button variant="default" onClick={add}>הוספה</Button>
            </Group>
          </SimpleGrid>
        </Box>
      </Collapse>
      {n > 0 && (
        <Group gap="xs" mt="md">
          {filters.map((f, j) => <Badge key={j} size="lg" variant="light" rightSection={<CloseButton size="xs" aria-label="הסרה" onClick={() => setFilters(filters.filter((_, x) => x !== j))} />}>{label(f.k)} מכיל ״{f.v}״</Badge>)}
          {sort.k && <Badge size="lg" variant="light" rightSection={<CloseButton size="xs" aria-label="הסרה" onClick={() => setSort({ k: '', dir: 1 })} />}>מיון: {label(sort.k)} {sort.dir > 0 ? '↑' : '↓'}</Badge>}
          <Button variant="default" size="compact-md" onClick={() => { setFilters([]); setSort({ k: '', dir: 1 }); }}>ניקוי מיון וסינון</Button>
        </Group>
      )}
    </>
  );
}
