// The plain-text copy sent with every email beside its HTML (Maria, 29 November 2026): mail filters trust a
// message that carries both, and some readers show only the text. Made from the finished HTML, so the words
// edited in the dashboard's Email tab go out in both. Hidden preview text, pictures and styling are left out;
// a link keeps its address after its words, «Τα μαθήματα (https://…)».
const ENTITIES: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", laquo: '«', raquo: '»', middot: '·',
  mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', copy: '©', euro: '€',
};

const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? all;
    const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : all;
  });

const strip = (s: string) => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

export function plainText(html: string): string {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(head|style|script|title)\b[\s\S]*?<\/\1>/gi, '')
    // the hidden preview line shown beside the subject in the inbox
    .replace(/<(div|span|p)\b[^>]*display:\s*none[^>]*>[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_all, href: string, inner: string) => {
    const url = decode(href).replace(/^mailto:/i, '');
    const words = strip(inner);
    // a picture link (the logo, the social icons) stands on its own line, named by its picture's alt text
    if (!words) {
      const alt = decode(inner.match(/\balt="([^"]*)"/i)?.[1] ?? '').trim();
      return `\n${alt ? `${alt}: ` : ''}${url}\n`;
    }
    return words === url ? words : `${words} (${url})`;
  });
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n• ')
    .replace(/<\/(p|div|tr|table|h[1-6]|li|blockquote|ul|ol)>/gi, '\n')
    // words in bold or italic run on with no gap; table cells and other blocks are kept apart
    .replace(/<\/?(span|strong|em|b|i|u|font|small|sup|sub)\b[^>]*>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  return decode(s)
    .replace(/[\u00ad\u034f\u200b-\u200d\u2060\ufeff]/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
