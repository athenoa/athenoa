// One-off checks over Stripe, run by hand (Maria, 30 November 2026). POST { task: 'installments', apply }:
// every running subscription is checked against its `installments` number (_shared/installments.ts); with
// apply false nothing changes and the answer only says what would happen. Only the policy itself can be
// applied (end a plan that has had all its payments), so the address needs no secret of its own. The answer
// names subscriptions by the last characters of their id: no names, emails or amounts.
import { checkInstallments, stripe, type Verdict } from '../_shared/installments.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  let body: { task?: string; apply?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    return new Response('bad request', { status: 400 });
  }
  if (body.task !== 'installments') return new Response('unknown task', { status: 400 });
  const apply = body.apply === true;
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
