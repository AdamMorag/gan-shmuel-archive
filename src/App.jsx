import { useEffect, useState } from 'react';
import { Badge, Box, Button, Container, Group, Modal, Stack, Text, Title } from '@mantine/core';
import { go, useRoute } from './router';
import { useStore } from './store';
import { AdminCollection, AdminCollections, BackupPage } from './admin';
import { CollectionPublic, Home, ItemPage } from './pub';
import { AddItem, NewCollection } from './wizards';

function Brand({ to, label }) {
  return (
    <Group gap="sm" wrap="nowrap" onClick={() => go(to)} style={{ cursor: 'pointer' }} role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && go(to)}>
      <Box w={40} h={40} bg="sun.5" c="white" fw={700} style={{ borderRadius: 10, display: 'grid', placeItems: 'center', fontSize: 14, flex: 'none' }}>ג״ש</Box>
      <Text fw={700} size="lg" c="white" style={{ whiteSpace: 'nowrap' }}>{label}</Text>
    </Group>
  );
}

function Header({ children, nav }) {
  return (
    <Box bg="brand.8" c="white" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
      <Container size="lg" py={10}>
        <Group justify="space-between" gap="sm" wrap="nowrap">{children}</Group>
        {nav && <Group gap="xs" mt={8}>{nav}</Group>}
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

  const exit = () => { setAdmin(false); go('/'); };
  const tab = (to, label, on) => <Button key={to} size="sm" variant={on ? 'white' : 'subtle'} color={on ? 'brand' : 'white'} c={on ? 'brand.8' : 'white'} onClick={() => go(to)}>{label}</Button>;
  const aPage = p[1] || '';

  return (
    <>
      {admin && inAdmin ? (
        <Header nav={[tab('/admin', 'אוספים', aPage !== 'backup'), tab('/admin/backup', 'גיבוי', aPage === 'backup'), tab('/', 'חיפוש באתר', false)]}>
          <Brand to="/admin" label="ניהול הארכיון" />
          <Button size="sm" variant="outline" color="white" onClick={exit}>יציאה</Button>
        </Header>
      ) : (
        <Header>
          <Brand to="/" label="ארכיון גן שמואל" />
          <Group gap="xs">
            {admin ? <><Badge color="sun" size="lg">מצב מנהל</Badge><Button size="sm" variant="default" onClick={() => go('/admin')}>ניהול</Button><Button size="sm" variant="outline" color="white" onClick={exit}>יציאה</Button></>
              : <Button size="sm" variant="outline" color="white" onClick={() => setLogin(true)}>כניסת מנהלים</Button>}
          </Group>
        </Header>
      )}
      <main>{page}</main>
      <Text ta="center" size="sm" c="dimmed" py="xl">הדגמה בלבד · הנתונים והתמונות פיקטיביים</Text>
      <Modal opened={login} onClose={() => setLogin(false)} title={<Text fw={700} size="xl">כניסת מנהלים</Text>}>
        <Text c="dimmed" mb="md">הדגמה: הכניסה אפשרית בלי סיסמה.</Text>
        <Button fullWidth onClick={() => { setAdmin(true); setLogin(false); go('/admin'); }}>כניסה</Button>
      </Modal>
    </>
  );
}
