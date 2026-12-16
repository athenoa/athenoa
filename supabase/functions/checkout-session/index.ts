// Payment inside the site (Maria, 1 December 2026): Stripe's embedded checkout in the registration popup,
// instead of leaving for a Payment Link page. POST { link, reference }: `link` is one of the site's Payment Link
// addresses (the tier and way of paying chosen in the form), `reference` the registration just saved. The
// checkout sells exactly what that link sells, with its settings (tax, promotion codes, invoice), for that
// registration (client_reference_id, so stripe-webhook marks it paid as before) and its email. Answers
// { clientSecret } for Stripe.js, or an error, on which the site falls back to the Payment Link page itself.
// «How did you find us?» is not asked again: the form has asked it. Needs STRIPE_SECRET_KEY (Checkout
// Sessions: Write, Payment Links: Read, Prices: Read, Customers: Write).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import { stripe } from '../_shared/installments.ts';

const SITE = Deno.env.get('SITE_URL') ?? 'https://www.athenoa.academy';
const ALLOWED = [/^https:\/\/www\.athenoa\.academy$/, /^http:\/\/localhost:\d+$/];
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ALLOWED.some((r) => r.test(origin)) ? origin : SITE,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  Vary: 'Origin',
});

// The site's Payment Links, read from Stripe once per warm instance (they change only when a price does). Only
// the link being paid for has its price read, so a first checkout after a quiet spell opens quickly (Maria,
// 2 December 2026: it used to read every link's price, some 20 calls to Stripe, about 5 seconds).
type Link = { id: string; price: string; quantity: number; recurring: boolean; promo: boolean; invoice: boolean };
type Listed = { id: string; promo: boolean; invoice: boolean };
let listed: Map<string, Listed> | null = null;
const links = new Map<string, Link>();
async function linkFor(url: string): Promise<Link | undefined> {
  const known = links.get(url);
  if (known) return known;
  if (!listed || !listed.has(url)) {
    const map = new Map<string, Listed>();
    let after = '';
    for (;;) {
      const page = await stripe(`/payment_links?active=true&limit=100${after ? `&starting_after=${after}` : ''}`);
      for (const l of page.data)
        map.set(l.url, { id: l.id, promo: !!l.allow_promotion_codes, invoice: !!l.invoice_creation?.enabled });
      if (!page.has_more) break;
      after = page.data[page.data.length - 1].id;
    }
    listed = map;
  }
  const l = listed.get(url);
  if (!l) return undefined;
  const items = await stripe(`/payment_links/${l.id}/line_items?limit=1&expand[]=data.price`);
  const item = items.data[0];
  if (!item?.price?.id) return undefined;
  const link = { ...l, price: item.price.id, quantity: item.quantity ?? 1, recurring: !!item.price.recurring };
  links.set(url, link);
  return link;
}

Deno.serve(async (req) => {
  const headers = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers });
  const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
  let body: { link?: string; reference?: string } = {};
  try {
    body = await req.json();
  } catch {
    return fail(400, 'bad request');
  }
  const reference = String(body.reference ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(reference) || typeof body.link !== 'string') return fail(400, 'bad request');

  try {
    // the link from Stripe and the registration from the database at the same time
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    let [link, { data: reg }] = await Promise.all([
      linkFor(body.link),
      db.from('registrations').select('email, locale, payment_status, created_at, course, tier').eq('id', reference).maybeSingle(),
    ]);
    // only for a registration made in the last two hours that still waits for its payment
    if (!reg || reg.payment_status === 'paid' || Date.now() - new Date(reg.created_at).getTime() > 2 * 3600 * 1000)
      return fail(404, 'no such registration');
    // An event's registration (public.event_offers, the Winter Solstice's form, Maria 16 December 2026) pays its own
    // tier's link, whatever link the page sent: the database checked the tier (a Members' price only for a Member's
    // email), so the price follows it
    const { data: offer } = await db.from('event_offers').select('link').eq('course', reg.course).eq('tier', reg.tier).maybeSingle();
    if (offer) {
      if (!offer.link) return fail(409, 'not open');
      if (offer.link !== body.link) link = await linkFor(offer.link);
    }
    if (!link) return fail(404, 'unknown link');

    const lang = reg.locale === 'en' ? 'en' : 'el';
    const form: Record<string, string> = {
      ui_mode: 'embedded',
      mode: link.recurring ? 'subscription' : 'payment',
      'line_items[0][price]': link.price,
      'line_items[0][quantity]': String(link.quantity),
      client_reference_id: reference,
      return_url: `${SITE}${lang === 'en' ? '/en' : ''}/payment/success/?session_id={CHECKOUT_SESSION_ID}`,
      locale: lang,
      'automatic_tax[enabled]': 'true',
      billing_address_collection: 'auto',
      // which link it stands for, so the team's records still tell the course and tier (stripe-webhook, dashboard)
      'metadata[payment_link]': link.id,
      // in the popup's own colours (Maria, 1 December 2026): the crème paper, ATHENOA's blue button, rounded
      // corners, and the serif among Stripe's fonts that has Greek letters
      'branding_settings[background_color]': '#f7edd4',
      'branding_settings[button_color]': '#0b1c8c',
      'branding_settings[border_style]': 'rounded',
      'branding_settings[font_family]': 'noto_serif',
    };
    if (reg.email) form.customer_email = reg.email;
    if (link.promo) form.allow_promotion_codes = 'true';
    if (link.recurring) form['subscription_data[metadata][payment_link]'] = link.id;
    else {
      form.customer_creation = 'if_required';
      form.submit_type = 'book';
      if (link.invoice) form['invoice_creation[enabled]'] = 'true';
    }
    const session = await stripe('/checkout/sessions', { method: 'POST', form });
    return Response.json({ clientSecret: session.client_secret }, { headers });
  } catch (e) {
    console.error('checkout-session', String(e));
    return fail(502, 'stripe');
  }
});
