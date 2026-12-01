// One-off checks over Stripe, run by hand (Maria, 30 November 2026). POST { task: 'installments', apply }:
// every running subscription is checked against its `installments` number (_shared/installments.ts); with
// apply false nothing changes and the answer only says what would happen. Only the policy itself can be
// applied (end a plan that has had all its payments), so the address needs no secret of its own. The answer
// names subscriptions by the last characters of their id: no names, emails or amounts.
// POST { task: 'thin', apply }: the 15 checkouts of 24 to 26 November that reached us only as "thin" events (no
// payer, amount or registration). Stripe cannot send them again (the thin destination is deleted), so each is
// read from Stripe here: logged in stripe_events with what it holds, and its registration marked paid if it
// still waits, exactly as the webhook would have done (its confirmation email then follows by itself).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import { checkInstallments, stripe, type Verdict } from '../_shared/installments.ts';

// POST { task: 'links' }: what each active Payment Link sells and asks for (read only), so the payment popup on
// the site can ask the same (Maria, 1 December 2026). Prices and settings only, nothing about any customer.
async function describeLinks(): Promise<Response> {
  try {
    const out = [];
    let after = '';
    for (;;) {
      const page = await stripe(`/payment_links?active=true&limit=100${after ? `&starting_after=${after}` : ''}`);
      for (const l of page.data) {
        const items = await stripe(`/payment_links/${l.id}/line_items?limit=10&expand[]=data.price.product`);
        out.push({
          url: l.url,
          id: l.id,
          items: items.data.map((i: Record<string, any>) => ({
            price: i.price?.id,
            product: i.price?.product?.name,
            amount: i.price?.unit_amount,
            currency: i.price?.currency,
            interval: i.price?.recurring?.interval ?? null,
            installments: i.price?.metadata?.installments ?? null,
            quantity: i.quantity,
            adjustable: !!i.adjustable_quantity?.enabled,
          })),
          allow_promotion_codes: l.allow_promotion_codes,
          billing_address_collection: l.billing_address_collection,
          phone: l.phone_number_collection?.enabled,
          custom_fields: (l.custom_fields ?? []).map((f: Record<string, any>) => ({ key: f.key, type: f.type, label: f.label?.custom, optional: f.optional })),
          custom_text: l.custom_text,
          automatic_tax: l.automatic_tax?.enabled,
          tax_id_collection: l.tax_id_collection?.enabled,
          consent_collection: l.consent_collection,
          customer_creation: l.customer_creation,
          submit_type: l.submit_type,
          after_completion: l.after_completion,
          invoice_creation: l.invoice_creation?.enabled,
          payment_method_types: l.payment_method_types,
          payment_method_collection: l.payment_method_collection,
          subscription_data: l.subscription_data,
          metadata: l.metadata,
          locale: l.locale ?? null,
        });
      }
      if (!page.has_more) break;
      after = page.data[page.data.length - 1].id;
    }
    return Response.json({ links: out });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}

async function recoverThin(apply: boolean): Promise<Response> {
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: thin, error } = await db
      .from('stripe_events')
      .select('session_id')
      .eq('outcome', 'thin event, ignored')
      .eq('type', 'v1.checkout.session.completed');
    if (error) throw new Error(error.message);
    const ids = [...new Set((thin ?? []).map((r) => r.session_id).filter((v): v is string => typeof v === 'string'))];
    const report = [];
    for (const sid of ids) {
      const s = await stripe(`/checkout/sessions/${sid}`);
      const ref = String(s.client_reference_id ?? '');
      const isRegistration = /^[0-9a-f-]{36}$/i.test(ref);
      const paid = s.payment_status === 'paid' || s.payment_status === 'no_payment_required';
      const { data: reg } = isRegistration
        ? await db.from('registrations').select('payment_status').eq('id', ref).maybeSingle()
        : { data: null };
      const action = !paid ? 'not paid'
        : !isRegistration ? 'no registration'
        : !reg ? 'registration not found'
        : reg.payment_status === 'paid' ? 'already paid'
        : 'mark paid';
      if (apply) {
        const who = (s.customer_details ?? {}) as Record<string, unknown>;
        const created = typeof s.created === 'number' ? new Date(s.created * 1000).toISOString() : null;
        if (action === 'mark paid') {
          await db
            .from('registrations')
            .update({
              payment_status: 'paid',
              stripe_session_id: s.id,
              stripe_customer_email: who.email ?? null,
              payment_updated_at: new Date().toISOString(),
              paid_at: created ?? new Date().toISOString(),
              amount_paid: typeof s.amount_total === 'number' ? s.amount_total / 100 : null,
              currency: s.currency ?? null,
            })
            .eq('id', ref)
            .neq('payment_status', 'paid');
        }
        await db.from('stripe_events').upsert(
          {
            id: `recovered_${s.id}`,
            type: 'checkout.session.completed',
            stripe_created: created,
            session_id: s.id,
            client_reference_id: s.client_reference_id ?? null,
            payment_link: s.payment_link ?? null,
            mode: s.mode ?? null,
            payment_status: s.payment_status ?? null,
            amount: typeof s.amount_total === 'number' ? s.amount_total / 100 : null,
            currency: s.currency ?? null,
            email: who.email ?? null,
            name: who.name ?? null,
            phone: who.phone ?? null,
            matched_registration: action === 'mark paid' || action === 'already paid' ? ref : null,
            subscription_id: typeof s.subscription === 'string' ? s.subscription : null,
            outcome: action === 'mark paid' ? 'paid' : action === 'already paid' ? 'paid (recovered, already marked)' : action,
          },
          { onConflict: 'id', ignoreDuplicates: true },
        );
      }
      report.push({ session: `…${sid.slice(-6)}`, mode: s.mode, action });
    }
    const counts: Record<string, number> = {};
    for (const r of report) counts[r.action] = (counts[r.action] ?? 0) + 1;
    return Response.json({ applied: apply, counts, sessions: report });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  let body: { task?: string; apply?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    return new Response('bad request', { status: 400 });
  }
  const apply = body.apply === true;
  if (body.task === 'thin') return await recoverThin(apply);
  if (body.task === 'links') return await describeLinks();
  if (body.task !== 'installments') return new Response('unknown task', { status: 400 });
  try {
    const results: Verdict[] = [];
    let after = '';
    for (;;) {
      const page = await stripe(`/subscriptions?status=all&limit=100${after ? `&starting_after=${after}` : ''}`);
      for (const sub of page.data) {
        if (!['active', 'trialing', 'past_due'].includes(sub.status)) continue;
        results.push(await checkInstallments(sub.id, apply));
      }
      if (!page.has_more) break;
      after = page.data[page.data.length - 1].id;
    }
    const counts: Record<string, number> = {};
    for (const r of results) counts[r.action] = (counts[r.action] ?? 0) + 1;
    return Response.json({
      applied: apply,
      counts,
      subscriptions: results.map((r) => ({ ...r, subscription: `…${r.subscription.slice(-6)}` })),
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
});
