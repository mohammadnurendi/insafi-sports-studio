// Storage is injected; localStorage can fail in private/locked contexts.
const clean = values => [...new Set(Array.isArray(values) ? values.filter(x => typeof x === "string" && x.length > 0 && x.length <= 160) : [])];
export function createFavoritesStore(storage, key = "insafi:favorites:v1") {
  let ids = [];
  const listeners = new Set();
  try { ids = clean(JSON.parse(storage?.getItem(key) ?? "[]")); } catch { ids = []; }
  function save(next) {
    ids = clean(next);
    try { storage?.setItem(key, JSON.stringify(ids)); } catch { /* In-memory behavior stays usable. */ }
    for (const listener of listeners) listener([...ids]);
    return [...ids];
  }
  return {
    get: () => [...ids],
    has: id => ids.includes(id),
    toggle(id) { if (typeof id !== "string" || !id) return [...ids]; return save(ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]); },
    remove: id => save(ids.filter(x => x !== id)),
    clear: () => save([]),
    // Call only AFTER full catalogue data loads, not while a paginated page is loading.
    reconcile: available => { const allow = new Set(available); return save(ids.filter(id => allow.has(id))); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  };
}

