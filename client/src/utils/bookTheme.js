const DEFAULT_THEME = {
  primary: '#38bdf8',
  secondary: '#818cf8',
  headerTint: '#e0f2fe',
  label: 'default.void',
};

const KEYWORD_THEMES = [
  { match: /dune|desert|arrakis|spice|sand/i, primary: '#f59e0b', secondary: '#b45309', label: 'arrakis.amber' },
  { match: /code|program|pragmatic|clean|algorithm|system|linux|hack|matrix/i, primary: '#10b981', secondary: '#06b6d4', label: 'terminal.emerald' },
  { match: /space|cosmos|star|galaxy|mars|orbit|quantum|physics|ai|robot/i, primary: '#6366f1', secondary: '#ec4899', label: 'cosmos.indigo' },
  { match: /war|blood|empire|dragon|fire|dark|shadow|gothic/i, primary: '#ef4444', secondary: '#f97316', label: 'lore.crimson' },
  { match: /ocean|sea|water|blue|earth|nature|forest|green/i, primary: '#14b8a6', secondary: '#3b82f6', label: 'biosphere.teal' },
  { match: /mind|psyche|think|habit|atomic|philosophy|stoic|zen/i, primary: '#a855f7', secondary: '#38bdf8', label: 'mind.violet' },
];

const themeCache = new Map();

function hslToHex(h, s, l) {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Blend a hex color toward white so header text stays luminous and legible
 * on the dark frosted surface.
 */
function lightenForText(hex, mix = 0.65) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return rgbToHex(r + (255 - r) * mix, g + (255 - g) * mix, b + (255 - b) * mix);
}

/**
 * Deterministic fallback theme based on book title, author, and summary.
 */
export function getCharacterTheme(book) {
  if (!book) return DEFAULT_THEME;

  const text = `${book.title || ''} ${book.author || ''} ${book.summary || ''}`;
  for (const preset of KEYWORD_THEMES) {
    if (preset.match.test(text)) {
      return {
        primary: preset.primary,
        secondary: preset.secondary,
        headerTint: lightenForText(preset.primary, 0.68),
        label: preset.label,
      };
    }
  }

  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  const h1 = hash % 360;
  const h2 = (h1 + 48) % 360;
  const primary = hslToHex(h1, 78, 60);
  return {
    primary,
    secondary: hslToHex(h2, 72, 54),
    headerTint: lightenForText(primary, 0.68),
    label: `hash.${(hash % 999).toString().padStart(3, '0')}`,
  };
}

/**
 * Extract dominant & secondary vibrant colors from an Open Library cover
 * via the same-origin `/api/books/cover-proxy` endpoint.
 */
export async function extractBookTheme(book) {
  if (!book) return DEFAULT_THEME;

  const cacheKey = `${book.id}:${book.cover_url || ''}:${book.title || ''}`;
  if (themeCache.has(cacheKey)) {
    return themeCache.get(cacheKey);
  }

  const fallback = getCharacterTheme(book);
  if (!book.cover_url || !book.cover_url.startsWith('https://covers.openlibrary.org/')) {
    themeCache.set(cacheKey, fallback);
    return fallback;
  }

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const proxyUrl = `/api/books/cover-proxy?url=${encodeURIComponent(book.cover_url)}`;

    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = proxyUrl;
    });

    const size = 24;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);

    const { data } = ctx.getImageData(0, 0, size, size);
    const rawBuckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a < 128) continue;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const brightness = (r + g + b) / 3;
      const saturation = max === 0 ? 0 : (max - min) / max;

      // Skip near-black, near-white, or washed-out gray pixels
      if (brightness < 28 || brightness > 235 || saturation < 0.22) continue;

      const key = `${Math.round(r / 32) * 32},${Math.round(g / 32) * 32},${Math.round(b / 32) * 32}`;
      const prev = rawBuckets.get(key) || { n: 0, score: 0, r: 0, g: 0, b: 0 };
      prev.n += 1;
      prev.score += 1 + saturation * 2;
      prev.r += r;
      prev.g += g;
      prev.b += b;
      rawBuckets.set(key, prev);
    }

    if (rawBuckets.size === 0) {
      themeCache.set(cacheKey, fallback);
      return fallback;
    }

    const ranked = [...rawBuckets.values()].sort((a, b) => b.score - a.score);
    const primaryBucket = ranked[0];
    const secondaryBucket = ranked[1] || primaryBucket;

    const primaryHex = rgbToHex(
      primaryBucket.r / primaryBucket.n,
      primaryBucket.g / primaryBucket.n,
      primaryBucket.b / primaryBucket.n
    );
    const result = {
      primary: primaryHex,
      secondary: rgbToHex(
        secondaryBucket.r / secondaryBucket.n,
        secondaryBucket.g / secondaryBucket.n,
        secondaryBucket.b / secondaryBucket.n
      ),
      headerTint: lightenForText(primaryHex, 0.68),
      label: 'cover.palette',
    };

    themeCache.set(cacheKey, result);
    return result;
  } catch {
    themeCache.set(cacheKey, fallback);
    return fallback;
  }
}
