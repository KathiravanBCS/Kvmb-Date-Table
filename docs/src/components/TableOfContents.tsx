import { useEffect, useState } from 'react';
import { Box, Button, Group, Text, UnstyledButton } from '@mantine/core';
import { IconArrowUp, IconList } from '@tabler/icons-react';

interface TocItem {
  id: string;
  label: string;
}

/** Height of the sticky header plus breathing room, used for scroll offsets. */
const HEADER_OFFSET = 84;

/**
 * Sticky "On this page" column like mantine.dev and MUI X: lists section headings
 * (`data-toc`), highlights the active section, and offers a quick back-to-top button.
 */
export function TableOfContents({ pageKey }: { pageKey: string }) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>('main [data-toc]'));
    setItems(headings.map((h) => ({ id: h.id, label: h.dataset.toc ?? h.textContent ?? '' })));

    const update = () => {
      setShowTop(window.scrollY > 360);
      let current: string | null = headings[0]?.id ?? null;
      for (const h of headings) {
        if (h.getBoundingClientRect().top - HEADER_OFFSET <= 8) current = h.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && headings.length) {
        current = headings[headings.length - 1].id;
      }
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pageKey]);

  if (items.length < 2) return null;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET + 8,
      behavior: reduce ? 'auto' : 'smooth',
    });
    el.focus({ preventScroll: true });
  };

  const scrollTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <Box component="nav" className="docs-toc" aria-label="Table of contents">
      <Group gap={7} mb="sm">
        <IconList size={15} stroke={1.8} style={{ color: 'var(--docs-text-muted)' }} aria-hidden />
        <Text fw={600} size="xs" c="dimmed">
          On this page
        </Text>
      </Group>

      <div className="docs-toc-list">
        {items.map((item) => (
          <UnstyledButton
            key={item.id}
            className="docs-toc-link"
            data-active={item.id === active || undefined}
            aria-current={item.id === active ? 'location' : undefined}
            onClick={() => scrollTo(item.id)}
          >
            {item.label}
          </UnstyledButton>
        ))}
      </div>

      {showTop && (
        <Button
          variant="subtle"
          color="gray"
          size="xs"
          mt="md"
          leftSection={<IconArrowUp size={13} />}
          onClick={scrollTop}
          px={6}
        >
          Back to top
        </Button>
      )}
    </Box>
  );
}
