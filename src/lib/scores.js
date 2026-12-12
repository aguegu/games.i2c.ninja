// Each game's best results, kept in this browser (localStorage), by game
// and a key of the game's own (a level, a mode).
const KEY = 'best';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

// the best for slug and key, or undefined
export const bestOf = (slug, key) => load()[slug]?.[key];

// keep value if it beats the best (lower: a time; higher: points); true if
// it did
export function offerBest(slug, key, value, { lower = true } = {}) {
  const all = load();
  const old = all[slug]?.[key];
  if (old !== undefined && (lower ? value >= old : value <= old)) return false;
  all[slug] = { ...all[slug], [key]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage blocked: the best lasts this visit
  }
  return true;
}
