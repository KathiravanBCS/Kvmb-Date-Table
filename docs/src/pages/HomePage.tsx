import { Button, Group, Stack, Text, Title } from '@mantine/core';
import {
  IconAccessible,
  IconBolt,
  IconBrandGithub,
  IconBulb,
  IconColumns3,
  IconEdit,
  IconFileSpreadsheet,
  IconFilter,
  IconHierarchy2,
  IconPalette,
  IconRocket,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Page, Section } from '../components/Doc';
import { pagePath } from '../site';

const media = `${import.meta.env.BASE_URL}media/`;
const REPOSITORY = 'https://github.com/KathiravanBCS/Kvmb-Date-Table';

const link = (slug: string, text: string) => <a href={pagePath(slug)}>{text}</a>;

const problems: { problem: string; answer: ReactNode }[] = [
  {
    problem: 'Big lists freeze the page',
    answer: <>Only the rows on screen are drawn, so {link('virtualization', 'tens of thousands of rows')} still scroll smoothly.</>,
  },
  {
    problem: 'Filters cannot answer real questions',
    answer: (
      <>People combine rules with {link('filtering', 'AND / OR groups')}, save them as presets and send the same JSON to the server.</>
    ),
  },
  {
    problem: 'Editing and export happen somewhere else',
    answer: (
      <>
        Values are {link('editing', 'edited in the cell')} and exported to {link('export', 'CSV or Excel')} from the same table.
      </>
    ),
  },
];

const features: { icon: typeof IconBolt; title: string; text: ReactNode }[] = [
  {
    icon: IconFilter,
    title: 'Search and filters',
    text: (
      <>
        A {link('search', 'search box')} for all columns, a {link('filtering', 'filter row')}, and a filter window with nested AND/OR
        groups, chips and saved presets.
      </>
    ),
  },
  {
    icon: IconEdit,
    title: 'Editing in the cell',
    text: (
      <>
        Text, number, date and list {link('editors', 'editors')}, {link('edit-validation', 'validation')}, and saves that roll back when the
        server says no.
      </>
    ),
  },
  {
    icon: IconBolt,
    title: 'Fast with large data',
    text: (
      <>
        {link('virtualization', 'Row virtualization')}, {link('infinite-scroll', 'infinite scroll')} and{' '}
        {link('server-side', 'server-side')} paging, sorting and filtering.
      </>
    ),
  },
  {
    icon: IconColumns3,
    title: 'Column tools',
    text: (
      <>
        {link('column-pinning', 'Pin')}, {link('column-resizing', 'resize')}, {link('column-ordering', 'reorder')} and{' '}
        {link('column-visibility', 'hide')} columns, with {link('column-groups', 'column groups')} and {link('footer-totals', 'totals')}.
      </>
    ),
  },
  {
    icon: IconHierarchy2,
    title: 'Rows that hold more rows',
    text: (
      <>
        {link('tree-data', 'Tree data')}, {link('expanding-rows', 'detail panels')}, {link('selection', 'bulk selection')} and{' '}
        {link('drag-and-drop', 'drag and drop')}.
      </>
    ),
  },
  {
    icon: IconFileSpreadsheet,
    title: 'Spreadsheet feel and export',
    text: (
      <>
        {link('cell-selection', 'Cell ranges with copy')}, a {link('context-menu', 'right-click menu')}, and{' '}
        {link('export', 'CSV and Excel')} files with titles and styles.
      </>
    ),
  },
  {
    icon: IconPalette,
    title: 'Follows your Mantine theme',
    text: <>Light and dark mode, primary colour, radius and fonts come from your {link('theming', 'MantineProvider')}.</>,
  },
  {
    icon: IconAccessible,
    title: 'Accessible and typed',
    text: (
      <>{link('accessibility', 'Full keyboard support')} and screen reader announcements, with strict TypeScript types for every option.</>
    ),
  },
];

function Actions() {
  return (
    <Group gap="sm" wrap="wrap">
      <Button size="md" component="a" href={pagePath('getting-started')} leftSection={<IconRocket size={18} />}>
        Get started
      </Button>
      <Button size="md" variant="default" component="a" href={pagePath('recipes')} leftSection={<IconBulb size={18} />}>
        Browse recipes
      </Button>
      <Button
        size="md"
        variant="subtle"
        color="gray"
        component="a"
        href={REPOSITORY}
        target="_blank"
        rel="noopener noreferrer"
        leftSection={<IconBrandGithub size={18} />}
      >
        View code
      </Button>
    </Group>
  );
}

export function HomePage() {
  return (
    <Page title="Home" slug="home" hideHeader>
      <div className="docs-hero docs-home-hero">
        <Stack gap="lg">
          <div className="docs-hero-meta">
            <span>@kvmb/react-data-grid</span>
            <span aria-hidden="true">·</span>
            <span>Mantine 8</span>
            <span aria-hidden="true">·</span>
            <span>React 19</span>
            <span aria-hidden="true">·</span>
            <span>MIT License</span>
          </div>

          <Title order={1} className="docs-hero-title">
            KVMB Data Table: <span className="docs-hero-accent">the React data grid for real business apps</span>
          </Title>

          <Text className="docs-hero-subtitle">
            Orders, invoices, employees and reports live in tables. KVMB Data Table (npm package <code>@kvmb/react-data-grid</code>) gives
            your Mantine app one table with filters, editing, large data, export and dark mode, each turned on with a single property.
          </Text>

          <Actions />

          <figure className="docs-home-video">
            <video
              controls
              preload="metadata"
              playsInline
              poster={`${media}kvmb-promo-poster.jpg`}
              aria-label="KVMB data grid tour, 73 seconds"
            >
              <source src={`${media}kvmb-promo.mp4`} type="video/mp4" />
              <track kind="captions" src={`${media}kvmb-promo-captions.vtt`} srcLang="en" label="English" />
            </video>
            <figcaption>A 73-second tour of the table. The pictures are the live examples from these docs.</figcaption>
          </figure>
        </Stack>
      </div>

      <Section title="Problems it solves" id="problems">
        <div className="docs-home-problems">
          {problems.map((item) => (
            <div key={item.problem} className="docs-home-problem">
              <Text size="sm" fw={700}>
                {item.problem}
              </Text>
              <Text size="sm" c="dimmed" style={{ lineHeight: 1.6 }}>
                {item.answer}
              </Text>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Features" id="features">
        <div className="docs-home-features">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="docs-home-feature">
                <div className="docs-home-feature-icon" aria-hidden="true">
                  <Icon size={24} stroke={1.8} />
                </div>
                <Title order={3} size="h4">
                  {feature.title}
                </Title>
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.65 }}>
                  {feature.text}
                </Text>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Start building" id="start-building">
        <Text size="sm" c="dimmed">
          The guide goes from {link('first-table', 'your first table')} to a {link('complex-example', 'complete admin table')}. Every page
          has a live example and the code that matches it.
        </Text>
        <Actions />
      </Section>
    </Page>
  );
}
