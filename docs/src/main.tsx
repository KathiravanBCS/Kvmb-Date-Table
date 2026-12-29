import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/code-highlight/styles.css';
import '@kvmb/react-data-grid/styles.css';
import './docs.css';
import { Root } from './Root';
import { legacyTarget, slugFromPath } from './site';

const moved = legacyTarget(window.location.hash);
if (moved) window.history.replaceState(null, '', moved);

// Rendered fresh instead of hydrated: the live tables depend on the visitor's screen, theme and saved settings.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root initialSlug={slugFromPath(window.location.pathname)} />
  </StrictMode>,
);
