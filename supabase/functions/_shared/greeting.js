// The greeting at the top of every email, «Αγαπητή Μαρία,» / «Αγαπητέ Γιώργο,» (Maria, 29 November 2026), for names
// written in Latin letters too (Maria, 10 December 2026, asked «Fix the «Αγαπητή/έ» for names written in Latin
// letters?»: "Yes, fix it"). One rule for the dashboard's previews (liveops.js) and for the functions that send
// (checkout-reminder/render.ts, admin-dispatch). The site's registration-confirmed uses a copy of this file, athenoa's
// supabase/functions/_shared/greeting.js: keep the two the same.
// A man's name ends in ς, or, in Latin letters, in -os, -is or -as, or is one of a few known (George, Angelo); it takes
// the vocative: -ος/-os → -ο, or -ε after more than two vowels (Γιώργο, Αλέξανδρε, Niko, Konstantine); -ας, -ης, -is,
// -as lose their ς (Κώστα, Γιάννη, Dimitri, Nikola). Every other name is a woman's, and so are a few that end like a
// man's (Άρτεμις, Ελπίς, Iris); -o is not a man's ending, as Iro, Froso, Despo are women. A name written all in
// capitals or all in small letters is written as a name (ΓΙΩΡΓΟΣ, maria); a Latin letter that looks Greek inside a
// Greek name is read as the Greek one (a Latin E in front of λσα); a double name (Άννα-Ανίλα) takes each part. Only no
// name keeps «Αγαπητή/έ φίλη/ε,».

const GREEK = /[Ͱ-Ͽἀ-῿]/;
const ALL_GREEK = /^[Ͱ-Ͽἀ-῿-]+$/;
const LOOKALIKE = {
  A: 'Α', B: 'Β', E: 'Ε', Z: 'Ζ', H: 'Η', I: 'Ι', K: 'Κ', M: 'Μ', N: 'Ν', O: 'Ο', P: 'Ρ', T: 'Τ', Y: 'Υ', X: 'Χ',
  a: 'α', e: 'ε', i: 'ι', k: 'κ', o: 'ο', p: 'ρ', u: 'υ', v: 'ν', x: 'χ',
};
// men's names in Latin letters that the endings do not tell
const LATIN_MEN = new Set(['george', 'michael', 'john', 'peter', 'paul', 'andrew', 'stephen', 'steven', 'mark', 'david',
  'daniel', 'philip', 'adam', 'ivan', 'vadim', 'angelo', 'mario', 'marco', 'antonio', 'paolo', 'leo']);
// women's names that end like a man's, written without accents
const WOMEN = new Set(['αρτεμις', 'ελπις', 'ιρις', 'θεμις', 'θετις', 'artemis', 'elpis', 'iris', 'doris', 'thetis']);

const bare = (w) => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const vowels = (w) => (bare(w).match(/[αεηιουωaeiouy]+/g) ?? []).length;
const asGreek = (w) => {
  if (!GREEK.test(w)) return w;
  const g = [...w].map((ch) => LOOKALIKE[ch] ?? ch).join('');
  return ALL_GREEK.test(g) ? g : w;
};
const proper = (w) => {
  const base = w === w.toUpperCase() || w === w.toLowerCase() ? w.toLowerCase() : w;
  return base.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('-');
};
const manly = (p) => !WOMEN.has(bare(p))
  && (GREEK.test(p) ? /ς$/.test(p) : /(os|is|as)$/i.test(p) || LATIN_MEN.has(bare(p)));
const vocative = (p) => {
  if (/(ος|os)$/i.test(p)) return vowels(p) <= 2 ? p.slice(0, -1) : p.slice(0, -2) + (GREEK.test(p) ? 'ε' : 'e');
  return /(ς|is|as)$/i.test(p) ? p.slice(0, -1) : p;
};

// No name known (some sign-ups hold their email where the name goes, Maria, 29 November 2026): greet without one
export const nameOf = (n) => ((n ?? '').includes('@') ? '' : (n ?? '').trim());

export function greekGreeting(raw) {
  const first = String(raw ?? '').trim().split(/\s+/)[0] ?? '';
  if (!first) return 'Αγαπητή/έ φίλη/ε,';
  const name = proper(asGreek(first));
  const parts = name.split('-');
  if (!manly(parts[0])) return `Αγαπητή ${name},`;
  return `Αγαπητέ ${parts.map((p) => (manly(p) ? vocative(p) : p)).join('-')},`;
}

export const greeting = (name, locale) =>
  locale === 'en' ? `Dear ${nameOf(name).split(/\s+/)[0] || 'friend'},` : greekGreeting(nameOf(name));
