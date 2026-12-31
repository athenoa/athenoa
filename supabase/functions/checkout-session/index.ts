// Payment inside the site (Maria, 1 December 2026): Stripe's embedded checkout in the registration popup,
// instead of leaving for a Payment Link page. POST { link, reference }: `link` is one of the site's Payment Link
// addresses (the tier and way of paying chosen in the form), `reference` the registration just saved. The
// checkout sells exactly what that link sells, with its settings (tax, promotion codes, invoice), for that
// registration (client_reference_id, so stripe-webhook marks it paid as before) and its email. Answers
// { clientSecret } for Stripe.js, or an error, on which the site falls back to the Payment Link page itself.
// «How did you find us?» is not asked again: the form has asked it. Needs STRIPE_SECRET_KEY (Checkout
// Sessions: Write, Payment Links: Read, Prices: Read, Customers: Write).
// An event's registration (public.event_offers, the Winter Solstice's Zoom) needs no Payment Link: its checkout is
// made here from the database's own price and name (Maria, 16 December 2026: "we cant programmatically create those
// stripe checkout pages?"), so a price changes in the database alone. POST { reference } is then enough.
// An invitee of the Winter Solstice pays on the page of the Συμφωνίες Ευρυθμίας (/iliostasio/symfonies/), once agreed
// (public.event_terms; Maria, 18 December 2026: "then we show the terms and make them agree and then click pay and we
// open stripe popup"): their statement of interest is older than two hours, so for them the agreement stands in for
// the two hours; and the popup stays on that page when paid (redirect_on_completion never, the page says thank you).
// POST { check: <course>, email }: is this email already paying monthly for the course? Answers { already }. The form
// asks before it keeps anything, so nobody starts the same monthly plan twice (Maria, 24 December 2026: "block anybody
// that tries to resubscribe to the same monthly subscription twice with a contextual error").
// POST { donate: <euros> }: a donation from /donate/ (Maria, 30 December 2026: "we let them enter the amount or pick from some
// pre-selected options ... then we generate the Stripe checkout link dynamically and allow them on the same page as a
// pop-up"): one payment of that amount, no registration. metadata.kind 'donation' tells stripe-webhook what it is, so
// it is never taken for a course's payment without a sign-up.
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

// the popup's own colours (Maria, 1 December 2026): the crème paper, ATHENOA's blue button, rounded corners, and the
// serif among Stripe's fonts that has Greek letters
const LOOK = {
  'branding_settings[background_color]': '#f7edd4',
  'branding_settings[button_color]': '#0b1c8c',
  'branding_settings[border_style]': 'rounded',
  'branding_settings[font_family]': 'noto_serif',
};
// A donation's limits in euros: under 5 € the page would mostly serve people trying out stolen cards
const DONATION = { min: 5, max: 5000 };
// A donation's checkout, from /donate/ or with an event's sign-up: said wherever Stripe shows it, to the donor and to the
// team (Maria, 30 December 2026: "make sure that when we send these checkout sessions to stripe it is clear it is a donation")
const donationForm = (cents: number, detail: string, note: string): Record<string, string> => ({
  ui_mode: 'embedded',
  mode: 'payment',
  submit_type: 'donate',
  redirect_on_completion: 'never',
  locale: 'el',
  'line_items[0][quantity]': '1',
  'line_items[0][price_data][currency]': 'eur',
  'line_items[0][price_data][unit_amount]': String(cents),
  'line_items[0][price_data][product_data][name]': 'Δωρεά στην Ακαδημία ΑΘΕΝΟΑ',
  'line_items[0][price_data][product_data][description]': detail,
  'payment_intent_data[metadata][kind]': 'donation',
  'payment_intent_data[description]': note,
  customer_creation: 'if_required',
  billing_address_collection: 'auto',
  'wallet_options[link][display]': 'never',
  'adaptive_pricing[enabled]': 'false',
  ...LOOK,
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

// Which course a monthly price is for: Stripe's product «School Tuition» covers both cycles and the renewals, so it
// cannot tell. A plan started in the site's popup says it itself (metadata.course); this is for the plans started from
// a Payment Link. A new monthly price in Stripe goes here too.
const COURSE_OF: Record<string, string> = {
  price_1UdtV5K3LvruIRhYty0c6jM8: 'odusseia',
  price_1UdtWLK3LvruIRhYBrjYHC40: 'odusseia',
  price_1UeMVfK3LvruIRhYOs0lCOHq: 'eu-zen',
  price_1UeMWKK3LvruIRhYlv1L7OhV: 'eu-zen',
  price_1UeJXPK3LvruIRhYyKQI6Fbv: 'membership',
  price_1UeMkkK3LvruIRhYjWv6mxKT: 'membership',
  // a member's renewal, at the continuing prices
  price_1UcjuDK3LvruIRhYVa8u8a4a: 'membership',
  price_1UcjuDK3LvruIRhYNWCCJGis: 'membership',
  price_1Ug4EgK3LvruIRhYywXM9KWk: 'membership',
};
// Asked of Stripe itself, which knows what still runs: a plan cancelled, or on its last month (told to end), does not
// count, and one whose card failed does. The payer may have given Stripe another email than the form's: both are looked up.
async function paysMonthly(email: string, course: string): Promise<boolean> {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data } = await db
    .from('registrations')
    .select('stripe_customer_email')
    .ilike('email', email.replace(/[\\%_]/g, '\\$&'))
    .not('stripe_customer_email', 'is', null);
  const emails = new Set([email, ...(data ?? []).map((r) => r.stripe_customer_email as string)].map((e) => e.trim().toLowerCase()));
  // the search ignores capitals but learns of a new customer a minute late; the list knows at once
  const found = await Promise.all(
    [...emails].flatMap((e) => [
      stripe(`/customers/search?limit=100&expand[]=data.subscriptions&query=${encodeURIComponent(`email:"${e}"`)}`),
      stripe(`/customers?limit=100&expand[]=data.subscriptions&email=${encodeURIComponent(e)}`),
    ]),
  );
  return found
    .flatMap((page) => page.data)
    .flatMap((customer) => customer.subscriptions?.data ?? [])
    .some(
      (sub) =>
        ['active', 'trialing', 'past_due', 'unpaid'].includes(sub.status) &&
        !sub.cancel_at_period_end &&
        !sub.cancel_at &&
        (sub.metadata?.course ?? COURSE_OF[sub.items?.data?.[0]?.price?.id]) === course,
    );
}

Deno.serve(async (req) => {
  const headers = cors(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers });
  const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
  let body: { link?: string; reference?: string; check?: string; email?: string; donate?: number } = {};
  try {
    body = await req.json();
  } catch {
    return fail(400, 'bad request');
  }
  if (body.check !== undefined) {
    const email = String(body.email ?? '').trim();
    if (!Object.values(COURSE_OF).includes(body.check) || !/^[^@\s"\\]+@[^@\s"\\]+\.[^@\s"\\]+$/.test(email) || email.length > 254)
      return Response.json({ already: false }, { headers });
    try {
      return Response.json({ already: await paysMonthly(email, body.check) }, { headers });
    } catch (e) {
      console.error('checkout-session check', String(e));
      return fail(502, 'stripe');
    }
  }
  if (body.donate !== undefined && body.reference === undefined) {
    const cents = Math.round(Number(body.donate) * 100);
    if (!(cents >= DONATION.min * 100 && cents <= DONATION.max * 100)) return fail(400, 'amount');
    try {
      const session = await stripe('/checkout/sessions', {
        method: 'POST',
        form: {
          ...donationForm(cents, 'Προαιρετική δωρεά, μία φορά. Δεν αφορά εγγραφή ή συνδρομή.', 'ΔΩΡΕΑ (donation) στην Ακαδημία ΑΘΕΝΟΑ'),
          'metadata[kind]': 'donation',
        },
      });
      return Response.json({ clientSecret: session.client_secret }, { headers });
    } catch (e) {
      console.error('checkout-session donate', String(e));
      return fail(502, 'stripe');
    }
  }
  const reference = String(body.reference ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(reference) || (body.link !== undefined && typeof body.link !== 'string'))
    return fail(400, 'bad request');

  try {
    // the link from Stripe and the registration from the database at the same time
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const [link, { data: reg }] = await Promise.all([
      body.link ? linkFor(body.link) : undefined,
      db.from('registrations').select('email, locale, payment_status, created_at, course, tier').eq('id', reference).maybeSingle(),
    ]);
    // only for a registration made in the last two hours that still waits for its payment, or an invitee who agreed
    if (!reg || reg.payment_status === 'paid') return fail(404, 'no such registration');
    const agreed = async () =>
      !!(await db.from('event_terms').select('agreed_at').eq('registration_id', reference).not('agreed_at', 'is', null).maybeSingle()).data;
    if (Date.now() - new Date(reg.created_at).getTime() > 2 * 3600 * 1000 && !(await agreed()))
      return fail(404, 'no such registration');
    // An event's registration pays its own tier's price, whatever the page sent: the database checked the tier (a
    // Members' price only for a Member's email), and the payment opens only once the prices are confirmed (on_sale)
    const { data: offer } = await db
      .from('event_offers')
      .select('amount, label, on_sale')
      .eq('course', reg.course)
      .eq('tier', reg.tier)
      .maybeSingle();
    if (offer && (!offer.on_sale || !(Number(offer.amount) > 0))) return fail(409, 'not open');
    if (!offer && !link) return fail(404, 'unknown link');
    // the event's name on the receipt and invoice, «Εορτασμός του Χειμερινού Ηλιοστασίου · Zoom · Δίδακτρα Αγάπης»
    const event = offer
      ? (await db.from('event_calendar').select('title').eq('course', reg.course).maybeSingle()).data?.title ?? reg.course
      : '';
    const sale = offer
      ? { recurring: false, promo: false, invoice: true }
      : { recurring: link!.recurring, promo: link!.promo, invoice: link!.invoice };

    // An event entered with a donation (New Year's Day; Maria, 31 December 2026: "the donation is mandatory after all ... it
    // only submits once there is a minimum donation of a euro"): the offer's amount is the least, the payer names the sum.
    // The registration's id goes with it, so stripe-webhook marks the place paid and its confirmation goes out.
    if (offer && reg.tier === 'donation') {
      const cents = Math.round(Number(body.donate) * 100);
      if (!(cents >= Number(offer.amount) * 100 && cents <= DONATION.max * 100)) return fail(400, 'amount');
      const session = await stripe('/checkout/sessions', {
        method: 'POST',
        form: {
          ...donationForm(cents, `Για τη συμμετοχή σας: ${event}`, `ΔΩΡΕΑ (donation) στην Ακαδημία ΑΘΕΝΟΑ, ${event}`),
          client_reference_id: reference,
          'metadata[course]': reg.course,
          'metadata[tier]': reg.tier,
          'payment_intent_data[metadata][course]': reg.course,
          customer_email: reg.email,
        },
      });
      return Response.json({ clientSecret: session.client_secret }, { headers });
    }

    const lang = reg.locale === 'en' ? 'en' : 'el';
    const form: Record<string, string> = {
      ui_mode: 'embedded',
      mode: sale.recurring ? 'subscription' : 'payment',
      'line_items[0][quantity]': '1',
      client_reference_id: reference,
      return_url: `${SITE}${lang === 'en' ? '/en' : ''}/payment/success/?pay=${sale.recurring ? 'monthly' : 'full'}&session_id={CHECKOUT_SESSION_ID}`,
      locale: lang,
      'automatic_tax[enabled]': 'true',
      billing_address_collection: 'auto',
      ...LOOK,
    };
    if (offer) {
      // tax included in the price, as the course links have it (Stripe, 16 December 2026)
      form['line_items[0][price_data][currency]'] = 'eur';
      form['line_items[0][price_data][unit_amount]'] = String(Math.round(Number(offer.amount) * 100));
      form['line_items[0][price_data][tax_behavior]'] = 'inclusive';
      form['line_items[0][price_data][product_data][name]'] = `${event} · ${offer.label}`;
      form['metadata[course]'] = reg.course;
      form['metadata[tier]'] = reg.tier;
      // the page thanks them itself, in place of the popup
      delete form.return_url;
      form.redirect_on_completion = 'never';
      // the simplest checkout: no Link sign-in code and no price in another currency (Maria, 18 December 2026:
      // "from stripe checkout can we disable this. i want the simplest ui because people that will pay are old")
      form['wallet_options[link][display]'] = 'never';
      form['adaptive_pricing[enabled]'] = 'false';
    } else {
      form['line_items[0][price]'] = link!.price;
      form['line_items[0][quantity]'] = String(link!.quantity);
      // which link it stands for, so the team's records still tell the course and tier (stripe-webhook, dashboard)
      form['metadata[payment_link]'] = link!.id;
    }
    if (reg.email) form.customer_email = reg.email;
    if (sale.promo) form.allow_promotion_codes = 'true';
    if (sale.recurring) {
      form['subscription_data[metadata][payment_link]'] = link!.id;
      form['subscription_data[metadata][course]'] = reg.course;
    } else {
      form.customer_creation = 'if_required';
      form.submit_type = 'book';
      if (sale.invoice) form['invoice_creation[enabled]'] = 'true';
    }
    const session = await stripe('/checkout/sessions', { method: 'POST', form });
    return Response.json({ clientSecret: session.client_secret }, { headers });
  } catch (e) {
    console.error('checkout-session', String(e));
    return fail(502, 'stripe');
  }
});
