import { useEffect, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Container, Group, Paper, Progress, Radio, SegmentedControl, Select, SimpleGrid, Stack, Stepper, Text, TextInput, Title, UnstyledButton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { go } from './router';
import { useStore } from './store';
import { SAMP, TPL, TYPES, filesOf, fv } from './data';
import { BackLink, Page, Scene, ToggleChip } from './ui';

const toast = (message) => notifications.show({ message, color: 'brand' });
const STAGES = ['מעלה את הקובץ', 'קורא את הטקסט', 'מזהה תאריך, אנשים ומקומות', 'מציע תוויות ושדות', 'בודק כפילויות'];
const stepperStyles = { stepLabel: { fontSize: 14, fontWeight: 700 }, step: { flexDirection: 'column', gap: 4 }, stepBody: { margin: 0, textAlign: 'center' }, separator: { marginInline: 4 } };

function Choice({ on, title, text, onClick }) {
  return (
    <UnstyledButton onClick={onClick} role="radio" aria-checked={on} p="lg" style={{ border: `2px solid ${on ? '#24513d' : '#d9d1bf'}`, borderRadius: 16, background: on ? '#e6eee5' : '#fffdf8', textAlign: 'start' }}>
      <Text fw={700} size="lg">{title}</Text><Text size="sm" c="dimmed">{text}</Text>
    </UnstyledButton>
  );
}

export function AddItem({ id }) {
  const { collections, addItems } = useStore();
  const col = collections.find((c) => c.id === id);
  const [step, setStep] = useState(0), [group, setGroup] = useState('each'), [fs, setFs] = useState([]), [p, setP] = useState([]), [i, setI] = useState(0);
  const [extra, setExtra] = useState('');
  const samples = SAMP[id] || SAMP[1];
  useEffect(() => {
    if (step !== 1) return;
    const t = setInterval(() => setP((a) => a.map((x) => Math.min(100, x + 14))), 450);
    return () => clearInterval(t);
  }, [step]);
  if (!col) return null;
  const done = p.length > 0 && p.every((x) => x >= 100);

  const load = () => {
    let list = samples.map((s, j) => ({ ...JSON.parse(JSON.stringify(s)), files: [s.n], id: 900 + j, col: id, st: 'draft', opts: [...new Set([...(s.labs || []), ...(s.sug || [])])] }));
    if (group === 'one' && list.length > 1) { const b = list[0]; b.files = list.map((x) => x.n); list = [b]; }
    setFs(list); setP(list.map((_, j) => -j * 30)); setI(0); setStep(1);
  };
  const cur = fs[i];
  const upd = (patch) => setFs((l) => l.map((x, j) => (j === i ? { ...x, ...patch, f: patch.f ? { ...x.f, ...patch.f } : x.f } : x)));
  const next = (save) => {
    if (save) { const { sug, un, n, opts, ...clean } = cur; addItems([clean]); }
    if (i < fs.length - 1) { setI(i + 1); window.scrollTo(0, 0); }
    else { toast('✓ הפריטים נוספו לאוסף'); go('/admin/collection/' + id); }
  };

  return (
    <Page>
      <Box maw={880}>
      <BackLink label={`חזרה לאוסף ״${col.name}״`} onClick={() => go('/admin/collection/' + id)} />
      <Stepper active={step} size="sm" mb="xl" allowNextStepsSelect={false} styles={stepperStyles}>
        <Stepper.Step label="העלאת קבצים" /><Stepper.Step label="קריאה אוטומטית" /><Stepper.Step label="בדיקה ואישור" />
      </Stepper>
      {step === 0 && (
        <Stack gap="lg">
          <Box><Title order={2}>הוספת פריט לאוסף ״{col.name}״</Title>
            <Text c="dimmed" size="lg">העלו קבצים והמערכת תמלא את שדות האוסף: {col.fields.slice(0, 4).map((f) => f.label).join(', ')}{col.fields.length > 4 ? '…' : ''}.</Text></Box>
          <SimpleGrid cols={{ base: 1, sm: 2 }} role="radiogroup" aria-label="איך לשמור את הקבצים">
            <Choice on={group === 'each'} onClick={() => setGroup('each')} title="כל קובץ הוא פריט נפרד" text="למשל: סריקה של כמה תצלומים שונים" />
            <Choice on={group === 'one'} onClick={() => setGroup('one')} title="כל הקבצים הם פריט אחד" text="למשל: שני צדדים של תצלום, או עמודים של מסמך" />
          </SimpleGrid>
          <UnstyledButton onClick={load} ta="center" p={40} style={{ border: '3px dashed #bd6029', borderRadius: 18, background: '#f8e6d3' }}>
            <Text fw={700} size="xl">טעינת קובצי הדגמה</Text><Text c="sun.8">בלחיצה ייטענו {samples.length} קבצים לדוגמה</Text>
          </UnstyledButton>
        </Stack>
      )}
      {step === 1 && (
        <Stack gap="md">
          <Title order={2}>{done ? 'הקריאה הסתיימה' : 'המערכת קוראת את החומר…'}</Title>
          <Text c="dimmed" size="lg">{done ? 'עכשיו עוברים על הפריט.' : 'אפשר להמתין, זה לוקח כמה שניות.'}</Text>
          {fs.map((f, j) => (
            <Paper key={j} withBorder p="sm" radius="lg" bg="#fffdf8"><Group wrap="nowrap">
              <Scene item={f} style={{ width: 84, aspectRatio: '4/3', borderRadius: 8, flex: 'none' }} />
              <Box style={{ flex: 1, minWidth: 0 }}>
                <Text fw={700} truncate>{filesOf(f).length > 1 ? `${filesOf(f).length} קבצים · ` : ''}{filesOf(f)[0]}</Text>
                <Text size="sm" c="dimmed">{p[j] >= 100 ? '✓ מוכן' : STAGES[Math.max(0, Math.min(4, Math.floor(p[j] / 20)))] + '…'}</Text>
                <Progress value={Math.max(0, Math.min(100, p[j]))} color="sun.5" mt={6} />
              </Box></Group></Paper>))}
          {done && <Button onClick={() => setStep(2)}>המשך לבדיקה</Button>}
        </Stack>
      )}
      {step === 2 && cur && (() => {
        const un = cur.un || [], tot = 2 + col.fields.length;
        const filled = (cur.t ? 1 : 0) + (cur.y ? 1 : 0) + col.fields.filter((f) => fv(cur, f.k) !== '').length;
        const lab = (text, key) => <Group justify="space-between" w="100%"><span>{text}</span><Badge color={un.includes(key) ? 'sun' : 'brand'} variant="light">{un.includes(key) ? 'כדאי לבדוק' : '✓ הוצע אוטומטית'}</Badge></Group>;
        const allLabs = cur.opts || [];
        return (
          <Stack gap="md">
            <Box><Title order={2}>{fs.length > 1 ? `פריט ${i + 1} מתוך ${fs.length}` : 'בדיקת הפריט'}</Title><Text c="dimmed" size="lg">בדקו את הפרטים לפני השמירה.</Text></Box>
            <Paper p="md" radius="lg" bg="brand.1"><Text fw={700}>✨ המערכת מילאה {filled} מתוך {tot} שדות של האוסף ״{col.name}״</Text><Text size="sm" c="dimmed">{un.length ? `${un.length} שדות מסומנים לבדיקה` : 'כל השדות נראים תקינים'}</Text></Paper>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
              <Stack gap="sm">
                <Scene item={cur} style={{ aspectRatio: '4/3', borderRadius: 14 }} />
                {filesOf(cur).length > 1 && <Paper withBorder p="sm" radius="md" bg="#fffdf8"><Text fw={700} size="sm">{filesOf(cur).length} קבצים בפריט</Text><Group gap={6} mt={4} dir="ltr">{filesOf(cur).map((x) => <Badge key={x} variant="default" tt="none">{x}</Badge>)}</Group></Paper>}
                {cur.ocr && <Paper withBorder p="md" radius="md" bg="#fffdf8" style={{ borderInlineStartWidth: 4, borderInlineStartColor: '#bd6029' }}><Text size="sm" c="dimmed">הטקסט שנקרא מהחומר</Text><Text>{cur.ocr}</Text></Paper>}
              </Stack>
              <Stack gap="sm">
                <TextInput label={lab('כותרת', 't')} value={cur.t} onChange={(e) => upd({ t: e.currentTarget.value })} styles={{ label: { width: '100%' } }} />
                <TextInput label={lab('שנה', 'y')} inputMode="numeric" value={cur.y} onChange={(e) => upd({ y: e.currentTarget.value })} styles={{ label: { width: '100%' } }} />
                {col.fields.map((f) => <TextInput key={f.k} label={lab(f.label, f.k)} value={fv(cur, f.k)} onChange={(e) => upd({ f: { [f.k]: e.currentTarget.value } })} styles={{ label: { width: '100%' } }} />)}
                <Box><Text fw={500}>תוויות</Text><Text size="sm" c="dimmed" mb={8}>לחצו על תווית כדי להוסיף אותה (ירוק ✓) או להסיר אותה (ריק).</Text><Group gap="xs">{allLabs.map((l) => <ToggleChip key={l} on={cur.labs.includes(l)} onClick={() => upd({ labs: cur.labs.includes(l) ? cur.labs.filter((x) => x !== l) : [...cur.labs, l] })}>{l}</ToggleChip>)}</Group>
                  <TextInput mt="xs" aria-label="הוספת תווית" placeholder="הוספת תווית אחרת ולחיצה על Enter" value={extra} onChange={(e) => setExtra(e.currentTarget.value)}
                    onKeyDown={(e) => { const v = extra.trim(); if (e.key === 'Enter' && v) { e.preventDefault(); upd({ labs: cur.labs.includes(v) ? cur.labs : [...cur.labs, v], opts: allLabs.includes(v) ? allLabs : [...allLabs, v] }); setExtra(''); } }} /></Box>
                <Box><Text fw={500} mb={6}>מה לעשות עם הפריט?</Text>
                  <SegmentedControl fullWidth size="md" value={cur.st} onChange={(v) => upd({ st: v })} data={[{ value: 'pub', label: 'לפרסם באתר' }, { value: 'draft', label: 'לשמור כטיוטה' }]} /></Box>
              </Stack>
            </SimpleGrid>
            <Group><Button onClick={() => next(true)}>{i < fs.length - 1 ? 'שמירה והמשך ›' : 'שמירה וסיום'}</Button><Button variant="default" onClick={() => next(false)}>דילוג על הפריט</Button></Group>
          </Stack>
        );
      })()}
      </Box>
    </Page>
  );
}

export function NewCollection() {
  const { addCollection } = useStore();
  const [step, setStep] = useState(0), [name, setName] = useState(''), [tpl, setTpl] = useState('1'), [fields, setFields] = useState([]);
  const toFields = (t) => TPL[t].f.map((x) => { const [label, type] = x.split('|'); return { label, type }; });
  const create = () => {
    const id = addCollection({ name, desc: 'אוסף חדש', fields: fields.map((f, j) => ({ k: 'n' + j, label: f.label, type: f.type })) });
    toast('✓ האוסף נוצר'); go('/admin/collection/' + id);
  };
  return (
    <Page>
      <Box maw={880}>
      <BackLink label="חזרה לאוספים" onClick={() => go('/admin')} />
      <Stepper active={step} size="sm" mb="xl" allowNextStepsSelect={false} styles={stepperStyles}><Stepper.Step label="שם ותבנית" /><Stepper.Step label="שדות האוסף" /></Stepper>
      {step === 0 ? (
        <Stack gap="lg">
          <Box><Title order={2}>איך נקרא לאוסף?</Title><Text c="dimmed" size="lg">למשל: ״תצלומי חגים״ או ״פרוטוקולים״.</Text></Box>
          <TextInput label="שם האוסף" placeholder="שם האוסף" value={name} onChange={(e) => setName(e.currentTarget.value)} />
          <Text fw={500}>התחילו מתבנית מוכנה:</Text>
          <Stack gap="sm" role="radiogroup">
            {Object.keys(TPL).map((k) => <Choice key={k} on={tpl === k} onClick={() => setTpl(k)} title={TPL[k].n} text={TPL[k].f.length ? TPL[k].f.map((x) => x.split('|')[0]).join(', ') : 'בלי שדות מוכנים'} />)}
          </Stack>
          <Group><Button disabled={!name.trim()} onClick={() => { setFields(toFields(tpl)); setStep(1); }}>המשך</Button></Group>
        </Stack>
      ) : (
        <Stack gap="md">
          <Box><Title order={2}>אילו פרטים נרשום על כל פריט?</Title><Text c="dimmed" size="lg">לכל פריט יש תמיד כותרת, שנה, קבצים ותוויות. כאן מוסיפים פרטים נוספים, והמערכת תנסה למלא אותם מתוך הקבצים.</Text></Box>
          {fields.map((f, j) => (
            <Group key={j} gap="xs" wrap="wrap" align="flex-end">
              <TextInput label={j === 0 ? 'שם השדה' : undefined} aria-label="שם השדה" style={{ flex: '1 1 220px' }} value={f.label} onChange={(e) => setFields(fields.map((x, y) => (y === j ? { ...x, label: e.currentTarget.value } : x)))} />
              <Select label={j === 0 ? 'סוג' : undefined} aria-label="סוג" w={175} data={Object.entries(TYPES).map(([value, label]) => ({ value, label }))} value={f.type} onChange={(v) => setFields(fields.map((x, y) => (y === j ? { ...x, type: v } : x)))} />
              <Button variant="outline" color="red" size="lg" onClick={() => setFields(fields.filter((_, y) => y !== j))} aria-label="הסרת שדה">הסרה</Button>
            </Group>))}
          <Group>
            <Button variant="default" onClick={() => setFields([...fields, { label: 'שדה חדש', type: 'text' }])}>＋ הוספת שדה</Button>
            <Button variant="default" onClick={() => { setFields([...fields, { label: 'שם הצלם', type: 'text' }, { label: 'תאריך הצילום', type: 'text' }]); toast('✨ נוספו 2 שדות שהוצעו'); }}>✨ הצעה אוטומטית מקובץ לדוגמה</Button>
          </Group>
          <Group mt="md"><Button onClick={create}>יצירת האוסף</Button><Button variant="default" onClick={() => setStep(0)}>לשלב הקודם</Button></Group>
        </Stack>
      )}
      </Box>
    </Page>
  );
}
