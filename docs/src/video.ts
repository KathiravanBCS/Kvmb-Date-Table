import { SITE_URL } from './site';

/** The promo video, as search engines should see it. One place, used by the pages, the structured data and the sitemap. */
export const promoVideo = {
  slug: 'video',
  name: 'KVMB Data Table: React data grid for Mantine in 73 seconds',
  description:
    'A 73-second tour of KVMB Data Table (@kvmb/react-data-grid), the React data grid for Mantine: search and AND/OR filters, editing in the cell, smooth scrolling through tens of thousands of rows, column tools, tree data and CSV or Excel export, in light and dark mode.',
  /** When the video was first published on the site. */
  uploadDate: '2026-12-29T13:37:15+00:00',
  duration: 'PT1M13S',
  seconds: 73,
  width: 1280,
  height: 720,
  file: 'media/kvmb-promo.mp4',
  poster: 'media/kvmb-promo-poster.jpg',
  captions: 'media/kvmb-promo-captions.vtt',
} as const;

export const promoVideoUrls = {
  page: `${SITE_URL}/${promoVideo.slug}`,
  content: `${SITE_URL}/${promoVideo.file}`,
  thumbnail: `${SITE_URL}/${promoVideo.poster}`,
};

/** What is said in the video, from its captions, grouped by scene. Shown on the watch page so search engines can read it. */
export const promoTranscript: { time: string; title: string; text: string }[] = [
  {
    time: '0:00',
    title: 'The problem',
    text: 'Your users live in tables. Orders, invoices, employees, reports. And most tables slow them down. Big lists freeze. Filters can’t answer real questions. Editing and exporting happen somewhere else.',
  },
  {
    time: '0:14',
    title: 'Meet KVMB',
    text: 'Meet the KVMB Data Grid: an enterprise React data grid for Mantine, built for real business apps.',
  },
  {
    time: '0:21',
    title: 'Search and filters',
    text: 'Search every column at once, filter any column, or build AND, OR rules with nested groups. Save them as presets, and send the same JSON filter to your server.',
  },
  {
    time: '0:31',
    title: 'Editing in the cell',
    text: 'Edit right in the cell with text, number, date and list editors, validation, and optimistic saves that roll back if the server says no.',
  },
  {
    time: '0:40',
    title: 'Large data',
    text: 'Scroll tens of thousands of rows smoothly. Only the visible rows are drawn.',
  },
  {
    time: '0:45',
    title: 'Rows and columns',
    text: 'Select rows for bulk actions, copy cell ranges like a spreadsheet, and pin, resize, reorder or hide columns.',
  },
  {
    time: '0:53',
    title: 'Tree data and export',
    text: 'Show tree data and detail panels, then export to CSV or a styled Excel file in one click.',
  },
  {
    time: '1:00',
    title: 'Theme and accessibility',
    text: 'It follows your Mantine theme in light and dark mode, with full keyboard support and screen reader announcements.',
  },
  {
    time: '1:06',
    title: 'Try it',
    text: 'KVMB Data Grid. Less table code, more product. Try the live examples today.',
  },
];

/** schema.org VideoObject for the promo, as Google's video rich results expect. */
export function videoObject(): object {
  return {
    '@type': 'VideoObject',
    '@id': `${promoVideoUrls.page}#video`,
    name: promoVideo.name,
    description: promoVideo.description,
    thumbnailUrl: [promoVideoUrls.thumbnail],
    uploadDate: promoVideo.uploadDate,
    duration: promoVideo.duration,
    contentUrl: promoVideoUrls.content,
    embedUrl: promoVideoUrls.page,
    width: promoVideo.width,
    height: promoVideo.height,
    inLanguage: 'en',
    isFamilyFriendly: true,
    transcript: promoTranscript.map((scene) => scene.text).join(' '),
    publisher: { '@id': `${SITE_URL}/#organization` },
    hasPart: promoTranscript.map((scene, index) => {
      const start = toSeconds(scene.time);
      const end = index + 1 < promoTranscript.length ? toSeconds(promoTranscript[index + 1].time) : promoVideo.seconds;
      return {
        '@type': 'Clip',
        name: scene.title,
        startOffset: start,
        endOffset: end,
        url: `${promoVideoUrls.page}?t=${start}`,
      };
    }),
  };
}

export function toSeconds(time: string): number {
  const [minutes, seconds] = time.split(':').map(Number);
  return minutes * 60 + seconds;
}

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The `<video:video>` block for the watch page's sitemap entry. */
export function sitemapVideoTag(): string {
  return [
    '    <video:video>',
    `      <video:thumbnail_loc>${promoVideoUrls.thumbnail}</video:thumbnail_loc>`,
    `      <video:title>${escapeXml(promoVideo.name)}</video:title>`,
    `      <video:description>${escapeXml(promoVideo.description)}</video:description>`,
    `      <video:content_loc>${promoVideoUrls.content}</video:content_loc>`,
    `      <video:duration>${promoVideo.seconds}</video:duration>`,
    `      <video:publication_date>${promoVideo.uploadDate}</video:publication_date>`,
    '      <video:family_friendly>yes</video:family_friendly>',
    '    </video:video>',
  ].join('\n');
}
