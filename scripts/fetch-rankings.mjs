// Weekly Google rankings and search volumes for the keywords in seo/keywords.json,
// whether Google shows an AI Overview and cites fk-sd.de in it, whether Google AI Mode
// cites fk-sd.de for the same keyword (and which page), and every keyword fk-sd.de ranks
// for (DataForSEO Labs). Printed as JSON; used by .github/workflows/rankings.yml.
import { readFile } from 'node:fs/promises';

const login = process.env.DATAFORSEO_LOGIN;
const password = process.env.DATAFORSEO_PASSWORD;
if (!login || !password) {
  console.error('DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD must be set');
  process.exit(1);
}

const DOMAIN = 'fk-sd.de';
const LOCATION = 2276; // Germany
// Google has required a sign-in from results page 4 onwards since 2026-12-16, so DataForSEO
// returns at most 30 organic results per keyword (it does not bill pages it cannot fetch).
// Runs up to 2026-12-14 used depth 50. A position of null means "not in the top 30" (>30),
// not "lost": compare older runs only within the top 30 (scripts/seo-rows.mjs caps them).
const DEPTH = 30;
const isOwn = (domain) => domain === DOMAIN || Boolean(domain?.endsWith(`.${DOMAIN}`));
const auth = 'Basic ' + Buffer.from(`${login}:${password}`).toString('base64');
let cost = 0;

// Live SERP calls fail now and then with "Internal SE Server Error" (3 of 81 on 2026-11-02
// despite one retry). Three retries with growing pauses, and failed keywords get a second
// pass at the end of the run.
const WAITS = [5000, 20000, 60000];
async function call(path, body, attempt = 0) {
  try {
    return await request(path, body);
  } catch (err) {
    if (attempt >= WAITS.length) throw err;
    await new Promise((r) => setTimeout(r, WAITS[attempt]));
    return call(path, body, attempt + 1);
  }
}

// Since 2026-11 Google wraps organic links in its own redirects (google.com/url?q=… or
// google.com/goto?url=<opaque token>), so DataForSEO reports domain google.com for them
// (140 of 234 top-3 slots on 2026-11-02, almost all results on 2026-11-07). Readable
// redirects are unwrapped; for opaque ones the domain comes from the visible breadcrumb
// ("https://www.example.com › path"). Only links with no recoverable target, i.e. Google's
// own features, are dropped; positions are counted on the cleaned list.
const GOOGLE_HOST = /^(www\.)?google\.[a-z.]+$/;
const hostOf = (value) => {
  const m = String(value ?? '').trim().match(/^(?:https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i);
  return m ? m[1].toLowerCase() : '';
};
function cleanOrganic(item) {
  let url = item.url ?? '';
  let host = hostOf(url) || item.domain || '';
  if (!GOOGLE_HOST.test(host)) return item;
  try {
    const u = new URL(url);
    const target = u.searchParams.get('q') ?? u.searchParams.get('url');
    if (target && /^https?:\/\//.test(target)) return { ...item, url: target, domain: hostOf(target), resolved: 'redirect' };
  } catch {}
  const crumb = hostOf(item.breadcrumb);
  if (crumb && !GOOGLE_HOST.test(crumb)) {
    // Keep the breadcrumb path where it looks like real URL segments; Google also shows the
    // site name ("FK Solution Design › Blog") or cuts segments short ("freelanceproje...").
    const segments = String(item.breadcrumb).split('›').slice(1).map((p) => p.trim()).filter(Boolean);
    const cut = segments.findIndex((p) => !/^[\w.~%-]+$/.test(p) || /\.\.\.|…/.test(p));
    const path = (cut === -1 ? segments : segments.slice(0, cut)).join('/');
    return { ...item, url: `https://${crumb}/${path}`, domain: crumb, resolved: 'breadcrumb' };
  }
  // Some results carry no breadcrumb but name the site ("sortlist.de"); forum and video
  // results name the platform ("Reddit · r/salesforce", "YouTube · Salesforce Ben"). They
  // are real results and must keep their slot, or every position below them moves up.
  const name = String(item.website_name ?? '').split('·')[0].trim();
  const site = hostOf(name) || PLATFORMS[name.toLowerCase()] || '';
  if (site && !GOOGLE_HOST.test(site)) return { ...item, url: `https://${site}/`, domain: site, resolved: 'website_name' };
  if (name && item.title) return { ...item, url: '', domain: name.toLowerCase(), resolved: 'website_name' };
  return null;
}
const PLATFORMS = {
  reddit: 'www.reddit.com', youtube: 'www.youtube.com', linkedin: 'www.linkedin.com', facebook: 'www.facebook.com',
  medium: 'medium.com', instagram: 'www.instagram.com', tiktok: 'www.tiktok.com', x: 'x.com', quora: 'www.quora.com',
};
// The sources an AI Overview or AI Mode answer cites: the references and links of its
// elements. Since 2026-12-29 DataForSEO follows Google's goto redirects when asked
// (resolve_goto_urls, no extra cost), so `url` is the real page. Before that every source
// read google.com (AI Overview citations of fk-sd.de could not be counted from 2026-11 on).
// A link DataForSEO could not resolve keeps its google.com URL; it is counted in
// quality.gotoLeft and falls back to the reference's own `domain` field.
let gotoLeft = 0;
function aiSourceList(element) {
  const seen = new Map();
  for (const part of element?.items ?? []) {
    for (const ref of [...(part.references ?? []), ...(part.links ?? [])]) {
      const host = hostOf(ref?.url);
      const google = GOOGLE_HOST.test(host);
      if (google) gotoLeft++;
      const domain = (google ? hostOf(ref?.domain) || hostOf(ref?.source) : host).replace(/^www\./, '');
      if (!domain || GOOGLE_HOST.test(domain)) continue;
      const url = google ? null : ref.url;
      const key = url ?? domain;
      if (!seen.has(key)) seen.set(key, { url, domain });
    }
  }
  return [...seen.values()];
}
const summarise = (element) => {
  const sources = aiSourceList(element);
  const domains = [...new Set(sources.map((s) => s.domain))];
  return {
    domains,
    cited: domains.some((d) => isOwn(d)),
    citedUrls: [...new Set(sources.filter((s) => isOwn(s.domain) && s.url).map((s) => s.url))],
  };
};
const NAMES = /fk-sd\.de|FK Solution Design|Fabian Kramer/i;

const googleSamples = [];
const droppedSamples = [];
let googleDropped = 0;
let googleResolved = 0;

async function request(path, body) {
  const res = await fetch(`https://api.dataforseo.com/v3/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  const task = json.tasks?.[0];
  if (!res.ok || json.status_code !== 20000 || !task || task.status_code !== 20000) {
    throw new Error(`${path}: ${task?.status_message ?? json.status_message ?? res.status}`);
  }
  cost += task.cost ?? 0;
  return task.result ?? [];
}

const keywords = JSON.parse(await readFile(new URL('../seo/keywords.json', import.meta.url), 'utf8'));
const [account] = await call('appendix/user_data');
const balanceBefore = account?.money?.balance;
console.error(`DataForSEO login ok, balance ${balanceBefore} USD`);

const languages = {};
const ranked = {};
for (const lang of ['de', 'en']) {
  const list = keywords[lang] ?? [];
  const volumes = {};
  try {
    const rows = await call('keywords_data/google_ads/search_volume/live', [
      { keywords: list, location_code: LOCATION, language_code: lang },
    ]);
    for (const r of rows) volumes[r.keyword] = { volume: r.search_volume, cpc: r.cpc, competition: r.competition };
  } catch (err) {
    console.error(`search volume (${lang}) failed: ${err.message}`);
  }

  const rows = [];
  const serpRow = async (keyword) => {
    try {
      const [serp] = await call('serp/google/organic/live/advanced', [
        {
          keyword, location_code: LOCATION, language_code: lang, depth: DEPTH, load_async_ai_overview: true,
          // Off by default for Live organic tasks; adds a few seconds per call, no cost.
          resolve_goto_urls: true,
        },
      ]);
      const items = serp?.items ?? [];
      const rawOrganic = items.filter((i) => i.type === 'organic');
      const organic = rawOrganic.map(cleanOrganic).filter(Boolean);
      const dropped = rawOrganic.length - organic.length;
      for (const i of rawOrganic) {
        if (droppedSamples.length < 15 && !cleanOrganic(i)) {
          droppedSamples.push({ keyword, rank: i.rank_group, url: i.url?.slice(0, 80), title: i.title, breadcrumb: i.breadcrumb, websiteName: i.website_name });
        }
      }
      googleDropped += dropped;
      googleResolved += organic.filter((i) => i.resolved).length;
      const sample = rawOrganic.find((i) => GOOGLE_HOST.test(hostOf(i.url) || i.domain || ''));
      if (sample && googleSamples.length < 5) {
        googleSamples.push({
          keyword, rank: sample.rank_group, url: sample.url?.slice(0, 80), title: sample.title,
          breadcrumb: sample.breadcrumb, websiteName: sample.website_name, fields: Object.keys(sample),
        });
      }
      const index = organic.findIndex((i) => isOwn(i.domain));
      const hit = organic[index];
      const aiOverview = items.find((i) => i.type === 'ai_overview');
      const overview = summarise(aiOverview);
      const aiSources = overview.domains;
      const questions = items.filter((i) => i.type === 'people_also_ask').flatMap((i) => i.items ?? []);
      return {
        keyword,
        position: hit ? index + 1 : null,
        url: hit?.url ?? null,
        ...(volumes[keyword.toLowerCase()] ?? volumes[keyword] ?? {}),
        // The element can be present without content when no overview loaded.
        aiOverview: aiSources.length > 0 || Boolean(aiOverview?.markdown),
        aiCited: overview.cited,
        aiSources: aiSources.slice(0, 5),
        aiAllSources: aiSources,
        aiCitedUrls: overview.citedUrls,
        questions: questions.map((q) => q.title).filter(Boolean).slice(0, 4),
        top3: organic.slice(0, 3).map((i) => i.domain),
        ...(dropped ? { googleDropped: dropped } : {}),
      };
    } catch (err) {
      console.error(`serp "${keyword}" (${lang}) failed: ${err.message}`);
      return { keyword, error: err.message };
    }
  };
  // Google AI Mode for the same keyword (0.004 USD per call): does it cite fk-sd.de, which
  // page, and does it pick a page that is not in the organic top 30?
  const aiModeRow = async (keyword) => {
    try {
      const [serp] = await call('serp/google/ai_mode/live/advanced', [
        { keyword, location_code: LOCATION, language_code: lang, resolve_goto_urls: true },
      ]);
      const answer = (serp?.items ?? []).find((i) => i.type === 'ai_overview');
      if (!answer) return { shown: false, cited: false, mentioned: false, sources: [], allSources: [], citedUrls: [] };
      const s = summarise(answer);
      return {
        shown: true,
        cited: s.cited,
        mentioned: NAMES.test(answer.markdown ?? ''),
        sources: s.domains.slice(0, 5),
        allSources: s.domains,
        citedUrls: s.citedUrls,
      };
    } catch (err) {
      console.error(`ai mode "${keyword}" (${lang}) failed: ${err.message}`);
      return { error: err.message };
    }
  };
  // AI answers that cite fk-sd.de although it is not in the organic top 30 (e.g. the AI
  // Overview for "sfdx-hardis vs devops center" on 2026-12-29).
  const outside = (r) => {
    const { aiOutsideTop, aiModeOutsideTop, ...rest } = r;
    const notRanked = !r.error && r.position == null;
    return {
      ...rest,
      ...(notRanked && r.aiCited ? { aiOutsideTop: true } : {}),
      ...(notRanked && r.aiMode?.cited ? { aiModeOutsideTop: true } : {}),
    };
  };
  const fullRow = async (keyword) => {
    const [row, aiMode] = await Promise.all([serpRow(keyword), aiModeRow(keyword)]);
    return outside({ ...row, aiMode });
  };
  // Several keywords at a time from one queue: resolving the goto links adds up to 40 s per
  // call and a failing call waits up to 85 s between retries. Batches of 4 waited for their
  // slowest keyword and took 98 minutes on 2026-12-29; a pool of 8 workers keeps all busy.
  const WORKERS = 8;
  let next = 0;
  const worker = async () => {
    while (next < list.length) {
      const i = next++;
      rows[i] = await fullRow(list[i]);
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  // Second pass for keywords that failed even after the retries.
  for (const [i, row] of rows.entries()) {
    if (!row.error && !row.aiMode?.error) continue;
    await new Promise((r) => setTimeout(r, 30000));
    if (row.error) {
      const again = await serpRow(row.keyword);
      rows[i] = { ...again, aiMode: row.aiMode };
    }
    if (rows[i].aiMode?.error) rows[i].aiMode = await aiModeRow(row.keyword);
    rows[i] = outside(rows[i]);
  }
  languages[lang] = rows;

  // DataForSEO Labs only has German for location Germany.
  if (lang === 'de') try {
    const [labs] = await call('dataforseo_labs/google/ranked_keywords/live', [
      { target: DOMAIN, location_code: LOCATION, language_code: lang, item_types: ['organic'], limit: 200 },
    ]);
    ranked[lang] = (labs?.items ?? []).map((i) => ({
      keyword: i.keyword_data?.keyword,
      position: i.ranked_serp_element?.serp_item?.rank_group ?? null,
      volume: i.keyword_data?.keyword_info?.search_volume ?? null,
      url: i.ranked_serp_element?.serp_item?.url ?? null,
    }));
  } catch (err) {
    console.error(`ranked keywords (${lang}) failed: ${err.message}`);
  }
}

const failed = Object.values(languages).flat().filter((r) => r.error).map((r) => r.keyword);
const aiModeFailed = Object.values(languages).flat().filter((r) => r.aiMode?.error).map((r) => r.keyword);

// Share of voice: how many keywords cite each domain and each fk-sd.de page, per feature.
function citations(pick) {
  const rows = Object.values(languages).flat().map(pick).filter((x) => x && !x.error);
  const domains = new Map();
  const pages = new Map();
  for (const r of rows) {
    for (const d of r.domains) domains.set(d, (domains.get(d) ?? 0) + 1);
    for (const u of r.citedUrls) pages.set(u, (pages.get(u) ?? 0) + 1);
  }
  const sorted = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n);
  return { answers: rows.length, cited: rows.filter((r) => r.cited).length, domains: sorted(domains, 25), pages: sorted(pages, 50) };
}
const citationSummary = {
  aiOverview: citations((r) => (r.aiOverview ? { domains: r.aiAllSources ?? [], citedUrls: r.aiCitedUrls ?? [], cited: r.aiCited } : null)),
  aiMode: citations((r) => (r.aiMode?.shown ? { domains: r.aiMode.allSources, citedUrls: r.aiMode.citedUrls, cited: r.aiMode.cited } : null)),
};
// The full source lists were only needed for the counts above.
for (const r of Object.values(languages).flat()) {
  delete r.aiAllSources;
  if (r.aiMode) delete r.aiMode.allSources;
}
console.error(`google.com links resolved: ${googleResolved}, dropped: ${googleDropped}`);
for (const s of droppedSamples) console.error(`  dropped "${s.keyword}" #${s.rank}: ${s.url} | ${s.breadcrumb} | ${s.websiteName} (${s.title})`);
for (const s of googleSamples) console.error(`  e.g. "${s.keyword}" #${s.rank}: ${s.url} | ${s.breadcrumb} (${s.title})`);
console.error(`failed keywords: ${failed.length ? failed.join(', ') : 'none'}`);
console.error(`ai mode failed: ${aiModeFailed.length ? aiModeFailed.join(', ') : 'none'}; unresolved goto links: ${gotoLeft}`);
console.error(`AI Overview cites fk-sd.de for ${citationSummary.aiOverview.cited}/${citationSummary.aiOverview.answers}, AI Mode for ${citationSummary.aiMode.cited}/${citationSummary.aiMode.answers}`);
console.error(`cost of this run ${cost.toFixed(4)} USD`);
console.log(JSON.stringify({
  generatedAt: new Date().toISOString(),
  domain: DOMAIN,
  location: 'Germany',
  depth: DEPTH,
  // null position = not in the first DEPTH results; shown as ">30", never as a loss.
  notRanked: `>${DEPTH}`,
  balanceBefore,
  cost: Number(cost.toFixed(4)),
  // Data quality of this run: Google's own links removed from the organic list, and
  // keywords whose SERP could not be fetched. A run with failures is not comparable.
  quality: { googleResolved, googleDropped, googleSamples, droppedSamples, failed, aiModeFailed, gotoLeft },
  // Since 2026-12-29: AI Overview and AI Mode sources with the real target URLs.
  citations: citationSummary,
  ...languages,
  ranked,
}, null, 2));
