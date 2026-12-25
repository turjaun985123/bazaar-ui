/** BazaarUI showcase demo data loader and demo clock (seat 69).
 *
 * One fictional world: showcase/data/demo.json, fixed disclosed demo now
 * 2026-12-24T12:00:00+06:00 (Asia/Dhaka). Time-dependent demos run on the
 * demo clock (demo now plus elapsed session time), never on the visitor
 * wall clock disguised as fact. Reload restarts session elapsed; captions
 * must state deadlines are simulated and session-relative.
 *
 * Zero emoji, no external resources, no storage, no randomness.
 */

export const DEMO_NOW_ISO = '2026-12-24T12:00:00+06:00';
export const DEMO_NOW_MS = Date.parse(DEMO_NOW_ISO);

export const DISCLOSURE = Object.freeze({
  full: 'Demo data is fictional. Products, prices, and sellers are invented for demonstration; the components and their arithmetic are real.',
  short: 'Fictional demo data',
  liveShort: 'Live component. Demo data is fictional.',
  footer: 'Demo data on this page is fictional',
  illustration: 'Illustration',
  simulated: 'Simulated',
  demoClock:
    'Demo clock: 24 December 2026, 12:00 Asia/Dhaka, plus elapsed session time. Deadlines are simulated and session-relative on reload.',
});

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const key of Object.keys(value)) deepFreeze(value[key]);
    Object.freeze(value);
  }
  return value;
}

let cached = null;

/** Fetch and deep-freeze the demo dataset. Same-origin only.
 *  Pass a URL or fetch implementation in tests; defaults resolve
 *  data/demo.json relative to this module. */
export async function loadDemoData(options = {}) {
  if (cached && !options.fresh) return cached;
  const url = options.url || new URL('data/demo.json', import.meta.url);
  const doFetch = options.fetch || fetch;
  const res = await doFetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error('Demo data failed to load: ' + res.status);
  const data = deepFreeze(await res.json());
  if (data?.meta?.demoNow !== DEMO_NOW_ISO) {
    throw new Error('Demo data demoNow does not match the disclosed demo clock.');
  }
  cached = data;
  return data;
}

/** Index entities by id for O(1) scenario resolution. Pure; no mutation. */
export function indexDemoData(data) {
  const byId = new Map();
  const add = (rows) => {
    for (const row of rows || []) if (row && row.id) byId.set(row.id, row);
  };
  add(data.categories?.map((c) => ({ ...c, id: 'cat:' + c.key })));
  add(data.products);
  add(data.sellers);
  add(data.reviews);
  add(data.questions);
  add(data.vouchers);
  add(data.addresses);
  add(data.orders);
  add(data.notifications);
  add(data.scenarios);
  if (data.cart) byId.set(data.cart.id, data.cart);
  if (data.campaign) byId.set(data.campaign.id, data.campaign);
  if (data.trustClaim) byId.set(data.trustClaim.id, data.trustClaim);
  for (const product of data.products || []) {
    for (const combo of product.variants?.combinations || []) byId.set(combo.id, combo);
  }
  return Object.freeze({
    byId,
    get: (id) => byId.get(id) || null,
    product: (id) => byId.get(id) || null,
    seller: (id) => byId.get(id) || null,
    scenario: (id) => byId.get(id) || null,
  });
}

/** Resolve a coined manifest scenario id to its scenario record plus the
 *  demo entities it references. Returns null for an unknown id; a
 *  host-fixture scenario still resolves here, with resolution stating that
 *  the detail-page seat supplies the component-specific payload. */
export function resolveScenario(data, scenarioId) {
  const index = indexDemoData(data);
  const scenario = index.scenario(scenarioId);
  if (!scenario) return null;
  return Object.freeze({
    scenario,
    entities: Object.freeze(
      (scenario.entityRefs || []).map((id) => index.get(id)).filter(Boolean),
    ),
    unresolvedRefs: Object.freeze(
      (scenario.entityRefs || []).filter((id) => !index.get(id)),
    ),
  });
}

/** Demo clock: fixed demo now plus elapsed session time.
 *  `monotonic` is injectable for tests; it must return milliseconds and
 *  only move forward. The default is performance.now, never the wall clock. */
export function createDemoClock(options = {}) {
  const monotonic =
    options.monotonic ||
    (() => (typeof performance !== 'undefined' ? performance.now() : 0));
  const start = monotonic();
  const elapsedMs = () => Math.max(0, monotonic() - start);
  const nowMs = () => DEMO_NOW_MS + elapsedMs();
  return Object.freeze({
    demoNowIso: DEMO_NOW_ISO,
    elapsedMs,
    nowMs,
    now: () => new Date(nowMs()),
    /** Milliseconds from demo-clock now until an absolute demo instant. */
    untilMs: (iso) => Date.parse(iso) - nowMs(),
    /** Age in ms of a demo timestamp against the demo clock. */
    ageMs: (iso) => nowMs() - Date.parse(iso),
    caption: DISCLOSURE.demoClock,
  });
}

/** Derived rating summary from a five-count distribution. Percents use
 *  largest remainder and sum to 100 when total > 0. Average is capped at
 *  4.9 unless every verified review is five stars. */
export function ratingSummary(product) {
  const counts = product?.rating?.counts;
  if (!counts) return null;
  const stars = [5, 4, 3, 2, 1];
  const total = stars.reduce((sum, s) => sum + (counts[String(s)] || 0), 0);
  if (total === 0) return Object.freeze({ total: 0, average: null, percents: null });
  const weighted = stars.reduce((sum, s) => sum + s * (counts[String(s)] || 0), 0);
  let average = weighted / total;
  if (average > 4.9 && counts['5'] !== total) average = 4.9;
  const raw = stars.map((s) => ((counts[String(s)] || 0) * 100) / total);
  const percents = raw.map((v) => Math.floor(v));
  let remainder = 100 - percents.reduce((a, b) => a + b, 0);
  const order = raw
    .map((v, i) => [v - Math.floor(v), i])
    .sort((a, b) => b[0] - a[0]);
  for (let i = 0; remainder > 0; i += 1, remainder -= 1) percents[order[i][1]] += 1;
  return Object.freeze({
    total,
    average: Math.round(average * 10) / 10,
    percents: Object.freeze(
      Object.fromEntries(stars.map((s, i) => [String(s), percents[i]])),
    ),
  });
}

/** Floored percent only for a lowest-30d reference; null otherwise. */
export function referencePercent(product) {
  if (!product || product.referenceKind !== 'lowest-30d') return null;
  if (typeof product.pricePoisha !== 'number' || !product.referencePoisha) return null;
  if (product.referencePoisha <= product.pricePoisha) return null;
  return Math.floor(
    ((product.referencePoisha - product.pricePoisha) * 100) / product.referencePoisha,
  );
}
