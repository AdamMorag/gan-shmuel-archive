import { useEffect, useState } from 'react';
import { Badge, Box, Button, Container, Group, Modal, Stack, Text, Title } from '@mantine/core';
import { go, useRoute } from './router';
import { useStore } from './store';
import { AdminCollection, AdminCollections, BackupPage } from './admin';
import { CollectionPublic, Home, ItemPage } from './pub';
import { AddItem, NewCollection } from './wizards';

// One header on every screen. Sections live here (and only here); guests see just the brand and login.
function Header({ nav, children }) {
  const tabs = nav.map((t) => (
    <Button key={t.to} size="sm" variant={t.on ? 'white' : 'subtle'} color={t.on ? 'brand' : 'white'} c={t.on ? 'brand.8' : 'white'} aria-current={t.on ? 'page' : undefined} onClick={() => go(t.to)}>{t.label}</Button>
  ));
  return (
    <Box bg="brand.8" c="white" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
      <Container size="lg" py={10}>
        <Group justify="space-between" gap="sm" wrap="nowrap">
          <Group gap="lg" wrap="nowrap">
            <Group gap="sm" wrap="nowrap" onClick={() => go('/')} style={{ cursor: 'pointer' }} role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && go('/')}>
              <Box w={40} h={40} bg="sun.5" c="white" fw={700} style={{ borderRadius: 10, display: 'grid', placeItems: 'center', fontSize: 14, flex: 'none' }}>ג״ש</Box>
              <Text fw={700} size="lg" c="white" style={{ whiteSpace: 'nowrap' }}>ארכיון גן שמואל</Text>
            </Group>
            {tabs.length > 0 && <Group gap={4} visibleFrom="sm">{tabs}</Group>}
          </Group>
          <Group gap="xs" wrap="nowrap">{children}</Group>
        </Group>
        {tabs.length > 0 && <Group gap={4} mt={8} hiddenFrom="sm">{tabs}</Group>}
      </Container>
    </Box>
  );
}

export default function App() {
  const route = useRoute();
  const { admin, setAdmin } = useStore();
  const [login, setLogin] = useState(false);
  const p = route.parts, inAdmin = p[0] === 'admin';
  useEffect(() => { window.scrollTo(0, 0); }, [route.path]);

  let page;
  if (inAdmin) {
    if (!admin) page = <Container py={60}><Stack align="center"><Title order={2}>אזור זה מיועד למנהלי הארכיון</Title><Button onClick={() => setLogin(true)}>כניסת מנהלים</Button></Stack></Container>;
    else if (p[1] === 'collection' && p[3] === 'add') page = <AddItem key={p[2]} id={+p[2]} />;
    else if (p[1] === 'collection') page = <AdminCollection key={p[2]} id={+p[2]} />;
    else if (p[1] === 'new') page = <NewCollection />;
    else if (p[1] === 'backup') page = <BackupPage />;
    else page = <AdminCollections />;
  } else if (p[0] === 'collection') page = <CollectionPublic id={+p[1]} />;
  else if (p[0] === 'item') page = <ItemPage id={+p[1]} />;
  else page = <Home />;

  const nav = admin ? [
    { to: '/', label: 'חיפוש', on: !inAdmin },
    { to: '/admin', label: 'אוספים', on: inAdmin && p[1] !== 'backup' },
    { to: '/admin/backup', label: 'גיבוי', on: inAdmin && p[1] === 'backup' },
  ] : [];
  const exit = () => { setAdmin(false); go('/'); };

  return (
    <>
      <Header nav={nav}>
        {admin ? <><Badge color="sun" size="lg" visibleFrom="xs">מצב מנהל</Badge><Button size="sm" variant="outline" color="white" onClick={exit}>יציאה</Button></>
          : <Button size="sm" variant="outline" color="white" onClick={() => setLogin(true)}>כניסת מנהלים</Button>}
      </Header>
      <main>{page}</main>
      <Text ta="center" size="sm" c="dimmed" py="xl">הדגמה בלבד · הנתונים והתמונות פיקטיביים</Text>
      <Modal opened={login} onClose={() => setLogin(false)} title={<Text fw={700} size="xl">כניסת מנהלים</Text>}>
        <Text c="dimmed" mb="md">הדגמה: הכניסה אפשרית בלי סיסמה.</Text>
        <Button fullWidth onClick={() => { setAdmin(true); setLogin(false); go('/admin'); }}>כניסה</Button>
      </Modal>
    </>
  );
}
