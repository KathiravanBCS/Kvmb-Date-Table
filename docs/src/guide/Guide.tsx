import { Fragment, type ReactNode } from 'react';
import { Code, List, Stack, Text } from '@mantine/core';
import { Callout, CodeBlock, Page, PropsTable, Section } from '../components/Doc';
import { getPageBySlug, type PageEntry } from '../docsConfig';
import { pagePath } from '../site';

/** Inline formatting for guide text: `code`, **bold** and [link](slug). */
export function Rich({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        if (part.startsWith('`')) return <Code key={i}>{part.slice(1, -1)}</Code>;
        if (part.startsWith('**')) return <b key={i}>{part.slice(2, -2)}</b>;
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link)
          return (
            <a key={i} href={pagePath(link[2])}>
              {link[1]}
            </a>
          );
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

const Paragraph = ({ children }: { children: string }) => (
  <Text size="sm">
    <Rich>{children}</Rich>
  </Text>
);

const Bullets = ({ items, ordered }: { items: string[]; ordered?: boolean }) => (
  <List size="sm" spacing={6} type={ordered ? 'ordered' : 'unordered'}>
    {items.map((item) => (
      <List.Item key={item}>
        <Rich>{item}</Rich>
      </List.Item>
    ))}
  </List>
);

/** `[name, type, default, description]` */
export type PropTuple = [name: string, type: string, defaultValue: string, description: string];

export interface GuideExample {
  title: string;
  text?: string;
  /** Things to do in the example, in order. */
  steps?: string[];
  play?: ReactNode;
  code?: string;
  note?: string;
}

export interface GuideContent {
  /** Plain-words explanation for someone who has never used the feature. */
  what: string[];
  when?: string[];
  examples: GuideExample[];
  props?: PropTuple[];
  tips?: string[];
  next?: string[];
}

/** `children` go between the examples and the options. */
export function Guide({ what, when, examples, props, tips, next, children }: GuideContent & { children?: ReactNode }) {
  return (
    <>
      <Section title="What it does">
        {what.map((text) => (
          <Paragraph key={text}>{text}</Paragraph>
        ))}
        {when && (
          <Stack gap={6}>
            <Text size="sm" fw={600}>
              Use it when
            </Text>
            <Bullets items={when} />
          </Stack>
        )}
      </Section>
      {examples.map((example) => (
        <Section key={example.title} title={example.title}>
          {example.text && <Paragraph>{example.text}</Paragraph>}
          {example.steps && <Bullets items={example.steps} ordered />}
          {example.play}
          {example.code && <CodeBlock code={example.code} />}
          {example.note && (
            <Callout title="Good to know">
              <Rich>{example.note}</Rich>
            </Callout>
          )}
        </Section>
      ))}
      {children}
      {props && (
        <Section title="Options">
          <PropsTable
            searchable={false}
            rows={props.map(([name, type, defaultValue, description]) => ({
              name,
              type,
              default: defaultValue || undefined,
              description: <Rich>{description}</Rich>,
            }))}
          />
        </Section>
      )}
      {tips && (
        <Section title="Tips and common mistakes">
          <Bullets items={tips} />
        </Section>
      )}
      {next && (
        <Section title="Where to go next">
          <Bullets items={next.map((slug) => `[${getPageBySlug(slug).label}](${slug}): ${getPageBySlug(slug).description}`)} />
        </Section>
      )}
    </>
  );
}

export interface GuidePageOptions extends GuideContent {
  slug: string;
  label: string;
  /** One line for the menu search and the page introduction. */
  description: string;
  keywords: string[];
}

/** A page that consists of a guide only. Its section is set by the menu. */
export function guidePage({ slug, label, description, keywords, ...content }: GuidePageOptions): Omit<PageEntry, 'section'> {
  function GuidePage() {
    return (
      <Page title={label} intro={description} slug={slug}>
        <Guide {...content} />
      </Page>
    );
  }
  return { slug, label, description, keywords, component: GuidePage };
}
