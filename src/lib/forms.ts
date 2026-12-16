// Where the site's forms are kept (Maria, 22 November 2026): a Supabase project of our own, "athenoa"
// (ref czfcjxzngedjjskybvos, Frankfurt), until the Academy's own systems are tidied. Two tables, waitlist
// and registrations; the rows are read in the Supabase dashboard.
// The key below is the project's PUBLISHABLE key, made to be shipped in a web page: the database lets it
// add rows to those two tables and nothing else (no reading, changing or deleting; see the policies there).
// Since 16 December 2026 it may also read the events' prices (event_offers) and ask is_member_email, for the
// Winter Solstice's form (pages/iliostasio.astro).
const URL = 'https://czfcjxzngedjjskybvos.supabase.co/rest/v1';
const KEY = 'sb_publishable_UsD5ub8WtH_XAnwxU0OrtA_HIjD5H2C';

export type Table = 'waitlist' | 'registrations' | 'newsletter';

/** Adds one row. Resolves when it is stored; rejects with the server's message otherwise. */
export async function addRow(table: Table, row: Record<string, unknown>): Promise<void> {
  const response = await fetch(`${URL}/${table}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
  // 409: the address is already on the list (newsletter), which is as good as a new sign-up
  if (!response.ok && response.status !== 409) throw new Error(`${response.status} ${await response.text()}`);
}

/** Reads rows: `path` is a table and its query, e.g. `event_offers?select=course,amount`. Rejects on an error. */
export async function getRows<T = Record<string, unknown>>(path: string): Promise<T[]> {
  const response = await fetch(`${URL}/${path}`, { headers: { apikey: KEY } });
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
}

/** Asks a database function (e.g. is_member_email) and resolves with its answer. Rejects on an error. */
export async function rpc<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${URL}/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
}
