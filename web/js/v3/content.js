import { nameFrom } from '../../../people/roster.mjs?v=1';

const CONTENT_URL = '../../../content/era1-slice-v1.json';
const MAP_URL = '../../../map/kallio-era1-2003-v1.json';
const NEWS_URL = '../../../content/market-news-v1.json';
const STREET_URL = '../../../content/street-events-v1.json';
const TALKS_URL = '../../../content/talks-v1.json';
const FACES_URL = '../../../art/v3/talk/talk.json';
const ART_URL = '../../../art/v3/manifest.json';
// Asset URLs are resolved by the BROWSER against the page, not against this
// module, so they need one more step out of `web/` than the fetches above.
// Promoting this build out of `legacy/` fixed the three JSON paths and left
// these three behind, and the only symptom was ~40 silent 404s: every unit
// drew its fallback and nothing threw. Same class of bug, twice, which is why
// v3-contract now asserts the prefix.
const ART_BASE = '../art/v3';

async function readJson(url) {
  const response = await fetch(new URL(url, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
  return response.json();
}

function flattenArt(manifest) {
  const byId = new Map();
  for (const group of manifest.assets) {
    if (group.file) byId.set(group.id, { ...group, url: `${ART_BASE}/${group.file}` });
    for (const member of group.members ?? []) {
      byId.set(member.id, {
        ...member,
        approval_status: group.approval_status,
        kind: group.kind,
        url: `${ART_BASE}/${member.file}${group.redrawn ? `?v=${group.redrawn}` : ''}`,   // the same name, drawn or cut again
      });
    }
    for (const frame of group.frames ?? []) {
      const frameId = `${group.id}:${frame.pose}`;
      byId.set(frameId, {
        ...frame,
        id: frameId,
        approval_status: group.approval_status,
        kind: group.kind,
        url: `${ART_BASE}/${frame.file}`,
      });
    }
  }
  return byId;
}

function indexContent(content, map, artManifest) {
  return {
    content,
    map,
    artManifest,
    encounters: new Map(content.encounters.map(item => [item.id, item])),
    missions: new Map(content.missions.map(item => [item.id, item])),
    battles: new Map(content.battles.map(item => [item.id, item])),
    // COMBAT.md §7.1 moved crew display names to generation (2026-08-27) and
    // the slice's six `crew-slot-*` records no longer carry `name` at all.
    // `unit.name.split(' ')` in the battle screen crashed on it — every unit
    // label read `crew.name`, which nothing since the data change had ever
    // populated. Backfilled here, once, at load, rather than in the template
    // that happened to be the first to dereference it: the same crash was
    // one render away in the ledger's crew list and the recruitment copy too.
    crew: new Map(content.crew.map(item => [item.id, { ...item, name: item.name ?? nameFrom(item.id) }])),
    offers: new Map(content.market_offers.map(item => [item.id, item])),
    equipment: new Map(content.equipment.map(item => [item.id, item])),
    news: new Map(content.news.map(item => [item.id, item])),
    anchors: new Map(map.anchors.map(item => [item.id, item])),
    sites: new Map(map.sites.map(item => [item.id, item])),
    art: flattenArt(artManifest),
  };
}

export async function loadGameData() {
  const [content, map, artManifest] = await Promise.all([
    readJson(CONTENT_URL),
    readJson(MAP_URL),
    readJson(ART_URL),
  ]);
  return indexContent(content, map, artManifest);
}

/** What moves a price in the city, and on which days (trade.js). Without it the
 *  prices still move by the day and the hour. */
export const loadMarketNews = () => readJson(NEWS_URL);
/** What is going on at a place when he walks in (street.js). Without the file, nothing is. */
export const loadStreet = () => readJson(STREET_URL);
/** What is said in the meetings (talk.js). Without it a meeting is its opening and its choices. */
export const loadTalks = () => readJson(TALKS_URL);
/** The drawn faces that say it, and where a piece of one is. */
export async function loadFaces() {
  const index = await readJson(FACES_URL), base = new URL(FACES_URL, import.meta.url);
  return { index, url: piece => new URL(`${piece}?v=${index.version}`, base).href };
}

/** A place to talk in that is alive (stage.js): the people who can stand in it, and where its pictures are. */
export const STAGES = 7;   // one up whenever a picture or a person of a live place changes under the same name
export async function loadStage(faces, version = STAGES) {
  const base = new URL(FACES_URL.replace(/talk\/[^/]*$/, ''), import.meta.url), url = piece => new URL(`${piece}?v=${version}`, base).href, people = {};
  await Promise.all(faces.map(async face => { const f = await fetch(url(`stages/people/${face}/figure.json`)).then(r => (r.ok ? r.json() : null)).catch(() => null); if (f) people[face] = f; }));
  return { people, url };
}

export function shortestPath(map, from, to) {
  if (from === to) return [from];
  const links = new Map(map.anchors.map(anchor => [anchor.id, []]));
  for (const edge of map.edges) {
    links.get(edge.from)?.push(edge.to);
    links.get(edge.to)?.push(edge.from);
  }
  const queue = [from];
  const previous = new Map([[from, null]]);
  while (queue.length) {
    const node = queue.shift();
    for (const next of links.get(node) ?? []) {
      if (previous.has(next)) continue;
      previous.set(next, node);
      if (next === to) {
        const path = [to];
        let cursor = node;
        while (cursor) {
          path.unshift(cursor);
          cursor = previous.get(cursor);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return [];
}

// A SECOND, SEPARATE instance of the same fix, one level shallower — this
// one is a DOCUMENT-relative path, not a module-relative one. It becomes an
// <img src="..."> in the DOM built by legacy/index.html, so it resolves
// against THAT file's own location (legacy/index.html), not against
// content.js — one directory to climb out of legacy/, not three.
export function assetUrl(data, id) {
  return data.art.get(id)?.url ?? '';
}
