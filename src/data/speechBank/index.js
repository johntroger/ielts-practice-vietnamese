/**
 * src/data/speechBank/index.js
 *
 * Lazy Sharded Expansion Loader for /speech (Speech & Oratory Teleprompter Studio).
 * Loads 45 expansion speeches from `/data/banks/speech_oratory/manifest.json` & `shard-*.json`
 * on demand so the initial JS bundle stays 0 KB heavier while scaling to 50+ speeches.
 */

let cachedManifest = null;
let manifestPromise = null;
const shardCache = new Map();
const shardPromiseCache = new Map();

export async function loadSpeechBankManifest() {
  if (cachedManifest) return cachedManifest;
  if (manifestPromise) return manifestPromise;

  manifestPromise = (async () => {
    try {
      const res = await fetch('/data/banks/speech_oratory/manifest.json', {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || !Array.isArray(data.items)) return null;
      cachedManifest = data;
      return data;
    } catch {
      return null;
    }
  })();

  return manifestPromise;
}

export async function loadSpeechBankShard(shardIndex) {
  if (shardCache.has(shardIndex)) return shardCache.get(shardIndex);
  if (shardPromiseCache.has(shardIndex)) return shardPromiseCache.get(shardIndex);

  const promise = (async () => {
    try {
      const res = await fetch(`/data/banks/speech_oratory/shard-${shardIndex}.json`, {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (Array.isArray(data)) {
        shardCache.set(shardIndex, data);
        return data;
      }
      return [];
    } catch {
      return [];
    }
  })();

  shardPromiseCache.set(shardIndex, promise);
  return promise;
}

export function buildSpeechExpansionPlaceholders(manifest) {
  if (!manifest || !Array.isArray(manifest.items)) return [];
  return manifest.items.map((item) => ({
    ...item,
    lines: [],
    _isShardPlaceholder: true
  }));
}
