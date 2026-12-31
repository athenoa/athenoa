// "Η εγγραφή ολοκληρώθηκε": the email a student gets once their registration is paid, by card through Stripe
// or by bank transfer marked paid in the dashboard (Maria, 26 November 2026). Called by the database trigger
// registrations_confirm_paid with { id } whenever a registration's payment_status becomes 'paid'. Also the answer to
// an event's statement of interest, which pays nothing (payment 'none', the Winter Solstice in person; trigger
// registrations_confirm_interest on insert; Maria, 16 December 2026: "for in person we should say thank you and we
// will be in touch within two days"): only for an event offer that costs nothing (public.event_offers, amount 0). It sends
// only to the registrant's own address, only for a paid registration (or that statement of interest, or a place in an open
// event with a donation by bank transfer, whether it has arrived or not: Maria, 31 December 2026), and only once
// (confirmation_sent_at).
// The email: payment-confirmed.<course>.<lang> if the course has its own, else payment-confirmed.<lang>; the
// version edited in the dashboard's Email tab (public.email_templates) wins over the file on the site.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.45.4';
import { plainText } from '../_shared/plain-text.ts';
import { greekGreeting } from '../_shared/greeting.js';

const SITE = Deno.env.get('SITE_URL') ?? 'https://www.athenoa.academy';
const ASSETS = Deno.env.get('ASSETS_URL') ?? `${SITE}/email`;
const FROM = Deno.env.get('EMAIL_FROM') ?? 'ATHENOA <philathenea@athenoa.academy>';

// What they paid for, as the shared email's sentence needs it ("η θέση σας … εξασφαλίστηκε")
const PLACE: Record<string, { el: string; en: string }> = {
  odusseia: { el: 'στον Κύκλο Σπουδών «Οδύσσεια»', en: 'in the Cycle of Studies “Odyssey”' },
  'eu-zen': { el: 'στον Κύκλο Σπουδών «Εὖ Ζῆν»', en: 'in the Cycle of Studies “Eu Zēn”' },
  membership: { el: 'ως Μέλος της Ακαδημίας', en: 'as a Member of the Academy' },
  // the Winter Solstice, 20 December 2026, from its own form (/iliostasio/, Maria 16 December 2026)
  'iliostasio-2026-live': { el: 'στον Εορτασμό του Χειμερινού Ηλιοστασίου (διά ζώσης)', en: 'at the Winter Solstice celebration (in person)' },
  'iliostasio-2026-zoom': { el: 'στον Εορτασμό του Χειμερινού Ηλιοστασίου (διαδικτυακά, μέσω Zoom)', en: 'at the Winter Solstice celebration (online, on Zoom)' },
  // New Year's Day, 1 January 2027, 21:30, entered with a donation, from its own form (/protoxronia/, Maria 31 December 2026)
  'protoxronia-2027-zoom': { el: 'στη Φιλοσοφική Συνάντηση της Πρωτοχρονιάς', en: 'at the New Year’s Day philosophical gathering' },
};

// Whoever pays monthly by card is told it is charged by itself (Maria, 14 December 2026, after a student went through
// the monthly checkout a second time 13 days after the first, and two others did the same: "maybe he thinks that he has
// to go in and pay every month instead of us automatically getting payment?", "Yes, add it"). {{MONTHLY_NOTE}}, only for
// payment 'monthly' (a Stripe subscription; monthly by bank transfer is 'bank'), else nothing.
const MONTHLY_NOTE = {
  el: 'Η μηνιαία δόση χρεώνεται αυτόματα στην κάρτα σας κάθε μήνα, την ίδια ημέρα του μήνα με την πρώτη πληρωμή. Δεν χρειάζεται να πληρώσετε ξανά από τον σύνδεσμο.',
  en: 'Your monthly instalment is charged to your card automatically every month, on the same day of the month as your first payment. There is no need to pay again through the link.',
};

// Whoever pays by bank transfer in instalments repeats it themselves (Maria, 24 December 2026: "tell them that they need
// to repeat this payment and send us receipt every month"). `plan` says which: 'monthly' is told plainly, 'full' nothing,
// and while the team has not noted it, «if you pay in instalments».
const BANK_NOTE = {
  el: (sure: boolean) => `${sure ? 'Η μηνιαία κατάθεση' : 'Αν πληρώνετε με μηνιαίες δόσεις, η κατάθεση'} δεν επαναλαμβάνεται αυτόματα: κάθε μήνα κάνετε ξανά την κατάθεση της δόσης και μας στέλνετε το αποδεικτικό στο philathenea@athenoa.academy.`,
  en: (sure: boolean) => `${sure ? 'Your monthly transfer' : 'If you pay in monthly instalments, the transfer'} does not repeat by itself: every month, please make the transfer for the instalment again and send us the proof of payment at philathenea@athenoa.academy.`,
};
const INSTALMENTS = ['odusseia', 'eu-zen', 'membership'];

// An open event (public.event_calendar.open: whoever signs up has a place, New Year's Day; Maria, 30 December 2026: "the
// Zoom link should also be in the email invite we send back"): its day, hours and Zoom details, and a link that adds it to
// a Google calendar by hand, for whoever the calendar invitation does not reach.
type OpenEvent = { title: string; starts_at: string; ends_at: string; emails_on: boolean; zoom_url: string | null; zoom_meeting_id: string | null; zoom_passcode: string | null };
const attr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function eventWords(ev: OpenEvent, lang: 'el' | 'en'): Record<string, string> {
  const fmt = (at: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'el-GR', { timeZone: 'Europe/Athens', ...o }).format(new Date(at));
  const utc = (at: string) => new Date(at).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = ev.zoom_url!;
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: ev.title, dates: `${utc(ev.starts_at)}/${utc(ev.ends_at)}`, ctz: 'Europe/Athens', location: url,
  })}`;
  return {
    '{{DATE}}': fmt(ev.starts_at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    '{{TIME}}': fmt(ev.starts_at, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    '{{ZOOM_URL}}': attr(url),
    // «812 3456 7890», as Zoom writes it
    '{{ZOOM_ID}}': attr((ev.zoom_meeting_id ?? '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1 $2 $3')),
    '{{ZOOM_PASSCODE}}': attr(ev.zoom_passcode ?? ''),
    '{{CALENDAR_URL}}': attr(calendar),
  };
}

// The landscape at the foot of the email: each course its own scene from the student portal, so every email
// about a course ends the same way (Maria, 29 November 2026); membership and anything else keep Delphi.
// The pictures are public/email/<name>-full.png and <name>-mobile.png on the site.
const FOOTER: Record<string, string> = {
  odusseia: 'odusseia', 'eu-zen': 'eu-zen', 'iliostasio-2026-live': 'solstice', 'iliostasio-2026-zoom': 'solstice',
  'protoxronia-2027-zoom': 'solstice',
};

// "Αγαπητή Μαρία," / "Αγαπητέ Γιώργο,", "Αγαπητέ Niko,": the same rule as the dashboard's emails, a copy of its
// greeting.js (names in Latin letters too, Maria, 10 December 2026)
// An email's HTML: the dashboard's edited version if there is one, else the file on the site. A failed read
// falls back to the file: it never stops the email.
async function template(db: SupabaseClient, key: string): Promise<string | null> {
  try {
    const { data, error } = await db.from('email_templates').select('html').eq('key', key).maybeSingle();
    if (error) console.error('email_templates', error.message);
    else if (data?.html) return data.html as string;
  } catch (e) {
    console.error('email_templates', String(e));
  }
  const page = await fetch(`${ASSETS}/${key}.html`);
  return page.ok ? await page.text() : null;
}

// Resend allows a few requests a second: a 429 (or a passing 5xx) is tried again, up to 5 times, waiting
// 600 ms × attempt plus a little jitter, so a burst (several payments at once) still sends every email.
async function resend(payload: unknown): Promise<Response> {
  let res: Response = new Response(null, { status: 599 });
  for (let attempt = 1; attempt <= 5; attempt++) {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok || (res.status !== 429 && res.status < 500) || attempt === 5) return res;
    await res.body?.cancel();
    await new Promise((r) => setTimeout(r, 600 * attempt + Math.random() * 250));
  }
  return res;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  let id = '';
  try {
    id = String((await req.json()).id ?? '');
  } catch {
    return new Response('bad request', { status: 400 });
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('bad request', { status: 400 });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: row } = await db
    .from('registrations')
    .select('id, email, first_name, course, tier, locale, payment, plan, payment_status, amount_paid, pledged, confirmation_sent_at')
    .eq('id', id)
    .maybeSingle();
  if (!row || row.confirmation_sent_at || !row.email) return new Response('nothing to send', { status: 200 });
  const gift = row.tier === 'donation' && row.payment === 'bank' && row.payment_status === 'pending';
  if (row.payment_status !== 'paid' && !gift) {
    const { data: free } = row.payment === 'none'
      ? await db.from('event_offers').select('amount').eq('course', row.course).eq('tier', row.tier).eq('amount', 0).maybeSingle()
      : { data: null };
    if (!free) return new Response('nothing to send', { status: 200 });
  }
  // an open event's confirmation waits for its Zoom link and for Maria's go-ahead (emails_on): event-invites asks again
  // every 10 minutes; nothing once it is over
  const { data: found } = await db.from('event_calendar')
    .select('open, title, starts_at, ends_at, emails_on, zoom_url, zoom_meeting_id, zoom_passcode').eq('course', row.course).maybeSingle();
  const event = found?.open ? (found as OpenEvent) : null;
  if (gift && !event) return new Response('nothing to send', { status: 200 });
  if (event && (!event.emails_on || !event.zoom_url || Date.parse(event.ends_at) < Date.now())) return new Response('not yet', { status: 200 });
  // claim it first, so two calls can never send it twice
  const { data: claimed } = await db
    .from('registrations')
    .update({ confirmation_sent_at: new Date().toISOString() })
    .eq('id', id)
    .is('confirmation_sent_at', null)
    .select('id');
  if (!claimed?.length) return new Response('nothing to send', { status: 200 });

  const lang = row.locale === 'en' ? 'en' : 'el';
  const sum = row.amount_paid ?? row.pledged;
  const text = (await template(db, `payment-confirmed.${row.course}.${lang}`)) ?? (await template(db, `payment-confirmed.${lang}`));
  const release = () => db.from('registrations').update({ confirmation_sent_at: null }).eq('id', id);
  if (!text) {
    console.error('template missing', row.course, lang);
    await release();
    return new Response('template missing', { status: 502 });
  }
  // a sign-up known only from Stripe has its email in first_name until the team types the name in: greet it
  // without a name, «Αγαπητή/έ φίλη/ε,» / "Dear friend," (Maria, 29 November 2026)
  const given = (row.first_name ?? '').trim();
  const name = /[@＠]/.test(given) ? '' : given;
  // the subject is the email's own title
  const title = text.match(/<title>([^<]+)<\/title>/)?.[1] ?? (lang === 'en' ? 'Your place is secured' : 'Η θέση σας εξασφαλίστηκε');
  const place = PLACE[row.course] ?? { el: '', en: '' };
  const note =
    row.payment === 'monthly' ? MONTHLY_NOTE[lang]
    : row.payment === 'bank' && row.plan !== 'full' && INSTALMENTS.includes(row.course) ? BANK_NOTE[lang](row.plan === 'monthly')
    : '';
  const html = Object.entries(event ? eventWords(event, lang) : {})
    .reduce((page, [mark, words]) => page.replaceAll(mark, () => words), text)
    .replaceAll('{{SITE}}', SITE)
    .replaceAll('{{ASSETS}}', ASSETS)
    .replaceAll('{{GREETING}}', lang === 'en' ? `Dear ${name.split(/\s+/)[0] || 'friend'},` : greekGreeting(name))
    .replaceAll('{{COURSE}}', place[lang])
    // « των 20 €», after «τη δωρεά σας»; nothing when the sum is not known
    .replaceAll('{{SUM}}', sum ? ` των ${Number(sum).toLocaleString('el-GR', { minimumFractionDigits: sum % 1 ? 2 : 0, maximumFractionDigits: 2 })} €` : '')
    .replaceAll('{{MONTHLY_NOTE}}', note && `<p style="margin:0 0 14px;"><strong style="font-weight:600;color:#0b1c8c;">${note}</strong></p>`)
    .replaceAll('{{FOOTER}}', FOOTER[row.course] ?? 'delphi');
  const sent = await resend({
    from: FROM,
    to: [row.email],
    reply_to: 'philathenea@athenoa.academy',
    subject: `${title} · ${lang === 'en' ? 'ATHENOA' : 'ΑΘΕΝΟΑ'}`,
    html,
    text: plainText(html),
  });
  if (!sent.ok) {
    console.error('resend', sent.status, await sent.text());
    await release();
    return new Response('send failed', { status: 502 });
  }
  return new Response('sent', { status: 200 });
});
