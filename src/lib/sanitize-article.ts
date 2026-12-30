import sanitizeHtml from 'sanitize-html';
import externalImageSizes from '@/data/externalImageSizes.json';
import imageSizes from '@/data/imageSizes.json';

/**
 * Cleans writer-submitted article HTML before it is rendered with
 * dangerouslySetInnerHTML. Articles come from external contributors, so
 * anything that can run script (script/style tags, on* handlers,
 * javascript: URLs, arbitrary iframes) must be stripped.
 *
 * The allowlist covers every tag the existing articles use, plus a few
 * common editor tags. Server-side only.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'hr', 'div', 'span',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark', 'small',
    'a', 'img', 'figure', 'figcaption',
    'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
    'iframe',
  ],
  allowedAttributes: {
    '*': ['class', 'style', 'id'],
    a: ['href', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    iframe: ['src', 'width', 'height', 'title', 'allow', 'allowfullscreen', 'frameborder'],
    th: ['colspan', 'rowspan', 'scope'],
    td: ['colspan', 'rowspan'],
    ol: ['start', 'type'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  allowProtocolRelative: false,
  // Only video embeds from these hosts survive; any other iframe is removed.
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
  transformTags: {
    // The article page already renders the title as the only <h1>; headings
    // pasted into the body would create a second one, so demote them.
    h1: 'h2',
    // Links that open a new tab must not get a handle on window.opener.
    a: (tagName, attribs) => {
      if (attribs.target === '_blank') {
        const rel = new Set((attribs.rel || '').split(/\s+/).filter(Boolean));
        rel.add('noopener');
        rel.add('noreferrer');
        attribs.rel = Array.from(rel).join(' ');
      }
      return { tagName, attribs };
    },
    // Article images sit below the header, so they can wait until needed.
    img: (tagName, attribs) => ({ tagName, attribs: { loading: 'lazy', ...attribs } }),
  },
};

export function sanitizeArticleHtml(html: string | null | undefined): string {
  if (!html) return '';
  return sanitizeHtml(html, OPTIONS);
}

/** Old addresses still used inside articles, sent straight to the current page. */
const MOVED_LINKS: Record<string, string> = {
  '/programs/cybersecurity-bootcamp': '/ai-training',
  '/services/corporate-training': '/programs/corporate-training',
};

/**
 * Articles often link to posts that are scheduled but not released yet. Until
 * the target is live that link is a "not found" page, so show plain text; the
 * link appears by itself once the target is published (pages refresh each minute).
 */
export function fixArticleLinks(html: string, liveSlugs: Set<string>): string {
  return html.replace(
    /<a\b([^>]*?)href="(?:https?:\/\/(?:www\.)?elitechub\.com)?(\/[^"#?]*)([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi,
    (whole, before: string, path: string, rest: string, after: string, text: string) => {
      const clean = path.replace(/\/+$/, '');
      const post = clean.match(/^\/blog\/([^/]+)$/);
      if (post && liveSlugs.size > 0 && !liveSlugs.has(post[1])) return text;
      const moved = MOVED_LINKS[clean];
      return moved ? `<a${before}href="${moved}${rest}"${after}>${text}</a>` : whole;
    },
  );
}

const plain = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/"/g, '&quot;').replace(/\s+/g, ' ').trim();

/** Describe images that have no alt text, using the section they sit in. */
export function addMissingAlt(html: string, title: string): string {
  let heading = '';
  return html.replace(/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>|<img\b[^>]*>/gi, (tag, text?: string) => {
    if (text !== undefined) {
      heading = plain(text) || heading;
      return tag;
    }
    if (/\balt="[^"]+"/i.test(tag)) return tag;
    const alt = heading ? `${heading}: ${plain(title)}` : plain(title);
    return tag.replace(/\salt(?:="")?(?=[\s/>])/i, '').replace(/^<img/i, `<img alt="${alt}"`);
  });
}

/**
 * Give article images their real width and height, so the browser keeps
 * the space free and the text doesn't jump. Also serves the WebP copy of older
 * JPG images. Our own files are listed before every build by tools/image-sizes.mjs;
 * externalImageSizes.json holds the ones older articles load from elsewhere.
 */
export function addImageSizes(html: string): string {
  const sizes = { ...imageSizes, ...externalImageSizes } as unknown as Record<string, [number, number, string?]>;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1];
    if (!src) return tag;
    const key = src.replace(/&amp;/g, '&').replace(/^https?:\/\/(?:www\.)?elitechub\.com/i, '');
    const known = sizes[key];
    if (!known) return tag;
    const [width, height, webp] = known;
    const lighter = webp ? tag.replace(src, webp) : tag;
    if (/\s(?:width|height)=/i.test(tag)) return lighter;
    return lighter.replace(/^<img/i, `<img width="${width}" height="${height}"`);
  });
}
