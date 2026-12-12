// The games, read from their folders (index.js gives the site its list): src/games/<slug>/meta.js describes a
// game, src/games/<slug>/GameScreen.vue plays it. Adding a folder adds the game:
// its card on the home page and its page at /<slug>. A folder whose name
// starts with _ (a game not ready) gets a page but no card.
//
// meta.js's default export: { name, note, order, controls }
//   name      the game's title
//   note      one line on the home page's card
//   order     the home page's order, low first
//   controls  what it's played with: ['tilt'] (a sensor, or the arrow keys)

const SLUG = /^_?[a-z0-9]+(-[a-z0-9]+)*$/;
const CONTROLS = ['tilt'];

// the games from import.meta.glob's modules: { './<slug>/meta.js': module },
// checked, sorted by order then name; hidden ones (_slug) marked
export function readGames(modules) {
  return Object.entries(modules).map(([path, mod]) => {
    const slug = path.match(/^\.\/([^/]+)\/meta\.js$/)?.[1];
    if (!slug || !SLUG.test(slug)) throw new Error(`${path}: a game's folder is its slug, lowercase words joined by -`);
    const meta = mod.default ?? mod;
    for (const key of ['name', 'note']) {
      if (typeof meta[key] !== 'string' || !meta[key]) throw new Error(`${path}: no ${key}`);
    }
    if (!Number.isFinite(meta.order)) throw new Error(`${path}: no order`);
    const controls = meta.controls ?? [];
    const unknown = controls.filter((c) => !CONTROLS.includes(c));
    if (!controls.length || unknown.length) throw new Error(`${path}: controls ${JSON.stringify(controls)}, from ${CONTROLS.join(', ')}`);
    return { slug, to: `/${slug}`, hidden: slug.startsWith('_'), ...meta, controls };
  }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
