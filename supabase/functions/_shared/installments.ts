// Monthly plans that stop on their own (Maria, 30 November 2026): a course is 8 monthly payments, membership 12,
// but Stripe runs them as open-ended subscriptions. The number sits in Stripe as metadata `installments`: on the
// subscription when a student agreed to something else, otherwise on its price. After every paid instalment we
// count the subscription's paid invoices; once they reach the number, Stripe is told to end the plan when the
// month just paid for is over (cancel_at_period_end), so there is never one payment too many. Counting real
// payments, not months, keeps a late or retried payment from throwing it off.
// Needs STRIPE_SECRET_KEY: a restricted key with Subscriptions: Write and Invoices: Read (set by Maria).

const API = 'https://api.stripe.com/v1';

export async function stripe(path: string, init: { method?: string; form?: Record<string, string> } = {}) {
  const key = Deno.env.get('STRIPE_SECRET_KEY');
  if (!key) throw new Error('STRIPE_SECRET_KEY missing');
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${key}`,
      ...(init.form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: init.form ? new URLSearchParams(init.form) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`stripe ${path}: ${res.status} ${data?.error?.message ?? ''}`);
  return data;
}

export type Verdict = {
  subscription: string;
  installments: number | null;
  paid: number;
  action: 'ends after this month' | 'already ending' | 'continues' | 'no installments set' | 'not active';
};

// What to do with one subscription; `apply` false only reports (a dry run)
export async function checkInstallments(subscriptionId: string, apply: boolean): Promise<Verdict> {
  const sub = await stripe(`/subscriptions/${subscriptionId}?expand[]=items.data.price`);
  const fromPrice = sub.items?.data?.[0]?.price?.metadata?.installments;
  const n = Number.parseInt(sub.metadata?.installments ?? fromPrice ?? '', 10);
  const installments = Number.isFinite(n) && n > 0 ? n : null;
  const verdict = (paid: number, action: Verdict['action']): Verdict => ({ subscription: subscriptionId, installments, paid, action });
  if (!['active', 'trialing', 'past_due'].includes(sub.status)) return verdict(0, 'not active');
  if (!installments) return verdict(0, 'no installments set');

  let paid = 0;
  let after = '';
  for (;;) {
    const page = await stripe(`/invoices?subscription=${subscriptionId}&status=paid&limit=100${after ? `&starting_after=${after}` : ''}`);
    paid += page.data.length;
    if (!page.has_more) break;
    after = page.data[page.data.length - 1].id;
  }
  if (paid < installments) return verdict(paid, 'continues');
  if (sub.cancel_at_period_end || sub.cancel_at) return verdict(paid, 'already ending');
  if (apply) await stripe(`/subscriptions/${subscriptionId}`, { method: 'POST', form: { cancel_at_period_end: 'true' } });
  return verdict(paid, 'ends after this month');
}
