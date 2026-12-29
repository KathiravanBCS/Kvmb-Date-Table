import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider, createTheme, localStorageColorSchemeManager } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/code-highlight/styles.css';
import '@kvmb/react-data-grid/styles.css';
import './docs.css';
import { App } from './App';
import { highlightJsAdapter } from './highlight';

const SANS_STACK = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_STACK = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
  fontFamily: SANS_STACK,
  fontFamilyMonospace: MONO_STACK,
  headings: {
    fontFamily: SANS_STACK,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: '2.25rem', lineHeight: '1.18' },
      h2: { fontSize: '1.5rem', lineHeight: '1.28' },
      h3: { fontSize: '1.175rem', lineHeight: '1.35' },
    },
  },
  components: {
    Button: { defaultProps: { fw: 600 } },
    Code: {
      styles: {
        root: {
          fontFamily: MONO_STACK,
          fontSize: '0.84em',
        },
      },
    },
  },
});

const colorSchemeManager = localStorageColorSchemeManager({ key: 'mdg-docs-color-scheme' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="auto" colorSchemeManager={colorSchemeManager}>
      <CodeHighlightAdapterProvider adapter={highlightJsAdapter}>
        <DatesProvider settings={{ firstDayOfWeek: 1 }}>
          <App />
        </DatesProvider>
      </CodeHighlightAdapterProvider>
    </MantineProvider>
  </StrictMode>,
);
