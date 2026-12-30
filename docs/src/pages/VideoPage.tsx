import { Button, Group, Text, Title } from '@mantine/core';
import { IconArrowRight, IconRocket } from '@tabler/icons-react';
import { useEffect, useRef, type MouseEvent } from 'react';
import { Page, Section } from '../components/Doc';
import { pagePath } from '../site';
import { promoTranscript, promoVideo, toSeconds } from '../video';

const media = import.meta.env.BASE_URL;

/** The promo video player. `?t=40` in the address starts it at 0:40 (Google's key-moment links use this). */
export function PromoVideo({ caption }: { caption?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const start = Number(new URLSearchParams(window.location.search).get('t'));
    const video = ref.current;
    if (!video || !start || start < 0 || start >= promoVideo.seconds) return;
    const seek = () => {
      video.currentTime = start;
    };
    if (video.readyState >= 1) seek();
    else video.addEventListener('loadedmetadata', seek, { once: true });
  }, []);

  return (
    <figure className="docs-home-video">
      <video
        ref={ref}
        controls
        preload="metadata"
        playsInline
        width={promoVideo.width}
        height={promoVideo.height}
        poster={`${media}${promoVideo.poster}`}
        aria-label={promoVideo.name}
      >
        <source src={`${media}${promoVideo.file}`} type="video/mp4" />
        <track kind="captions" src={`${media}${promoVideo.captions}`} srcLang="en" label="English" />
      </video>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** A transcript time: jumps the player there instead of reloading the page. */
function playFrom(event: MouseEvent<HTMLAnchorElement>, seconds: number) {
  const video = document.querySelector<HTMLVideoElement>('.docs-home-video video');
  if (!video || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.history.replaceState(null, '', event.currentTarget.href);
  video.currentTime = seconds;
  video.scrollIntoView({ behavior: 'smooth', block: 'center' });
  void video.play().catch(() => undefined);
}

export function VideoPage() {
  return (
    <Page
      title="Video tour of KVMB Data Table"
      slug={promoVideo.slug}
      intro="In 73 seconds: what KVMB Data Table (@kvmb/react-data-grid) does for a Mantine app. The pictures are the live examples from these docs."
    >
      <PromoVideo />

      <Section title="What the video shows" id="summary">
        <Text size="sm" style={{ lineHeight: 1.7 }}>
          {promoVideo.description} Every feature in it has its own page in the guide, with a live example and the code that matches it.
        </Text>
        <Group gap="sm" wrap="wrap">
          <Button component="a" href={pagePath('getting-started')} leftSection={<IconRocket size={18} />}>
            Get started
          </Button>
          <Button component="a" variant="default" href={pagePath('home')} rightSection={<IconArrowRight size={16} />}>
            See all features
          </Button>
        </Group>
      </Section>

      <Section title="Transcript" id="transcript">
        <div className="docs-video-transcript">
          {promoTranscript.map((scene) => (
            <div key={scene.time} className="docs-video-scene">
              <a
                className="docs-video-time"
                href={`${pagePath(promoVideo.slug)}?t=${toSeconds(scene.time)}`}
                onClick={(event) => playFrom(event, toSeconds(scene.time))}
              >
                {scene.time}
              </a>
              <div>
                <Title order={3} size="h5">
                  {scene.title}
                </Title>
                <Text size="sm" c="dimmed" style={{ lineHeight: 1.65 }}>
                  {scene.text}
                </Text>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
