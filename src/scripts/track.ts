// Visits and moments for the dashboard's «Ανάπτυξη» tab (Maria, 3 December 2026: "build it all"). Each page view
// and a few moments (a form opened or sent, a payment started, a contact link, how far a page was read) go to the
// dashboard's function `track`, which keeps no IP address and no cookie: it counts a visitor once a day with a code
// that changes every day, and finds the country, the source and the device itself. Nothing is stored in the
// browser. Only the address's path is sent, never its query or fragment (/stoixeia/?t=…, /payment/success/
// ?session_id=… carry private tokens); campaign tags (utm_*) are read here and sent apart. The referrer is sent as
// its origin only. The country is read from the time zone (no IP lookup). The live site sends; so does the local
// preview, whose visits the function keeps apart as tests and never counts.
const ENDPOINT = 'https://czfcjxzngedjjskybvos.supabase.co/functions/v1/track';
const SENDS = location.hostname === 'www.athenoa.academy' || location.hostname === 'localhost';

type Props = Record<string, string | number>;

// the course a page belongs to, from its address (/courses/<slug>/, /membership/, also under /en/)
export const courseOf = (path = location.pathname) =>
  path.match(/^\/(?:en\/|grc\/)?courses\/(odusseia|eu-zen)\//)?.[1] ??
  (/^\/(?:en\/|grc\/)?membership\//.test(path) ? 'membership' : undefined);

function send(body: Record<string, unknown>) {
  const data = {
    ...body,
    path: location.pathname,
    lang: document.documentElement.lang === 'en' ? 'en' : 'el',
    course: courseOf(),
    w: window.innerWidth,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
  if (!SENDS) return;
  try {
    navigator.sendBeacon(ENDPOINT, JSON.stringify(data));
  } catch {}
}

/** One moment on the page (names agreed with the dashboard: register_open, register_submit, checkout_start, …) */
export const track = (name: string, props?: Props) => send({ type: 'event', name, ...(props ? { props } : {}) });

// The page view. The site changes pages in place (ClientRouter): astro:page-load fires for the first page and for
// each one after. Only the first carries where the visitor came from; the rest are moves within the site.
let first = true;
let depths = new Set<number>();
let tuitionSeen = false;
let tuitionWatch: IntersectionObserver | null = null;

document.addEventListener('astro:page-load', () => {
  const body: Record<string, unknown> = { type: 'pageview' };
  if (first) {
    const params = new URLSearchParams(location.search);
    const utm = Object.fromEntries(
      ['source', 'medium', 'campaign'].flatMap((k) => {
        const v = params.get(`utm_${k}`)?.trim().slice(0, 100);
        return v ? [[k, v]] : [];
      }),
    );
    if (Object.keys(utm).length) body.utm = utm;
    try {
      const from = document.referrer ? new URL(document.referrer).origin : '';
      if (from && from !== location.origin) body.referrer = from;
    } catch {}
  }
  first = false;
  send(body);
  startPings();
  // a missing address: which one, so broken old links can be led somewhere
  if (document.querySelector('.nf')) track('not_found', { path: location.pathname });

  // how far this page is read, and whether a course's tuition comes into view
  depths = new Set();
  tuitionSeen = false;
  tuitionWatch?.disconnect();
  const tiers = document.querySelector('.tiers-box');
  const course = courseOf();
  if (tiers && course) {
    tuitionWatch = new IntersectionObserver((entries) => {
      if (tuitionSeen || !entries.some((e) => e.isIntersecting)) return;
      tuitionSeen = true;
      tuitionWatch?.disconnect();
      track('reach_tuition', { course });
    });
    tuitionWatch.observe(tiers);
  }
  readDepth();
});

// Still here: while the page is in view, a ping each minute keeps someone reading one long page on the dashboard's
// live globe (Maria, 3 December 2026). It sends nothing new and writes no visit; it pauses while the page is
// hidden and stops after half an hour on the same page.
let pingTimer = 0;
let pingsLeft = 0;
function startPings() {
  pingsLeft = 30;
  schedulePing();
}
function schedulePing() {
  clearInterval(pingTimer);
  if (document.visibilityState !== 'visible' || pingsLeft <= 0) return;
  pingTimer = window.setInterval(() => {
    if (pingsLeft-- <= 0) return clearInterval(pingTimer);
    send({ type: 'ping' });
  }, 60_000);
}
document.addEventListener('visibilitychange', schedulePing);

let ticking = false;
function readDepth() {
  ticking = false;
  const page = document.documentElement.scrollHeight - window.innerHeight;
  const pct = page <= 0 ? 100 : Math.round((window.scrollY / page) * 100);
  for (const step of [25, 50, 75, 100])
    if (pct >= step && !depths.has(step)) {
      depths.add(step);
      track('scroll', { depth: step });
    }
}
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(readDepth);
  },
  { passive: true },
);

// A click on a way to reach the Academy: many people ask before they pay
const CONTACT: [RegExp, string][] = [
  [/^mailto:/, 'email'],
  [/^tel:/, 'phone'],
  [/wa\.me\/|whatsapp\.com/, 'whatsapp'],
  [/instagram\.com/, 'instagram'],
  [/facebook\.com/, 'facebook'],
  [/youtube\.com|youtu\.be/, 'youtube'],
];
document.addEventListener(
  'click',
  (event) => {
    const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') ?? '';
    const kind = CONTACT.find(([re]) => re.test(href))?.[1];
    if (kind) track('contact_click', { kind });
  },
  { capture: true },
);

// How fast the first page really was on this visitor's device (largest paint, layout shift, slowest response to
// a tap), sent once when the page is left or hidden
const vitals = { lcp: 0, cls: 0, inp: 0 };
const watch = (type: string, take: (entry: PerformanceEntry & Record<string, any>) => void) => {
  try {
    new PerformanceObserver((list) => list.getEntries().forEach((e) => take(e as PerformanceEntry & Record<string, any>))).observe({
      type,
      buffered: true,
      ...(type === 'event' ? { durationThreshold: 40 } : {}),
    } as PerformanceObserverInit);
  } catch {}
};
watch('largest-contentful-paint', (e) => (vitals.lcp = Math.round(e.startTime)));
watch('layout-shift', (e) => {
  if (!e.hadRecentInput) vitals.cls += e.value;
});
watch('event', (e) => (vitals.inp = Math.max(vitals.inp, Math.round(e.duration))));
let vitalsSent = false;
const sendVitals = (leaving = false) => {
  if (vitalsSent || (!leaving && document.visibilityState !== 'hidden') || !vitals.lcp) return;
  vitalsSent = true;
  track('vitals', { lcp: vitals.lcp, cls: Math.round(vitals.cls * 1000) / 1000, inp: vitals.inp });
};
document.addEventListener('visibilitychange', () => sendVitals());
window.addEventListener('pagehide', () => sendVitals(true));
