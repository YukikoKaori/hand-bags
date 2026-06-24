const IMAGE_FIELDS = [
  'uri',
  'image',
  'imageUrl',
  'images',
  'thumbnail',
  'photo',
  'picture',
  'img',
  'url',
];

const COLOR_FIELDS = ['color', 'colors', 'availableColors', 'variants', 'colour'];

const COLOR_MAP = {
  black: '#111111',
  white: '#FFFFFF',
  red: '#EF4444',
  blue: '#2563EB',
  brown: '#8B4513',
  beige: '#D8C3A5',
  pink: '#E95072',
  gray: '#9CA3AF',
  grey: '#9CA3AF',
  gold: '#D4AF37',
  silver: '#C0C0C0',
  cyan: '#06B6D4',
  vanilla: '#F3E5AB',
  acorn: '#8B5A2B',
  acciaio: '#A8A9AD',
  palladio: '#D1D5DB',
  edamame: '#7BA05B',
  sesame: '#D7C3A3',
  'light sesame': '#D7C3A3',
  'light blue': '#93C5FD',
};

const isValidHex = (value) => /^#([0-9A-F]{3}|[0-9A-F]{6})$/i.test(value);

const normalizeJomashopUrl = (url) => {
  if (!url.includes('/media/catalog/product/cache/')) {
    return url;
  }

  return url.replace(
    /\/media\/catalog\/product\/cache\/[^/]+\//,
    '/media/catalog/product/'
  );
};

const getImageCandidate = (value) => {
  if (!value) return null;

  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return value.map(getImageCandidate).find(Boolean) || null;
  }

  if (typeof value === 'object') {
    return (
      getImageCandidate(value.uri) ||
      getImageCandidate(value.url) ||
      getImageCandidate(value.imageUrl) ||
      getImageCandidate(value.src)
    );
  }

  return null;
};

export const normalizeImageUrl = (product) => {
  const rawUrl = IMAGE_FIELDS.map((field) => getImageCandidate(product?.[field]))
    .find((value) => typeof value === 'string' && value.length > 0);

  if (!rawUrl) return null;

  let normalizedUrl = rawUrl;

  if (normalizedUrl.startsWith('//')) {
    normalizedUrl = `https:${normalizedUrl}`;
  }

  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = normalizedUrl.startsWith('/')
      ? `https://6a3911fc64a2d8269223673b.mockapi.io${normalizedUrl}`
      : `https://${normalizedUrl}`;
  }

  return normalizeJomashopUrl(normalizedUrl);
};

const splitColorString = (value) => {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const getColorCandidate = (value) => {
  if (!value) return [];

  if (typeof value === 'string') {
    return value.includes(',') ? splitColorString(value) : [value.trim()];
  }

  if (Array.isArray(value)) {
    return value.flatMap(getColorCandidate);
  }

  if (typeof value === 'object') {
    return getColorCandidate(value.hex || value.value || value.name || value.color);
  }

  return [];
};

const toSwatchColor = (value) => {
  const label = String(value || '').trim();
  const normalizedLabel = label.toLowerCase();

  if (!label) {
    return null;
  }

  if (isValidHex(label)) {
    return { label, hex: label };
  }

  return {
    label,
    hex: COLOR_MAP[normalizedLabel] || '#DADADA',
  };
};

export const normalizeColors = (product) => {
  const rawColors = COLOR_FIELDS.flatMap((field) => getColorCandidate(product?.[field]));
  const uniqueColors = [];
  const seen = new Set();

  rawColors.forEach((color) => {
    const swatch = toSwatchColor(color);
    if (!swatch) return;

    const key = `${swatch.label}-${swatch.hex}`.toLowerCase();
    if (seen.has(key)) return;

    seen.add(key);
    uniqueColors.push(swatch);
  });

  return uniqueColors;
};
