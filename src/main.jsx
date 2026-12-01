import React from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './index.css';
import { DirectionProvider, MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { theme } from './theme';
import { StoreProvider } from './store';
import App from './App';

createRoot(document.getElementById('root')).render(
  <DirectionProvider initialDirection="rtl" detectDirection={false}>
    <MantineProvider theme={theme} forceColorScheme="light">
      <ModalsProvider>
        <Notifications position="bottom-center" />
        <StoreProvider><App /></StoreProvider>
      </ModalsProvider>
    </MantineProvider>
  </DirectionProvider>,
);
