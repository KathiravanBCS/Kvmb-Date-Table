import { useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  AppShell,
  Group,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Tooltip,
  UnstyledButton,
  em,
  useComputedColorScheme,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useHotkeys, useLocalStorage, useMediaQuery } from '@mantine/hooks';
import {
  IconBrandGithub,
  IconChevronDown,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMoon,
  IconSearch,
  IconSun,
  IconTable,
  IconX,
} from '@tabler/icons-react';
import { docSections, getPageBySlug } from './docsConfig';
import { DocsSearchModal } from './components/DocsSearchModal';
import { TableOfContents } from './components/TableOfContents';

const sectionId = (label: string) => `docs-nav-${label.toLowerCase().replace(/\W+/g, '-')}`;
const readSlug = () => window.location.hash.replace(/^#\/?/, '') || 'getting-started';

export function App() {
  const [slug, setSlug] = useState(readSlug);
  const [searchOpened, setSearchOpened] = useState(false);
  const [navFilter, setNavFilter] = useState('');
  const theme = useMantineTheme();
  const mobile = useMediaQuery(`(max-width: ${em(theme.breakpoints.sm)})`) ?? false;
  const [mobileOpened, setMobileOpened] = useState(false);
  const [desktopHidden, setDesktopHidden] = useLocalStorage({ key: 'docs-nav-hidden', defaultValue: false });
  const [collapsedSections, setCollapsedSections] = useLocalStorage<string[]>({ key: 'docs-nav-collapsed', defaultValue: [] });

  const navVisible = mobile ? mobileOpened : !desktopHidden;
  const toggleNav = () => (mobile ? setMobileOpened((o) => !o) : setDesktopHidden((h) => !h));
  const closeMobile = () => setMobileOpened(false);
  const toggleSection = (label: string) =>
    setCollapsedSections((list) => (list.includes(label) ? list.filter((l) => l !== label) : [...list, label]));

  useHotkeys([
    ['mod+B', toggleNav],
    ['mod+K', () => setSearchOpened(true)],
  ]);

  const { toggleColorScheme } = useMantineColorScheme();
  const scheme = useComputedColorScheme('light');

  const navigate = (nextSlug: string) => {
    window.location.hash = `#/${nextSlug}`;
    setSlug(nextSlug);
    closeMobile();
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onHash = () => {
      setSlug(readSlug());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const page = getPageBySlug(slug);
  const Current = page.component;

  useEffect(() => {
    document.title = `${page.label} · React Data Grid for Mantine`;
  }, [page.label]);

  // Navigating to a page inside a collapsed section automatically opens that section.
  const currentSection = page.section;
  useEffect(() => {
    if (currentSection) {
      setCollapsedSections((list) => (list.includes(currentSection) ? list.filter((l) => l !== currentSection) : list));
    }
  }, [currentSection, setCollapsedSections]);

  const filteredSections = useMemo(() => {
    const q = navFilter.trim().toLowerCase();
    if (!q) return docSections;
    return docSections
      .map((sec) => ({
        ...sec,
        pages: sec.pages.filter((p) => `${p.label} ${p.description} ${(p.keywords ?? []).join(' ')}`.toLowerCase().includes(q)),
      }))
      .filter((sec) => sec.pages.length > 0);
  }, [navFilter]);

  const navLabel = `${navVisible ? 'Hide' : 'Show'} navigation`;

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 276, breakpoint: 'sm', collapsed: { mobile: !mobileOpened, desktop: desktopHidden } }}
      padding={0}
      transitionDuration={160}
    >
      <AppShell.Header className="docs-header">
        <div className="docs-header-inner">
          <Group gap="sm" wrap="nowrap">
            <Tooltip label={`${navLabel} (Ctrl+B)`} position="bottom-start" withArrow>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                onClick={toggleNav}
                aria-label={navLabel}
                aria-expanded={navVisible}
                aria-controls="docs-navigation"
                data-testid="nav-toggle"
              >
                {navVisible ? <IconLayoutSidebarLeftCollapse size={19} /> : <IconLayoutSidebarLeftExpand size={19} />}
              </ActionIcon>
            </Tooltip>

            <a href="#/getting-started" className="docs-brand">
              <span className="docs-brand-mark" aria-hidden="true">
                <IconTable size={17} stroke={2} />
              </span>
              <span className="docs-brand-text">@kvmb/react-data-grid</span>
            </a>
          </Group>

          <nav className="docs-top-nav" aria-label="Primary">
            <a
              href="#/getting-started"
              className="docs-top-link"
              data-active={
                page.section === 'Introduction' || page.section === 'Features' ? page.slug !== 'recipes' || undefined : undefined
              }
            >
              Docs
            </a>
            <a href="#/recipes" className="docs-top-link" data-active={page.slug === 'recipes' || undefined}>
              Recipes
            </a>
            <a href="#/api" className="docs-top-link" data-active={page.slug === 'api' || undefined}>
              API
            </a>
            <a href="#/theming" className="docs-top-link" data-active={page.slug === 'theming' || undefined}>
              Theming
            </a>
          </nav>

          <Group gap={8} wrap="nowrap">
            <UnstyledButton
              className="docs-search-trigger"
              onClick={() => setSearchOpened(true)}
              aria-label="Search documentation (Ctrl+K)"
            >
              <Group gap={8} wrap="nowrap">
                <IconSearch size={14} stroke={1.8} />
                <span className="docs-search-trigger-label">Search docs…</span>
              </Group>
              <span className="docs-kbd docs-search-trigger-kbd">Ctrl K</span>
            </UnstyledButton>

            <Tooltip label={`Switch to ${scheme === 'dark' ? 'light' : 'dark'} mode`} withArrow>
              <ActionIcon
                variant="default"
                size="lg"
                onClick={toggleColorScheme}
                aria-label="Toggle color scheme"
                data-testid="color-scheme-toggle"
              >
                {scheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
              </ActionIcon>
            </Tooltip>

            <Tooltip label="GitHub repository" withArrow>
              <ActionIcon
                component="a"
                href="https://github.com/KathiravanBCS/kvmb-data-table"
                target="_blank"
                rel="noopener noreferrer"
                variant="default"
                size="lg"
                aria-label="GitHub repository"
              >
                <IconBrandGithub size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </div>
      </AppShell.Header>

      <AppShell.Navbar id="docs-navigation" aria-label="Documentation" className="docs-navbar">
        <div className="docs-nav-filter-wrap">
          <TextInput
            value={navFilter}
            onChange={(e) => setNavFilter(e.currentTarget.value)}
            placeholder="Filter pages…"
            leftSection={<IconSearch size={14} />}
            rightSection={
              navFilter ? (
                <ActionIcon variant="subtle" color="gray" size="xs" onClick={() => setNavFilter('')} aria-label="Clear filter">
                  <IconX size={12} />
                </ActionIcon>
              ) : null
            }
            size="xs"
            aria-label="Filter navigation pages"
          />
        </div>

        <ScrollArea type="hover" scrollbarSize={6} px={10} py={6} flex={1}>
          {filteredSections.length === 0 ? (
            <Stack align="center" gap={4} py="xl">
              <Text size="xs" c="dimmed">
                No pages match “{navFilter}”
              </Text>
            </Stack>
          ) : (
            filteredSections.map((section) => {
              const forceOpen = navFilter.trim().length > 0;
              const open = forceOpen || !collapsedSections.includes(section.label);
              const id = sectionId(section.label);
              return (
                <div key={section.label}>
                  <UnstyledButton
                    className="docs-nav-section"
                    onClick={() => toggleSection(section.label)}
                    aria-expanded={open}
                    aria-controls={open ? id : undefined}
                    data-collapsed={!open || undefined}
                  >
                    <Text component="span" fw={700} size="xs">
                      {section.label}
                    </Text>
                    <IconChevronDown size={14} className="docs-nav-chevron" aria-hidden />
                  </UnstyledButton>

                  {open && (
                    <div id={id} className="docs-nav-list">
                      {section.pages.map((p) => (
                        <UnstyledButton
                          key={p.slug}
                          component="a"
                          href={`#/${p.slug}`}
                          className="docs-nav-link"
                          data-active={p.slug === page.slug || undefined}
                          onClick={closeMobile}
                          aria-current={p.slug === page.slug ? 'page' : undefined}
                        >
                          {p.label}
                        </UnstyledButton>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </ScrollArea>

        <div className="docs-nav-footer">
          <Group justify="space-between">
            <span>v0.2.0 · MIT</span>
            <a
              href="https://github.com/KathiravanBCS/kvmb-data-table"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--docs-text-muted)', textDecoration: 'none' }}
            >
              GitHub
            </a>
          </Group>
        </div>
      </AppShell.Navbar>

      <AppShell.Main className="docs-main">
        <div className="docs-layout">
          <div className="docs-content">
            <Current key={page.slug} />
          </div>
          <TableOfContents pageKey={page.slug} />
        </div>
      </AppShell.Main>

      <DocsSearchModal opened={searchOpened} onClose={() => setSearchOpened(false)} onNavigate={navigate} />
    </AppShell>
  );
}
