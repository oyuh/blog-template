/*! ascii-sky by unvalley, MIT. Source: da8fd8a6a3681e16b902997301a8f038203a1f10. See public/licenses/ascii-sky.txt. */
// The resize guard waits for at least two cells before allocating the canvas buffers.

// cells.ts
var range = (n) => Array.from({ length: n }, (_, i) => i);
var span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
var once = (make) => {
  const kept = { value: void 0 };
  return () => {
    kept.value ??= make();
    return kept.value;
  };
};
var BYTE_MAX = 255;
var RGB = 3;
var RGBA = 4;
var ALPHA = 3;
var CENTRE = 0.5;
var TAU = 2 * Math.PI;
var UINT32_RANGE = 4294967296;
var rounded = (x) => x + CENTRE | 0;
var LOWBIAS32 = {
  firstShift: 16,
  firstMultiplier: 2146121005,
  secondShift: 15,
  secondMultiplier: 2221713035,
  lastShift: 16
};
var mix = (n) => {
  const a = Math.imul(n ^ n >>> LOWBIAS32.firstShift, LOWBIAS32.firstMultiplier);
  const b = Math.imul(a ^ a >>> LOWBIAS32.secondShift, LOWBIAS32.secondMultiplier);
  return b ^ b >>> LOWBIAS32.lastShift;
};
var hash = (x, y, seed) => (mix(mix(mix(seed) ^ y) ^ x) >>> 0) / UINT32_RANGE;
var wrap = (x, n) => {
  const w = x - Math.floor(x / n) * n;
  if (w < 0) {
    return w + n;
  }
  return w >= n ? w - n : w;
};
var HERMITE = { square: 3, cube: 2 };
var smoothstep = (from, to, t) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (HERMITE.square - HERMITE.cube * x);
};
var toByte = (x) => Math.min(BYTE_MAX, Math.max(0, x)) | 0;
var hex = (colour) => {
  const channel = (i) => {
    const at = 1 + i * 2;
    return Number.parseInt(colour.slice(at, at + 2), 16);
  };
  return [channel(0), channel(1), channel(2)];
};
var SRGB = {
  linearBelow: 0.04045,
  encodedBelow: 31308e-7,
  linearSlope: 12.92,
  offset: 0.055,
  scale: 1.055,
  gamma: 2.4
};
var toLinear = (v) => {
  const c = v / BYTE_MAX;
  return c <= SRGB.linearBelow ? c / SRGB.linearSlope : ((c + SRGB.offset) / SRGB.scale) ** SRGB.gamma;
};
var fromLinear = (v) => {
  const c = v <= SRGB.encodedBelow ? SRGB.linearSlope * v : SRGB.scale * Math.max(0, v) ** (1 / SRGB.gamma) - SRGB.offset;
  return Math.max(0, Math.min(BYTE_MAX, Math.round(c * BYTE_MAX)));
};
var LMS_FROM_LINEAR = {
  l: { r: 0.4122214708, g: 0.5363325363, b: 0.0514459929 },
  m: { r: 0.2119034982, g: 0.6806995451, b: 0.1073969566 },
  s: { r: 0.0883024619, g: 0.2817188376, b: 0.6299787005 }
};
var OKLAB_FROM_LMS = {
  lightness: { l: 0.2104542553, m: 0.793617785, s: -0.0040720468 },
  a: { l: 1.9779984951, m: -2.428592205, s: 0.4505937099 },
  b: { l: 0.0259040371, m: 0.7827717662, s: -0.808675766 }
};
var LMS_FROM_OKLAB = {
  l: { a: 0.3963377774, b: 0.2158037573 },
  m: { a: -0.1055613458, b: -0.0638541728 },
  s: { a: -0.0894841775, b: -1.291485548 }
};
var LINEAR_FROM_LMS = {
  r: { l: 4.0767416621, m: -3.3077115913, s: 0.2309699292 },
  g: { l: -1.2684380046, m: 2.6097574011, s: -0.3413193965 },
  b: { l: -0.0041960863, m: -0.7034186147, s: 1.707614701 }
};
var CUBE = 3;
var oklab = (r, g, b) => {
  const linear = [toLinear(r), toLinear(g), toLinear(b)];
  const cone = (row) => Math.cbrt(row.r * linear[0] + row.g * linear[1] + row.b * linear[2]);
  const l = cone(LMS_FROM_LINEAR.l);
  const m = cone(LMS_FROM_LINEAR.m);
  const s = cone(LMS_FROM_LINEAR.s);
  const axis = (row) => row.l * l + row.m * m + row.s * s;
  return [axis(OKLAB_FROM_LMS.lightness), axis(OKLAB_FROM_LMS.a), axis(OKLAB_FROM_LMS.b)];
};
var fromOklab = (lightness, a, b) => {
  const cone = (row) => (lightness + row.a * a + row.b * b) ** CUBE;
  const l = cone(LMS_FROM_OKLAB.l);
  const m = cone(LMS_FROM_OKLAB.m);
  const s = cone(LMS_FROM_OKLAB.s);
  const channel = (row) => fromLinear(row.l * l + row.m * m + row.s * s);
  return [channel(LINEAR_FROM_LMS.r), channel(LINEAR_FROM_LMS.g), channel(LINEAR_FROM_LMS.b)];
};
var SKY_RAMP = ".:+*ox%#@";
var GLYPHS = [
  .../* @__PURE__ */ new Set([...SKY_RAMP.split(""), ..."-_'`,;~()8|/\\".split("")])
];
var glyphOf = (g) => GLYPHS.indexOf(g);
var codes = (glyphs) => glyphs.split("").map(glyphOf);
var EDGE_GLYPHS = ".,'`-_~():;";
var EDGE = codes(EDGE_GLYPHS);
var CURLY_GLYPHS = "~()";
var CURLY_COST = 0.06;
var EDGE_COST = EDGE_GLYPHS.split("").map((g) => CURLY_GLYPHS.includes(g) ? CURLY_COST : 0);
var REGION_COLUMNS = { left: 0.27, right: 0.73 };
var REGION_ROWS = { top: 0.2, middle: 0.5, bottom: 0.8 };
var REGIONS = [REGION_ROWS.top, REGION_ROWS.middle, REGION_ROWS.bottom].flatMap((y) => [
  { x: REGION_COLUMNS.left, y },
  { x: REGION_COLUMNS.right, y }
]);
var REGION_COUNT = REGIONS.length;
var REGION_RADIUS = 0.24;
var LAST_REGION = REGION_COUNT - 1;
var measureGlyph = (alpha, width, height) => {
  const radius = REGION_RADIUS * width;
  return Float32Array.from(REGIONS, (region) => {
    const cx = region.x * width;
    const cy = region.y * height;
    const xs = span(Math.floor(cx - radius), Math.ceil(cx + radius));
    const disc = span(Math.floor(cy - radius), Math.ceil(cy + radius)).flatMap(
      (y) => xs.filter((x) => (x + CENTRE - cx) ** 2 + (y + CENTRE - cy) ** 2 <= radius * radius).map((x) => ({ x, y }))
    );
    const isInside = ({ x, y }) => x >= 0 && y >= 0 && x < width && y < height;
    const ink = disc.reduce(
      (total, pixel) => isInside(pixel) ? total + alpha[pixel.y * width + pixel.x] / BYTE_MAX : total,
      0
    );
    return disc.length > 0 ? ink / disc.length : 0;
  });
};
var normaliseShapes = (measured) => {
  const most = REGIONS.map((_, k) => measured.reduce((m, shape) => Math.max(m, shape[k]), 0));
  return Float32Array.from(
    measured.flatMap((shape) => Array.from(shape, (v, k) => most[k] ? v / most[k] : 0))
  );
};
var CLOUD_SHADE = 0;
var CLOUD_COVER = 1;
var LAYER_SCALE = 2;
var palette = (...colours) => colours.map(hex);
var THEMES = {
  light: {
    inside: codes(" .:;o8%@"),
    tile: palette("#ffffff", "#f5f8fc", "#ebf1f8", "#dfe8f2"),
    glyph: palette("#b8cee0", "#a0bbd3", "#8aa8c6", "#7496b9"),
    edge: palette("#b8cee0", "#a0bbd3", "#8aa8c6", "#7496b9"),
    wash: { thin: 0.2, dense: 0.5 },
    smallestCloud: 0,
    clouds: true,
    farClouds: true
  },
  dark: {
    inside: codes(" .:;o8%#@"),
    tile: palette("#ffffff", "#e6edf8", "#bccbe4", "#8a9fc6"),
    glyph: palette("#c6d4ea", "#aebfdc", "#8ea3c8", "#6d83ad"),
    edge: palette("#ffffff", "#e6edf8", "#bccbe4", "#8a9fc6"),
    wash: { thin: 0.18, dense: 0.42 },
    smallestCloud: 0,
    clouds: false,
    farClouds: false
  },
  sunset: {
    inside: codes(" .:;o8%@"),
    tile: palette("#ffeedd", "#ffd8c8", "#f9bfd2", "#e3a6d6"),
    glyph: palette("#ff9a68", "#f87a96", "#d064b0", "#985cc4"),
    edge: palette("#ff9a68", "#f87a96", "#d064b0", "#985cc4"),
    wash: { thin: 0.3, dense: 0.6 },
    smallestCloud: 6e3,
    clouds: true,
    farClouds: false
  }
};
var SUNSET_STOPS = [
  { at: 0, colour: "#5a4cc2" },
  { at: 100, colour: "#9551c6" },
  { at: 180, colour: "#df4f9d" },
  { at: 260, colour: "#ff6a63" },
  { at: 340, colour: "#ff9148" },
  { at: 440, colour: "#ffbb4a" }
];
var SUNSET_LAB = SUNSET_STOPS.map(({ at, colour }) => ({ at, lab: oklab(...hex(colour)) }));
var SUNSET_DEPTH = 0.1;
var sunsetAt = (y) => {
  const [first] = SUNSET_LAB;
  const last = SUNSET_LAB.at(-1) ?? first;
  if (y <= first.at) {
    return first.lab;
  }
  if (y >= last.at) {
    return last.lab;
  }
  const next = SUNSET_LAB.findIndex(({ at }) => at >= y);
  const above = SUNSET_LAB[next - 1];
  const below = SUNSET_LAB[next];
  const t = (y - above.at) / (below.at - above.at);
  const [a, b] = [above.lab, below.lab];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
var sunsetColours = (columns, rows, cellHeight, text) => {
  const written = text.split("\n");
  const lines = range(rows).map((r) => written[r] ?? "");
  const shades = range(rows).map((r) => {
    const [lightness, a, b] = sunsetAt((r + CENTRE) * cellHeight);
    return SKY_RAMP.split("").map(
      (_, g) => fromOklab(lightness + SUNSET_DEPTH * (CENTRE - g / (SKY_RAMP.length - 1)), a, b)
    );
  });
  return Uint8ClampedArray.from({ length: columns * rows * RGBA }, (_, i) => {
    const channel = i % RGBA;
    const k = (i - channel) / RGBA;
    const c = k % columns;
    const r = (k - c) / columns;
    const glyph = lines[r][c] ?? ".";
    return channel === ALPHA ? BYTE_MAX : shades[r][Math.max(0, SKY_RAMP.indexOf(glyph))][channel];
  });
};
var SUNSET_STOP_LIST = SUNSET_STOPS.map(({ at, colour }) => `${colour} ${at}px`).join(", ");
var bigClouds = (layer2, smallest) => {
  const { pixels, width, height } = layer2;
  const out = new Uint8ClampedArray(pixels);
  const seen = new Uint8Array(width * height);
  const isCloud = (i) => pixels[i * RGBA + CLOUD_COVER] > 0;
  const besides = (i) => {
    const x = i % width;
    const y = (i - x) / width;
    return [
      y * width + (x + 1 === width ? 0 : x + 1),
      y * width + (x === 0 ? width - 1 : x - 1),
      y > 0 ? i - width : -1,
      y + 1 < height ? i + width : -1
    ];
  };
  const cloudFrom = (start) => {
    const cloud = [start];
    seen[start] = 1;
    for (const i of cloud) {
      for (const j of besides(i)) {
        if (j < 0 || seen[j] !== 0 || !isCloud(j)) {
          continue;
        }
        seen[j] = 1;
        cloud.push(j);
      }
    }
    return cloud;
  };
  range(width * height).forEach((start) => {
    if (seen[start] === 1 || !isCloud(start)) {
      return;
    }
    const cloud = cloudFrom(start);
    if (cloud.length < smallest / LAYER_SCALE ** 2) {
      cloud.forEach((k) => {
        out[k * RGBA + CLOUD_SHADE] = 0;
        out[k * RGBA + CLOUD_COVER] = 0;
      });
    }
  });
  return { pixels: out, width, height };
};
var WIND = { near: 18, far: 8 };
var FAR_LAG = 3;
var GUSTS = [
  { share: 0.45, period: 23, phase: 0 },
  { share: 0.25, period: 8.7, phase: 1.1 }
];
var drift = (seconds, mean, lag) => GUSTS.reduce((d, { share, period, phase }) => {
  const w = TAU / period;
  return d + share / w * (Math.sin(w * (seconds - lag) + phase) - Math.sin(phase));
}, seconds) * mean;
var BILLOW = { across: 240, down: 120, x: 28, y: 12, driftX: 14, driftY: -3 };
var CURL = { across: 90, down: 30, x: 8, y: 5, driftX: -16, driftY: 4 };
var CURL_OFFSET = { x: 61.3, y: 17.9 };
var SEED_SKEW = 0.7;
var FRAY = 0.55;
var FRAY_MIX = { billow: 0.6, curl: 0.7 };
var SHADE_SHIFT = 0.14;
var FAR_SCALE = 0.6;
var FAR_SEED = 37.1;
var NOISE_SIZE = 128;
var NOISE_CELL = 16;
var LATTICE = NOISE_SIZE / NOISE_CELL;
var NOISE_CHANNELS = 4;
var NOISE_SHIFT_X = 0;
var NOISE_SHIFT_Y = 1;
var NOISE_SHADE = 2;
var NOISE_FRAY = 3;
var NOISE_SEED = 7;
var MULBERRY32 = {
  step: 1831565813,
  firstShift: 15,
  secondShift: 7,
  secondOr: 61,
  lastShift: 14
};
var PERLIN_FADE = { fifth: 6, fourth: 15, third: 10 };
var randomAt = (k) => {
  const s = NOISE_SEED + k * MULBERRY32.step >>> 0;
  const a = Math.imul(s ^ s >>> MULBERRY32.firstShift, s | 1);
  const b = a ^ a + Math.imul(a ^ a >>> MULBERRY32.secondShift, a | MULBERRY32.secondOr);
  return ((b ^ b >>> MULBERRY32.lastShift) >>> 0) / UINT32_RANGE;
};
var fade = (t) => t * t * t * (t * (t * PERLIN_FADE.fifth - PERLIN_FADE.fourth) + PERLIN_FADE.third);
var octave = (n, first) => {
  const values = Float64Array.from(
    { length: n * n * NOISE_CHANNELS },
    (_, i) => randomAt(first + i + 1) * 2 - 1
  );
  const step = NOISE_SIZE / n;
  const lo = Int32Array.from({ length: NOISE_SIZE }, (_, x) => Math.floor(x / step));
  const hi = lo.map((l) => (l + 1) % n);
  const along = Float64Array.from(lo, (l, x) => fade(x / step - l));
  return (i) => {
    const k = i % NOISE_CHANNELS;
    const texel = (i - k) / NOISE_CHANNELS;
    const x = texel % NOISE_SIZE;
    const y = (texel - x) / NOISE_SIZE;
    const u = along[x];
    const v = along[y];
    const topLeft = values[(lo[y] * n + lo[x]) * NOISE_CHANNELS + k];
    const topRight = values[(lo[y] * n + hi[x]) * NOISE_CHANNELS + k];
    const bottomLeft = values[(hi[y] * n + lo[x]) * NOISE_CHANNELS + k];
    const bottomRight = values[(hi[y] * n + hi[x]) * NOISE_CHANNELS + k];
    return topLeft + (topRight - topLeft) * u + (bottomLeft - topLeft + (bottomRight - bottomLeft - topRight + topLeft) * u) * v;
  };
};
var OCTAVES = [
  { cells: LATTICE, weight: 1 },
  { cells: LATTICE * 2, weight: 0.5 }
];
var makeNoise = () => {
  const firsts = OCTAVES.map(
    (_, o) => OCTAVES.slice(0, o).reduce((sum, { cells }) => sum + cells * cells * NOISE_CHANNELS, 0)
  );
  const layers = OCTAVES.map(({ cells, weight }, o) => ({ at: octave(cells, firsts[o]), weight }));
  const raw = Float32Array.from(
    { length: NOISE_SIZE * NOISE_SIZE * NOISE_CHANNELS },
    (_, i) => layers.reduce((sum, { at, weight }) => Math.fround(sum + weight * at(i)), 0)
  );
  const most = raw.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return raw.map((v) => v / most);
};
var sharedNoise = once(makeNoise);
var slideMost = (line, r, fore, back, most) => {
  const n = line.length;
  const w = 2 * r + 1;
  for (let b = 0; b < n; b += w) {
    const e = Math.min(b + w, n);
    fore[b] = line[b];
    for (let p = b + 1; p < e; p += 1) {
      fore[p] = Math.max(fore[p - 1], line[p]);
    }
    back[e - 1] = line[e - 1];
    for (let p = e - 2; p >= b; p -= 1) {
      back[p] = Math.max(back[p + 1], line[p]);
    }
  }
  for (let k = 0; k < most.length; k += 1) {
    most[k] = Math.max(back[k], fore[k + w - 1]);
  }
};
var BAND_BITS = 7;
var BAND = 1 << BAND_BITS;
var wrapIndex = (k, n) => k < 0 || k >= n ? (k % n + n) % n : k;
var reachBand = (layer2, rx, ry, x0, out) => {
  const { pixels, width, height } = layer2;
  const bandWidth = Math.min(width, x0 + BAND) - x0;
  const across = new Uint8Array(bandWidth * height);
  const row = new Uint8Array(bandWidth + 2 * rx);
  const rowFore = new Uint8Array(row.length);
  const rowBack = new Uint8Array(row.length);
  for (let j = 0; j < height; j += 1) {
    for (let p = 0; p < row.length; p += 1) {
      row[p] = pixels[(j * width + wrapIndex(x0 + p - rx, width)) * RGBA + CLOUD_COVER];
    }
    slideMost(row, rx, rowFore, rowBack, across.subarray(j * bandWidth, (j + 1) * bandWidth));
  }
  const column = new Uint8Array(height + 2 * ry);
  const columnFore = new Uint8Array(column.length);
  const columnBack = new Uint8Array(column.length);
  const most = new Uint8Array(height);
  for (let i = 0; i < bandWidth; i += 1) {
    for (let j = 0; j < height; j += 1) {
      column[ry + j] = across[j * bandWidth + i];
    }
    slideMost(column, ry, columnFore, columnBack, most);
    for (let j = 0; j < height; j += 1) {
      out[j * width + x0 + i] = most[j];
    }
  }
};
var reachOf = (layer2, rx, ry) => {
  const { width, height } = layer2;
  const out = new Uint8Array(width * height);
  const done = new Uint8Array(Math.ceil(width / BAND));
  return (x, y) => {
    const i = wrap(Math.floor(x / LAYER_SCALE), width);
    const j = Math.min(height - 1, Math.max(0, Math.floor(y / LAYER_SCALE)));
    const band = i >> BAND_BITS;
    if (done[band] === 0) {
      reachBand(layer2, rx, ry, band * BAND, out);
      done[band] = 1;
    }
    return out[j * width + i];
  };
};
var createLook = () => ({
  glyph: new Float64Array(RGB),
  tile: new Float64Array(RGB),
  density: 0,
  tileAlpha: 0
});
var OPEN_SKY = -3;
var BLANK = -1;
var REACH = 6;
var NEAR_CLOUD = 3;
var COVERED = { thin: 0.2, full: 0.7 };
var HALF_COVER_GAIN = 4;
var KEEP_SHADE = 0.8;
var KEEP_SHAPE = 0.1;
var EDGE_INK = 0.7;
var BLANK_INK = 0.35;
var SHADE_CURVE = 1.35;
var LAST_STOP_MARGIN = 1.0001;
var BILINEAR_MARGIN = 1.001;
var FAINTEST_CLOUD = 0.14;
var NEAR_SHARE = 0.5;
var INSIDE = { coverage: 0.6, thinnest: 0.3 };
var TILE_FILL = { insideFrom: 0.55, edgeFrom: 0.15, full: 0.9, edge: 0.8, far: 0.85 };
var JITTER = 1.5;
var JITTER_SEED = { near: 3, far: 5 };
var COVER_OF = Float32Array.from(
  { length: BYTE_MAX + 1 },
  (_, v) => smoothstep(COVERED.thin, COVERED.full, v / BYTE_MAX)
);
var wantedInk = new Float32Array(REGION_COUNT);
var tileColour = new Float64Array(RGB);
var COLUMN_SPOTS = Object.values(REGION_COLUMNS);
var ROW_SPOTS = Object.values(REGION_ROWS);
var spotLeft = new Int32Array(COLUMN_SPOTS.length);
var spotRight = new Int32Array(COLUMN_SPOTS.length);
var spotAcross = new Float64Array(COLUMN_SPOTS.length);
var spotTop = new Int32Array(ROW_SPOTS.length);
var spotDown = new Float64Array(ROW_SPOTS.length);
var nearSamples = {
  shade: new Float32Array(REGION_COUNT),
  cover: new Float32Array(REGION_COUNT)
};
var farSamples = {
  shade: new Float32Array(REGION_COUNT),
  cover: new Float32Array(REGION_COUNT)
};
var grain = new Float32Array(NOISE_CHANNELS);
var nearShape = { shiftX: 0, shiftY: 0, fray: 0, shade: 0 };
var farShape = { shiftX: 0, shiftY: 0, fray: 0, shade: 0 };
// lawsonhart.me patch: the map is only 71 rows tall, and upstream clamped every
// row below it to the last one, so tall screens showed one strip repeated. Past
// the bottom, mirror the map (keeps the colors continuous) and shift its columns
// on each pass so the lower sky is not a copy of the top.
var MIRROR_SHIFT = 157;
var stillIndex = (still, x, y) => {
  const row = Math.max(0, Math.floor(y / still.cellHeight));
  const pass = Math.floor(row / still.rows);
  const inPass = row % still.rows;
  const r = pass % 2 === 1 ? still.rows - 1 - inPass : inPass;
  const c = wrap(Math.floor(x / still.cellWidth) + pass * MIRROR_SHIFT, still.columns);
  return r * still.columns + c;
};
var sampleRegions = (layer2, left, top, width, height, windShift, shape, out) => {
  const { pixels, width: layerWidth, height: layerHeight } = layer2;
  for (let c = 0; c < COLUMN_SPOTS.length; c += 1) {
    const x = left + COLUMN_SPOTS[c] * width - windShift + shape.shiftX;
    const fx = wrap(x / LAYER_SCALE, layerWidth) - CENTRE;
    const x0 = Math.floor(fx);
    const from = x0 < 0 ? x0 + layerWidth : x0;
    spotLeft[c] = from;
    spotRight[c] = from + 1 === layerWidth ? 0 : from + 1;
    spotAcross[c] = fx - x0;
  }
  for (let r = 0; r < ROW_SPOTS.length; r += 1) {
    const y = top + ROW_SPOTS[r] * height + shape.shiftY;
    const fy = Math.min(layerHeight - BILINEAR_MARGIN, Math.max(0, y / LAYER_SCALE - CENTRE));
    const y0 = Math.floor(fy);
    spotTop[r] = y0 * layerWidth;
    spotDown[r] = fy - y0;
  }
  for (let k = 0; k < REGION_COUNT; k += 1) {
    const c = k % COLUMN_SPOTS.length;
    const r = (k - c) / COLUMN_SPOTS.length;
    const u = spotAcross[c];
    const v = spotDown[r];
    const topLeft = (spotTop[r] + spotLeft[c]) * RGBA;
    const topRight = (spotTop[r] + spotRight[c]) * RGBA;
    const bottomLeft = topLeft + layerWidth * RGBA;
    const bottomRight = topRight + layerWidth * RGBA;
    const wTopLeft = (1 - u) * (1 - v);
    const wTopRight = u * (1 - v);
    const wBottomLeft = (1 - u) * v;
    const wBottomRight = u * v;
    out.shade[k] = pixels[topLeft + CLOUD_SHADE] * wTopLeft + pixels[topRight + CLOUD_SHADE] * wTopRight + pixels[bottomLeft + CLOUD_SHADE] * wBottomLeft + pixels[bottomRight + CLOUD_SHADE] * wBottomRight;
    out.cover[k] = pixels[topLeft + CLOUD_COVER] * wTopLeft + pixels[topRight + CLOUD_COVER] * wTopRight + pixels[bottomLeft + CLOUD_COVER] * wBottomLeft + pixels[bottomRight + CLOUD_COVER] * wBottomRight;
  }
};
var shadeGlyph = (glyphs, shade, jitter, shown) => {
  const at = shade ** SHADE_CURVE * (glyphs.length - CENTRE) + jitter;
  const j = shown < 0 ? -1 : glyphs.indexOf(shown);
  if (j >= 0 && Math.abs(j + CENTRE - at) < KEEP_SHADE) {
    return shown;
  }
  return glyphs[Math.min(glyphs.length - 1, Math.max(0, Math.floor(at)))];
};
var shapeGlyph = (shapes, shown) => {
  let best = BLANK;
  let bestDistance = 0;
  for (let k = 0; k < REGION_COUNT; k += 1) {
    bestDistance += wantedInk[k] * wantedInk[k];
  }
  let shownDistance = shown === BLANK ? bestDistance : Number.POSITIVE_INFINITY;
  for (let e = 0; e < EDGE.length; e += 1) {
    const g = EDGE[e];
    const shape = g * REGION_COUNT;
    let distance = EDGE_COST[e];
    for (let k = 0; k < REGION_COUNT; k += 1) {
      const diff = shapes[shape + k] - wantedInk[k];
      distance += diff * diff;
    }
    if (g === shown) {
      shownDistance = distance;
    }
    if (distance >= bestDistance) {
      continue;
    }
    bestDistance = distance;
    best = g;
  }
  return shownDistance <= bestDistance + KEEP_SHAPE ? shown : best;
};
var paletteAt = (colours, shade, out) => {
  const p = Math.min(colours.length - LAST_STOP_MARGIN, Math.max(0, shade) * (colours.length - 1));
  const j = Math.floor(p);
  const q = p - j;
  for (let k = 0; k < out.length; k += 1) {
    out[k] = colours[j][k] + (colours[j + 1][k] - colours[j][k]) * q;
  }
};
var noiseAt = (noise, u, v, out) => {
  const fu = wrap(u, NOISE_SIZE);
  const fv = wrap(v, NOISE_SIZE);
  const x0 = fu | 0;
  const y0 = fv | 0;
  const a = fu - x0;
  const b = fv - y0;
  const x1 = x0 + 1 === NOISE_SIZE ? 0 : x0 + 1;
  const y1 = y0 + 1 === NOISE_SIZE ? 0 : y0 + 1;
  const topLeft = (y0 * NOISE_SIZE + x0) * NOISE_CHANNELS;
  const topRight = (y0 * NOISE_SIZE + x1) * NOISE_CHANNELS;
  const bottomLeft = (y1 * NOISE_SIZE + x0) * NOISE_CHANNELS;
  const bottomRight = (y1 * NOISE_SIZE + x1) * NOISE_CHANNELS;
  for (let k = 0; k < NOISE_CHANNELS; k += 1) {
    const top = noise[topLeft + k] + (noise[topRight + k] - noise[topLeft + k]) * a;
    const bottom = noise[bottomLeft + k] + (noise[bottomRight + k] - noise[bottomLeft + k]) * a;
    out[k] = top + (bottom - top) * b;
  }
};
var shapeAt = (noise, time, u, y, scale, seed, out) => {
  const s = NOISE_CELL / scale;
  noiseAt(
    noise,
    (u + BILLOW.driftX * time) * s / BILLOW.across + seed,
    (y + BILLOW.driftY * time) * s / BILLOW.down + seed * SEED_SKEW,
    grain
  );
  const shiftX = BILLOW.x * grain[NOISE_SHIFT_X];
  const shiftY = BILLOW.y * grain[NOISE_SHIFT_Y];
  const shade = grain[NOISE_SHADE];
  const fray = grain[NOISE_FRAY];
  noiseAt(
    noise,
    (u + CURL.driftX * time) * s / CURL.across + CURL_OFFSET.x + seed,
    (y + CURL.driftY * time) * s / CURL.down + CURL_OFFSET.y + seed,
    grain
  );
  out.shiftX = Math.fround((shiftX + CURL.x * grain[NOISE_SHIFT_X]) * scale);
  out.shiftY = Math.fround((shiftY + CURL.y * grain[NOISE_SHIFT_Y]) * scale);
  out.fray = Math.fround(
    Math.max(-1, Math.min(1, FRAY_MIX.billow * fray + FRAY_MIX.curl * grain[NOISE_SHADE])) * FRAY
  );
  out.shade = Math.fround(shade * SHADE_SHIFT * BYTE_MAX);
};
var covered = (cover, fray) => {
  const c = cover / BYTE_MAX;
  const frayed = (c + fray * HALF_COVER_GAIN * c * (1 - c)) * BYTE_MAX;
  return COVER_OF[toByte(frayed)];
};
var wideReach = (layer2, scale) => reachOf(
  layer2,
  REACH + Math.ceil((BILLOW.x + CURL.x) * scale / LAYER_SCALE),
  REACH + Math.ceil((BILLOW.y + CURL.y) * scale / LAYER_SCALE)
);
var findClouds = (near, far, smallest) => {
  const nearer = smallest > 0 ? bigClouds(near, smallest) : near;
  return {
    noise: sharedNoise(),
    near: nearer,
    nearWide: wideReach(nearer, 1),
    nearAround: reachOf(nearer, REACH, REACH),
    farWide: wideReach(far, FAR_SCALE),
    farAround: reachOf(far, REACH, REACH)
  };
};
var isNearHere = (now, x, y) => {
  const { clouds } = now;
  if (!clouds || clouds.nearWide(x, y) < NEAR_CLOUD) {
    return false;
  }
  shapeAt(clouds.noise, now.seconds, x, y, 1, 0, nearShape);
  return clouds.nearAround(x + nearShape.shiftX, y + nearShape.shiftY) >= NEAR_CLOUD;
};
var isFarHere = (now, x, y) => {
  const { clouds } = now;
  if (!(clouds && now.style.farClouds) || clouds.farWide(x, y) < NEAR_CLOUD) {
    return false;
  }
  shapeAt(clouds.noise, now.seconds, x, y, FAR_SCALE, FAR_SEED, farShape);
  return clouds.farAround(x + farShape.shiftX, y + farShape.shiftY) >= NEAR_CLOUD;
};
var cellOf = (sky2, left, top, width, height, look, index, shown, pushX, pushY) => {
  const { now, density } = sky2;
  const { style, map, clouds, nearShift, farShift } = now;
  const nearer = clouds ? clouds.near : sky2.near;
  const cx = left + width / 2;
  const cy = top + height / 2;
  const pushedLeft = left - pushX;
  const pushedTop = top - pushY;
  const lx = cx - pushX;
  const ly = cy - pushY;
  const hasNear = isNearHere(now, lx - nearShift, ly);
  const hasFar = isFarHere(now, lx - farShift, ly);
  const { glyph, tile } = look;
  const pixel = index * RGBA;
  for (let k = 0; k < glyph.length; k += 1) {
    glyph[k] = map[pixel + k];
    tile[k] = map[pixel + k];
  }
  look.density = density[index];
  const wash = style.wash.thin + (style.wash.dense - style.wash.thin) * density[index];
  look.tileAlpha = wash;
  if (!(hasNear || hasFar)) {
    return OPEN_SKY;
  }
  let sum = 0;
  let thinnest = 1;
  let most = 0;
  let shaded = 0;
  let nearSum = 0;
  if (hasNear) {
    sampleRegions(nearer, pushedLeft, pushedTop, width, height, nearShift, nearShape, nearSamples);
  }
  if (hasFar) {
    sampleRegions(sky2.far, pushedLeft, pushedTop, width, height, farShift, farShape, farSamples);
  }
  for (let k = 0; k < REGION_COUNT; k += 1) {
    const nearCover = hasNear ? covered(nearSamples.cover[k], nearShape.fray) : 0;
    const nearShade = hasNear ? toByte(nearSamples.shade[k] + nearShape.shade) : 0;
    const farCover = hasFar ? covered(farSamples.cover[k], farShape.fray) : 0;
    const farShade = hasFar ? toByte(farSamples.shade[k] + farShape.shade) : 0;
    const cover = nearCover + farCover * (1 - nearCover);
    wantedInk[k] = cover * EDGE_INK;
    thinnest = Math.min(thinnest, cover);
    most = Math.max(most, cover);
    sum += cover;
    nearSum += nearCover;
    shaded += (nearCover * nearShade + farCover * (1 - nearCover) * farShade) / BYTE_MAX;
  }
  if (most < FAINTEST_CLOUD) {
    return OPEN_SKY;
  }
  const shade = sum > 0 ? shaded / sum : 0;
  const coverage = sum / REGION_COUNT;
  const isOnNear = nearSum >= sum * NEAR_SHARE;
  const u = Math.floor((lx - (isOnNear ? nearShift : farShift)) / width);
  const v = Math.floor(ly / height);
  const isInside = coverage >= INSIDE.coverage && thinnest >= INSIDE.thinnest;
  paletteAt(style.tile, shade, tileColour);
  const fill = (isInside ? smoothstep(TILE_FILL.insideFrom, TILE_FILL.full, coverage) : TILE_FILL.edge * smoothstep(TILE_FILL.edgeFrom, TILE_FILL.full, coverage)) * (isOnNear ? 1 : TILE_FILL.far);
  const tileAlpha = fill + (1 - fill) * wash;
  for (let k = 0; k < tile.length; k += 1) {
    tile[k] = (fill * tileColour[k] + (1 - fill) * wash * tile[k]) / tileAlpha;
  }
  look.tileAlpha = tileAlpha;
  if (isInside) {
    paletteAt(style.glyph, shade, glyph);
    const jitter = (hash(u, v, isOnNear ? JITTER_SEED.near : JITTER_SEED.far) - CENTRE) * JITTER;
    return shadeGlyph(style.inside, shade, jitter, shown);
  }
  const best = shapeGlyph(sky2.shapes, shown);
  if (best < 0) {
    return wantedInk[LAST_REGION] < EDGE_INK * BLANK_INK ? OPEN_SKY : BLANK;
  }
  paletteAt(style.edge, shade, glyph);
  return best;
};
var momentAt = (sky2, seconds, theme) => {
  const style = THEMES[theme];
  Object.assign(sky2.now, {
    seconds,
    style,
    map: sky2.still.rgb[theme],
    clouds: style.clouds ? sky2.cloudsOf[theme]() : void 0,
    nearShift: drift(seconds, WIND.near, 0),
    farShift: drift(seconds, WIND.far, FAR_LAG)
  });
};
var skyCells = ({
  still,
  shapes,
  near,
  far
}) => {
  const { columns, rows } = still;
  const written = still.text.split("\n");
  const lines = range(rows).map((r) => written[r] ?? "");
  const cloudsFor = (style) => once(() => findClouds(near, far, style.smallestCloud));
  const sky2 = {
    still,
    shapes,
    near,
    far,
    density: Float32Array.from({ length: columns * rows }, (_, i) => {
      const c = i % columns;
      const glyph = lines[(i - c) / columns][c];
      return glyph === void 0 ? 0 : Math.max(0, SKY_RAMP.indexOf(glyph)) / (SKY_RAMP.length - 1);
    }),
    cloudsOf: {
      light: cloudsFor(THEMES.light),
      dark: cloudsFor(THEMES.dark),
      sunset: cloudsFor(THEMES.sunset)
    },
    now: {
      seconds: 0,
      style: THEMES.light,
      map: still.rgb.light,
      clouds: void 0,
      nearShift: 0,
      farShift: 0
    }
  };
  const cellAt = (left, top, width, height, look, index, shown, pushX, pushY) => cellOf(sky2, left, top, width, height, look, index, shown, pushX, pushY);
  return {
    at: (seconds, theme) => {
      momentAt(sky2, seconds, theme);
      return cellAt;
    },
    indexAt: (x, y) => stillIndex(still, x, y)
  };
};

// air.ts
var WIND_LIFE = 0.45;
var GLOW_LIFE = 0.7;
var SPRING = 2.6;
// Local tuning: the pointer wake is calmer than upstream (0.55 / 900 / 1400 / 28).
var DRAG = 0.3;
var MOST_SPEED = 550;
var MOST_PUSH = 70;
var BRIGHT_SPEED = 3200;
var REACH2 = 22;
var SHORTEST_GAP_MS = 8;
var MS_PER_SECOND = 1e3;
var GUST = { reach: 128, life: 0.8, band: 11, speed: 320, glow: 0.45, lanes: 9 };
var LANE_SEED = 71;
var LANE_EDGES = { calm: 0.25, open: 0.75 };
var SPREAD_CELL = 8;
var SPREAD = { wind: 0.5, push: 0.25, glow: 0.5 };
var NEIGHBOURS = 4;
var SETTLE = { wind: 0.7, glow: 0.82 };
var MOST_GUSTS = 4;
var MOST_GLOW = 1.2;
var STILL = 0.05;
var GLOW_AS_PUSH = 40;
var SEEN = { glow: 0.02, push: 2 };
var NO_GUST = { x: 0, y: 0, age: -1, lanes: new Float64Array(GUST.lanes) };
var createAir = (columns, rows, cellWidth, cellHeight) => {
  const cells = columns * rows;
  return {
    columns,
    rows,
    cellWidth,
    cellHeight,
    vx: new Float32Array(cells),
    vy: new Float32Array(cells),
    dx: new Float32Array(cells),
    dy: new Float32Array(cells),
    glow: new Float32Array(cells),
    spare: new Float32Array(cells),
    pointer: { x: 0, y: 0, t: 0, on: false },
    gusts: range(MOST_GUSTS).map(() => NO_GUST),
    puffs: 0,
    stirred: false,
    lively: false
  };
};
var fitAir = (air, columns, rows, cellWidth, cellHeight) => {
  if (columns === air.columns && rows === air.rows) {
    return cellWidth === air.cellWidth && cellHeight === air.cellHeight ? air : { ...air, cellWidth, cellHeight };
  }
  return { ...createAir(columns, rows, cellWidth, cellHeight), pointer: air.pointer };
};
var stir = (air, x, y, sx, sy, lift) => {
  const { columns, rows, cellWidth, cellHeight, vx, vy, glow } = air;
  const reach = Math.max(1, Math.round(REACH2 / cellWidth));
  const c0 = Math.floor(x / cellWidth);
  const r0 = Math.floor(y / cellHeight);
  const down = Math.ceil(reach * cellWidth / cellHeight);
  const lastRow = Math.min(rows - 1, r0 + down);
  const lastColumn = Math.min(columns - 1, c0 + reach);
  for (let r = Math.max(0, r0 - down); r <= lastRow; r += 1) {
    for (let c = Math.max(0, c0 - reach); c <= lastColumn; c += 1) {
      const d = Math.hypot(
        ((c + CENTRE) * cellWidth - x) / cellWidth,
        ((r + CENTRE) * cellHeight - y) / cellWidth
      );
      if (d > reach + CENTRE) {
        continue;
      }
      const w = (1 - d / (reach + 1)) ** 2;
      const i = r * columns + c;
      vx[i] += (sx * DRAG - vx[i]) * w;
      vy[i] += (sy * DRAG - vy[i]) * w;
      glow[i] = Math.min(MOST_GLOW, glow[i] + w * lift);
    }
  }
  air.stirred = true;
  air.lively = true;
};
var blow = (air, x, y, t) => {
  const last = air.pointer;
  if (last.on && t > last.t) {
    const dt = Math.max(SHORTEST_GAP_MS, t - last.t) / MS_PER_SECOND;
    const wx = (x - last.x) / dt;
    const wy = (y - last.y) / dt;
    const speed = Math.hypot(wx, wy);
    const slower = speed > MOST_SPEED ? MOST_SPEED / speed : 1;
    stir(air, x, y, wx * slower, wy * slower, Math.min(1, speed / BRIGHT_SPEED));
  }
  air.pointer = { x, y, t, on: true };
};
var calm = (air) => {
  air.pointer = { ...air.pointer, on: false };
};
var slotFor = (gusts) => {
  const free = gusts.findIndex((g) => g.age < 0);
  return free >= 0 ? free : gusts.reduce((oldest, g, i) => g.age > gusts[oldest].age ? i : oldest, 0);
};
var puff = (air, x, y) => {
  const slot = slotFor(air.gusts);
  air.puffs += 1;
  const fresh = { x, y, age: 0, lanes: lanesOf(air.puffs) };
  air.gusts = air.gusts.map((g, i) => i === slot ? fresh : g);
  air.stirred = true;
  air.lively = true;
};
var lanesOf = (seed) => {
  const heights = range(GUST.lanes).map((k) => hash(k, seed, LANE_SEED));
  const least = Math.min(1, ...heights);
  const most = Math.max(0, ...heights);
  return Float64Array.from(
    heights,
    (h) => smoothstep(LANE_EDGES.calm, LANE_EDGES.open, (h - least) / (most - least || 1))
  );
};
var laneAt = (lanes, angle) => {
  const p = (angle / TAU + 1) * GUST.lanes;
  const i = Math.floor(p);
  const f = p - i;
  const a = lanes[i % GUST.lanes];
  const b = lanes[(i + 1) % GUST.lanes];
  return a + (b - a) * f * f * (HERMITE.square - HERMITE.cube * f);
};
var blowFront = (air, gust) => {
  const { columns, rows, cellWidth, cellHeight, vx, vy, glow } = air;
  const { x: gx, y: gy, lanes } = gust;
  const fade2 = 1 - gust.age / GUST.life;
  const radius = GUST.reach * (1 - fade2 * fade2);
  const { band } = GUST;
  const speed = GUST.speed * fade2;
  const lift = GUST.glow * fade2;
  const out = radius + band;
  const lastRow = Math.min(rows - 1, Math.floor((gy + out) / cellHeight));
  const lastColumn = Math.min(columns - 1, Math.floor((gx + out) / cellWidth));
  for (let r = Math.max(0, Math.floor((gy - out) / cellHeight)); r <= lastRow; r += 1) {
    for (let c = Math.max(0, Math.floor((gx - out) / cellWidth)); c <= lastColumn; c += 1) {
      const ox = (c + CENTRE) * cellWidth - gx;
      const oy = (r + CENTRE) * cellHeight - gy;
      const d = Math.sqrt(ox * ox + oy * oy);
      const i = r * columns + c;
      if (d < radius - band) {
        vx[i] *= SETTLE.wind;
        vy[i] *= SETTLE.wind;
        glow[i] *= SETTLE.glow;
        continue;
      }
      const off = Math.abs(d - radius);
      if (off >= band || d === 0) {
        continue;
      }
      const w = (1 - off / band) * laneAt(lanes, Math.atan2(oy, ox));
      vx[i] += (ox / d * speed - vx[i]) * w;
      vy[i] += (oy / d * speed - vy[i]) * w;
      glow[i] = Math.min(MOST_GLOW, glow[i] + lift * w);
    }
  }
};
var aged = (gust, dt) => {
  if (gust.age < 0) {
    return gust;
  }
  const age = gust.age + dt;
  return age >= GUST.life ? NO_GUST : { ...gust, age };
};
var spread = (air, field, share, keep) => {
  const { columns, rows, spare } = air;
  const self = 1 - share;
  const side = share / NEIGHBOURS;
  const last = columns - 1;
  for (let r = 0; r < rows; r += 1) {
    const row = r * columns;
    const end = row + last;
    const up = r > 0 ? -columns : 0;
    const down = r < rows - 1 ? columns : 0;
    const first = field[row];
    spare[row] = (first * self + (first + field[row + 1] + field[row + up] + field[row + down]) * side) * keep;
    for (let i = row + 1; i < end; i += 1) {
      spare[i] = (field[i] * self + (field[i - 1] + field[i + 1] + field[i + up] + field[i + down]) * side) * keep;
    }
    const final = field[end];
    spare[end] = (final * self + (field[end - 1] + final + field[end + up] + field[end + down]) * side) * keep;
  }
  field.set(spare);
};
var stepAir = (air, dt) => {
  if (!air.stirred) {
    return;
  }
  air.gusts.filter((g) => g.age >= 0).forEach((g) => {
    blowFront(air, g);
  });
  air.gusts = air.gusts.map((g) => aged(g, dt));
  const isBlowing = air.gusts.some((g) => g.age >= 0);
  const { vx, vy, dx, dy, glow } = air;
  const wind = Math.exp(-dt / WIND_LIFE);
  const shine = Math.exp(-dt / GLOW_LIFE);
  const spring = Math.exp(-dt / SPRING);
  let most = 0;
  for (let i = 0; i < dx.length; i += 1) {
    const px = (dx[i] + vx[i] * dt) * spring;
    const py = (dy[i] + vy[i] * dt) * spring;
    const d = Math.sqrt(px * px + py * py);
    const keep = d > MOST_PUSH ? MOST_PUSH / d : 1;
    const kx = px * keep;
    const ky = py * keep;
    dx[i] = kx;
    dy[i] = ky;
    most = Math.max(most, Math.abs(kx) + Math.abs(ky), glow[i] * GLOW_AS_PUSH);
  }
  const passes = Math.max(1, Math.round((SPREAD_CELL / air.cellWidth) ** 2));
  const keepWind = wind ** (1 / passes);
  const keepShine = shine ** (1 / passes);
  range(passes).forEach(() => {
    spread(air, vx, SPREAD.wind, keepWind);
    spread(air, vy, SPREAD.wind, keepWind);
    spread(air, dx, SPREAD.push, 1);
    spread(air, dy, SPREAD.push, 1);
    spread(air, glow, SPREAD.glow, keepShine);
  });
  if (most < STILL && !isBlowing) {
    [vx, vy, dx, dy, glow].forEach((field) => {
      field.fill(0);
    });
    air.stirred = false;
  }
  air.lively = isBlowing || air.stirred && air.glow.some((_, k) => isSeenAt(air, k));
};
var isSeenAt = (air, k) => air.glow[k] > SEEN.glow || air.dx[k] > SEEN.push || air.dx[k] < -SEEN.push || air.dy[k] > SEEN.push || air.dy[k] < -SEEN.push;

// shade.ts
var SINE_SIZE = 4096;
var SINE = Float64Array.from(
  { length: SINE_SIZE + 1 },
  (_, i) => Math.sin(i / SINE_SIZE * Math.PI * 2)
);
var PER_RADIAN = SINE_SIZE / TAU;
var sine = (a) => {
  const turns = a * PER_RADIAN;
  const at = turns - Math.floor(turns / SINE_SIZE) * SINE_SIZE;
  const i = at | 0;
  const v = SINE[i];
  return v + (SINE[i + 1] - v) * (at - i);
};
var unit = (wave) => CENTRE + CENTRE * wave;
var layoutGrid = (width, height, dpr, skyWidth, cell, faintFrom) => {
  const half = Math.floor(width / 2 / cell.width);
  const originX = width / 2 - half * cell.width;
  const columns = half * 2;
  const rows = Math.ceil(height / cell.height);
  const xAt = (c) => originX + c * cell.width;
  const columnLeft = Int32Array.from({ length: columns }, (_, c) => Math.round(xAt(c) * dpr));
  const rowTop = Int32Array.from({ length: rows }, (_, r) => Math.round(r * cell.height * dpr));
  return {
    width,
    height,
    dpr,
    pixelWidth: Math.round(width * dpr),
    pixelHeight: Math.round(height * dpr),
    cellWidth: cell.width,
    cellHeight: cell.height,
    columns,
    rows,
    originX,
    skyOffset: skyWidth / 2 - width / 2,
    columnLeft,
    columnWidth: columnLeft.map((left, c) => Math.round((xAt(c) + cell.width) * dpr) - left),
    rowTop,
    rowHeight: rowTop.map((top, r) => Math.round((r * cell.height + cell.height) * dpr) - top),
    faintFrom,
    faintRow: faintFrom > 0 ? Math.min(rows, Math.ceil(faintFrom / cell.height)) : rows
  };
};
var GLOW = { light: hex("#1052d6"), dark: hex("#d6f0ff"), sunset: hex("#00bee6") };
var WIND_TINT = {
  light: { glyph: 1, tile: 0 },
  dark: { glyph: 1, tile: 0 },
  sunset: { glyph: 2.2, tile: 0.4 }
};
var STREAK = { glow: 0.28, speed: 50 };
var GUSTY = 0.7;
var LEVEL = 2.4;
var UNLIT = 0.02;
var ALONG = glyphOf("-");
var GUST2 = glyphOf("~");
var UP = glyphOf("|");
var RISING = glyphOf("/");
var FALLING = glyphOf("\\");
var RAMP = SKY_RAMP.split("").map(glyphOf);
var STAR = ".......++*".split("").map(glyphOf);
var BAND2 = {
  across: 0.09,
  acrossSpeed: 0.3,
  down: 0.15,
  downSpeed: 0.23,
  light: 0.93,
  depth: 0.07
};
var BREATH = { floor: 0.9, depth: 0.1 };
var BREATH_SEED = { phase: 23, pace: 37 };
var BREATH_PACE = { slowest: 0.25, spread: 0.9 };
var TWINKLE = { floor: 0.35, depth: 0.65, speed: 2.2 };
var STAR_SEED = { place: 101, glyph: 103 };
var TURNS = 3;
var EVERY_ROW = -1;
var UNDRAWN = -2;
var NIGHT = {
  stars: 0.03,
  star: hex("#fff6d8"),
  glow: hex("#b0c8ff"),
  sparkle: true
};
var NO_STARS = {
  stars: 0,
  star: hex("#ffffff"),
  glow: GLOW.dark,
  sparkle: false
};
var isStarAt = (column, row, share) => hash(column, row, STAR_SEED.place) < share;
var TICK = 0.09;
var MOST = { big: 4, small: 12 };
var TINTS = [hex("#ffffff"), hex("#fde68a"), hex("#e0f7ff")];
var SPAWN_TRIES = 24;
var SPAWN_MARGIN = { columns: 2, rows: 1 };
var BIG_CHANCE = 0.35;
var SMALL_CHANCE = 0.6;
var SMALL_TRIES = 2;
var BIG_REACH = 2;
var picture = (...lines) => {
  const middleRow = (lines.length - 1) / 2;
  const middleColumn = (lines[0].length - 1) / 2;
  return lines.flatMap(
    (line, y) => [...line].flatMap(
      (glyph, x) => glyph === " " ? [] : [[x - middleColumn, y - middleRow, glyphOf(glyph)]]
    )
  );
};
var SMALL = ".+*+.".split("").map((glyph) => picture(glyph));
var BIG = [
  picture("."),
  picture("+"),
  picture(" | ", "-*-", " | "),
  picture("  |  ", ".-*-.", "  |  "),
  picture(" ' ", "-+-", " . "),
  picture("+"),
  picture(".")
];
var GONE = { steps: [], age: 0, column: 0, row: 0, tint: 0 };
var createSparkles = (columns, rows) => ({
  columns,
  rows,
  code: new Int16Array(columns * rows).fill(BLANK),
  tint: new Uint8Array(columns * rows),
  touched: new Uint8Array(columns * rows),
  touchedRows: new Uint8Array(rows),
  pool: range(MOST.big + MOST.small).map(() => GONE),
  owed: 0
});
var lay = (sp, s, isOn) => {
  if (s.age >= s.steps.length) {
    return;
  }
  s.steps[s.age].forEach(([dc, dr, glyph]) => {
    const c = s.column + dc;
    const r = s.row + dr;
    if (c < 0 || r < 0 || c >= sp.columns || r >= sp.rows) {
      return;
    }
    const k = r * sp.columns + c;
    sp.code[k] = isOn ? glyph : BLANK;
    sp.tint[k] = s.tint;
    sp.touched[k] = 1;
    sp.touchedRows[r] = 1;
  });
};
var isCrowded = (sp, steps, column, row) => {
  const reach = steps === BIG ? BIG_REACH : 0;
  return span(row - 1, row + 1).some(
    (r) => span(column - reach, column + reach).some(
      (c) => c < 0 || r < 0 || c >= sp.columns || r >= sp.rows || sp.code[r * sp.columns + c] >= 0
    )
  );
};
var findSpot = (sp, steps, rows, isStar, random, tries) => {
  if (tries === 0) {
    return void 0;
  }
  const column = SPAWN_MARGIN.columns + Math.floor(random() * (sp.columns - 2 * SPAWN_MARGIN.columns));
  const row = SPAWN_MARGIN.rows + Math.floor(random() * Math.max(1, Math.min(rows, sp.rows) - 2 * SPAWN_MARGIN.rows));
  return isStar(column, row) && !isCrowded(sp, steps, column, row) ? { column, row } : findSpot(sp, steps, rows, isStar, random, tries - 1);
};
var spawn = (sp, pool, steps, rows, isStar, random) => {
  const slot = pool.findIndex((s) => s.steps.length === 0);
  const spot = slot < 0 ? void 0 : findSpot(sp, steps, rows, isStar, random, SPAWN_TRIES);
  if (!spot) {
    return pool;
  }
  const born = { steps, age: 0, ...spot, tint: Math.floor(random() * TINTS.length) };
  lay(sp, born, true);
  return pool.map((s, i) => i === slot ? born : s);
};
var older = (sp, s) => {
  if (s.steps.length === 0) {
    return s;
  }
  lay(sp, s, false);
  const next = s.age + 1 < s.steps.length ? { ...s, age: s.age + 1 } : GONE;
  lay(sp, next, true);
  return next;
};
var tickSparkles = (sp, pool, rows, isStar, random) => {
  const now = pool.map((s) => older(sp, s));
  const big = now.filter((s) => s.steps === BIG).length;
  const small = now.filter((s) => s.steps === SMALL).length;
  const withBig = big < MOST.big && random() < BIG_CHANCE ? spawn(sp, now, BIG, rows, isStar, random) : now;
  return range(SMALL_TRIES).reduce(
    (p) => small < MOST.small && random() < SMALL_CHANCE ? spawn(sp, p, SMALL, rows, isStar, random) : p,
    withBig
  );
};
var stepSparkles = (sp, dt, rows, isStar, random) => {
  const settle = (debt, live) => debt >= TICK ? settle(debt - TICK, tickSparkles(sp, live, rows, isStar, random)) : [debt, live];
  const [owed, pool] = settle(sp.owed + dt, sp.pool);
  sp.owed = owed;
  sp.pool = pool;
};
var breathing = (columns, rows) => Float32Array.from({ length: columns * rows * 2 }, (_, i) => {
  const k = Math.floor(i / 2);
  const c = k % columns;
  const r = (k - c) / columns;
  return i % 2 === 0 ? hash(c, r, BREATH_SEED.phase) * Math.PI * 2 : BREATH_PACE.slowest + hash(c, r, BREATH_SEED.pace) * BREATH_PACE.spread;
});
var createFrame = (grid, colours, tiles, night) => {
  const { columns, rows } = grid;
  return {
    colours,
    tiles,
    shown: new Int16Array(columns * rows).fill(UNDRAWN),
    changed: new Int32Array(columns * rows),
    breath: breathing(columns, rows),
    look: createLook(),
    night,
    sparkles: night.sparkle ? createSparkles(columns, rows) : void 0
  };
};
var streak = (vx, vy, glow) => {
  const ax = Math.abs(vx);
  const ay = Math.abs(vy);
  if (ax > ay * LEVEL) {
    return glow > GUSTY ? GUST2 : ALONG;
  }
  if (ay > ax * LEVEL) {
    return UP;
  }
  return vx * vy < 0 ? RISING : FALLING;
};
var paint = (glyph, rgb) => {
  glyph[0] = rgb[0];
  glyph[1] = rgb[1];
  glyph[2] = rgb[2];
};
var indexTables = /* @__PURE__ */ new WeakMap();
var stillIndexes = (cells, grid) => {
  const forSky = indexTables.get(cells) ?? /* @__PURE__ */ new WeakMap();
  indexTables.set(cells, forSky);
  const known = forSky.get(grid);
  if (known) {
    return known;
  }
  const { columns, rows, originX, cellWidth, cellHeight, skyOffset } = grid;
  const made = Int32Array.from({ length: columns * rows }, (_, k) => {
    const c = k % columns;
    const r = (k - c) / columns;
    const left = originX + c * cellWidth + skyOffset;
    return cells.indexAt(left + cellWidth / 2, r * cellHeight + cellHeight / 2);
  });
  forSky.set(grid, made);
  return made;
};
var shadeRow = (pass, r, isOffTurn, changesSoFar) => {
  const { grid, frame, air, cellAt, indexes, t, glow, windTint, stars, sparks, across, down } = pass;
  const { columns, cellWidth, cellHeight, originX, skyOffset } = grid;
  const { colours, tiles, shown, changed, breath, look, night } = frame;
  const { stirred, vx, vy, dx, dy } = air;
  const { glyph, tile } = look;
  const densest = RAMP.length - 1;
  const y = r * cellHeight;
  let changes = changesSoFar;
  for (let c = 0; c < columns; c += 1) {
    const k = r * columns + c;
    if (isOffTurn && !isSeenAt(air, k) && !sparks?.touched[k]) {
      continue;
    }
    const o = k * RGBA;
    const was = shown[k];
    const drawn = cellAt(
      originX + c * cellWidth + skyOffset,
      y,
      cellWidth,
      cellHeight,
      look,
      indexes[k],
      was >= 0 ? was : BLANK,
      stirred ? dx[k] : 0,
      stirred ? dy[k] : 0
    );
    let code = drawn;
    let alpha = 1;
    if (drawn === OPEN_SKY) {
      const phase = breath[k * 2];
      const pace = breath[k * 2 + 1];
      const breathe = unit(sine(t * pace + phase));
      const band = BAND2.light + BAND2.depth * across[c] * down;
      alpha = (BREATH.floor + BREATH.depth * breathe) * band;
      look.tileAlpha *= band;
      code = RAMP[rounded(look.density * densest)];
      if (stars > 0) {
        const skyColumn = Math.floor((originX + c * cellWidth + skyOffset) / cellWidth);
        if (isStarAt(skyColumn, r, stars)) {
          code = STAR[hash(skyColumn, r, STAR_SEED.glyph) * STAR.length | 0];
          const twinkle = unit(sine(t * TWINKLE.speed * pace + phase));
          alpha = TWINKLE.floor + TWINKLE.depth * twinkle;
          paint(glyph, night.star);
        }
      }
      if (sparks) {
        const spark = sparks.code[k];
        sparks.touched[k] = 0;
        if (spark >= 0) {
          code = spark;
          paint(glyph, TINTS[sparks.tint[k]]);
          alpha = 1;
        }
      }
      const g = stirred ? Math.min(1, air.glow[k]) : 0;
      if (g > UNLIT) {
        alpha += (1 - alpha) * g;
        const m = Math.min(1, g * windTint.glyph);
        for (let j = 0; j < glyph.length; j += 1) {
          glyph[j] += (glow[j] - glyph[j]) * m;
          tile[j] += (glow[j] - tile[j]) * g * windTint.tile;
        }
        const wx = vx[k];
        const wy = vy[k];
        if (g > STREAK.glow && Math.abs(wx) + Math.abs(wy) > STREAK.speed) {
          code = streak(wx, wy, g);
        }
      }
    }
    colours[o] = glyph[0];
    colours[o + 1] = glyph[1];
    colours[o + 2] = glyph[2];
    colours[o + ALPHA] = code < 0 ? 0 : rounded(alpha * BYTE_MAX);
    tiles[o] = tile[0];
    tiles[o + 1] = tile[1];
    tiles[o + 2] = tile[2];
    tiles[o + ALPHA] = rounded(look.tileAlpha * BYTE_MAX);
    if (code === shown[k]) {
      continue;
    }
    shown[k] = code;
    changed[changes] = k;
    changes += 1;
  }
  return changes;
};
var shadeFrame = (grid, cells, air, frame, t, theme, half, every, turn) => {
  const { columns, rows, faintRow } = grid;
  const isDark = theme === "dark";
  const sparks = isDark ? frame.sparkles : void 0;
  const across = Float64Array.from(
    { length: columns },
    (_, c) => Math.sin(c * BAND2.across + t * BAND2.acrossSpeed)
  );
  const shared = {
    grid,
    frame,
    air,
    cellAt: cells.at(t, theme),
    indexes: stillIndexes(cells, grid),
    t,
    glow: isDark ? frame.night.glow : GLOW[theme],
    windTint: WIND_TINT[theme],
    stars: isDark ? frame.night.stars : 0,
    sparks,
    across
  };
  const isSkipped = (r) => r >= faintRow && half !== EVERY_ROW && (r & 1) !== half;
  return range(rows).reduce((changes, r) => {
    const isOffTurn = every > 1 && half !== EVERY_ROW && r % every !== turn;
    if (isSkipped(r) || isOffTurn && !air.stirred && !sparks?.touchedRows[r]) {
      return changes;
    }
    const down = Math.sin(r * BAND2.down - t * BAND2.downSpeed);
    const next = shadeRow({ ...shared, down }, r, isOffTurn, changes);
    if (sparks) {
      sparks.touchedRows[r] = 0;
    }
    return next;
  }, 0);
};

// engine.ts
var FULL_RATE = 60;
var HALF_RATE = 30;
var STEP = 1 / FULL_RATE;
var MAX_STEPS = 4;
var MAX_DT = 0.1;
var MS_PER_SECOND2 = 1e3;
var CALM_RATE = FULL_RATE / TURNS;
var PACE_FRAMES = 30;
var SLOW_MS = 8;
var QUICK_MS = 5;
var EARLY_MS = 1.5;
var RETRY_MS = 5e3;
var MOST_DPR = 3;
var CONTROLS = "a, button, input, textarea, select, label, [role]";
var beat = (drawnAt, rate, now) => {
  const gap = MS_PER_SECOND2 / rate;
  const due = drawnAt + gap;
  if (now < due - EARLY_MS) {
    return Number.NaN;
  }
  return now - due < gap ? due : now;
};
var owing = (owed, steps = 0) => {
  if (steps === MAX_STEPS) {
    return { owed: 0, steps };
  }
  return owed >= STEP ? owing(owed - STEP, steps + 1) : { owed, steps };
};
var advance = (clock, now, due) => {
  const dt = Math.min(MAX_DT, (now - clock.last) / MS_PER_SECOND2);
  const { owed, steps } = owing(clock.owed + dt);
  return { clock: { time: clock.time + dt, last: now, owed, drawnAt: due }, dt, steps };
};
var paced = (pace, rate, now) => rate === pace.rate ? pace : { rate, since: now, costs: [] };
var retried = (pace, now) => pace.rate === HALF_RATE && now - pace.since >= RETRY_MS ? paced(pace, FULL_RATE, now) : pace;
var median = (values) => [...values].sort((a, b) => a - b)[values.length >> 1];
var timed = (pace, cost, now) => {
  const costs = [...pace.costs, cost];
  if (costs.length < PACE_FRAMES) {
    return { ...pace, costs };
  }
  const ms = median(costs);
  const counted = { ...pace, costs: [] };
  if (ms > SLOW_MS) {
    return paced(counted, HALF_RATE, now);
  }
  return ms < QUICK_MS ? paced(counted, FULL_RATE, now) : counted;
};
var FONT = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
var MEASURE = 8;
var GAP = 1;
var PAD = 0.25;
var PROBE = 100;
var fitGlyphs = (ink, cellWidth, cellHeight) => {
  const roomWidth = cellWidth - GAP - 2 * PAD;
  const roomHeight = cellHeight - GAP - 2 * PAD;
  const wide = ink.left + ink.right;
  const tall = ink.up + ink.down;
  const scale = Math.min(roomWidth / wide, roomHeight / tall);
  return {
    size: PROBE * scale,
    x: GAP + PAD + (roomWidth - wide * scale) / 2 + ink.left * scale,
    y: GAP + PAD + (roomHeight - tall * scale) / 2 + ink.up * scale
  };
};
var measureInk = (ctx) => {
  ctx.font = `bold ${PROBE}px ${FONT}`;
  return GLYPHS.map((g) => ctx.measureText(g)).reduce(
    (ink, m) => ({
      up: Math.max(ink.up, m.actualBoundingBoxAscent),
      down: Math.max(ink.down, m.actualBoundingBoxDescent),
      left: Math.max(ink.left, m.actualBoundingBoxLeft),
      right: Math.max(ink.right, m.actualBoundingBoxRight)
    }),
    { up: 0, down: 0, left: 0, right: 0 }
  );
};
var context2d = (canvas, settings) => {
  const ctx = canvas.getContext("2d", settings);
  if (!ctx) {
    throw new Error("ascii-sky: no 2d context");
  }
  return ctx;
};
var drawAtlas = (cellWidth, cellHeight, scale) => {
  const glyphWidth = Math.ceil(cellWidth * scale);
  const glyphHeight = Math.ceil(cellHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = glyphWidth * GLYPHS.length;
  canvas.height = glyphHeight;
  const ctx = context2d(canvas, { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  const fit = fitGlyphs(measureInk(ctx), cellWidth, cellHeight);
  ctx.font = `bold ${fit.size * scale}px ${FONT}`;
  const inside = Math.round(GAP * scale);
  const x = Math.round(fit.x * scale);
  const y = Math.round(fit.y * scale);
  GLYPHS.forEach((g, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(i * glyphWidth + inside, inside, glyphWidth - inside, glyphHeight - inside);
    ctx.clip();
    ctx.fillText(g, i * glyphWidth + x, y);
    ctx.restore();
  });
  return { canvas, ctx, glyphWidth };
};
var measureShapes = (cellWidth, cellHeight) => {
  const { canvas, ctx, glyphWidth } = drawAtlas(cellWidth, cellHeight, MEASURE);
  const glyphHeight = canvas.height;
  const ink = ctx.getImageData(0, 0, canvas.width, glyphHeight).data;
  return normaliseShapes(
    range(GLYPHS.length).map(
      (g) => measureGlyph(
        Uint8ClampedArray.from({ length: glyphWidth * glyphHeight }, (_, i) => {
          const x = i % glyphWidth;
          const y = (i - x) / glyphWidth;
          return ink[(y * canvas.width + g * glyphWidth + x) * RGBA + ALPHA];
        }),
        glyphWidth,
        glyphHeight
      )
    )
  );
};
var layer = (canvas) => ({
  canvas,
  ctx: context2d(canvas, {})
});
var offscreen = () => layer(document.createElement("canvas"));
var createLayers = (canvas) => ({
  main: layer(canvas),
  mask: offscreen(),
  ink: offscreen(),
  gaps: offscreen(),
  tint: offscreen(),
  tiles: offscreen()
});
var sizeLayers = (layers, grid) => {
  const { main, mask, ink, gaps, tint, tiles } = layers;
  const { pixelWidth, pixelHeight, columns, rows, dpr, originX, cellWidth, cellHeight } = grid;
  [main, mask, ink, gaps].forEach(({ canvas }) => {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  });
  [tint, tiles].forEach(({ canvas }) => {
    canvas.width = columns;
    canvas.height = rows;
  });
  main.ctx.imageSmoothingEnabled = false;
  ink.ctx.imageSmoothingEnabled = false;
  const line = Math.max(1, Math.round(dpr));
  gaps.ctx.fillStyle = "#000";
  range(columns + 1).forEach((c) => {
    gaps.ctx.fillRect(Math.round((originX + c * cellWidth) * dpr), 0, line, pixelHeight);
  });
  range(rows + 1).forEach((r) => {
    gaps.ctx.fillRect(0, Math.round(r * cellHeight * dpr), pixelWidth, line);
  });
  return {
    colours: tint.ctx.createImageData(columns, rows),
    tiles: tiles.ctx.createImageData(columns, rows)
  };
};
var stamp = (layers, atlas, grid, frame, count) => {
  const mask = layers.mask.ctx;
  const { columns, columnLeft, columnWidth, rowTop, rowHeight } = grid;
  for (let i = 0; i < count; i += 1) {
    const k = frame.changed[i];
    const r = k / columns | 0;
    const c = k - r * columns;
    const x = columnLeft[c];
    const y = rowTop[r];
    const w = columnWidth[c];
    const h = rowHeight[r];
    mask.clearRect(x, y, w, h);
    const code = frame.shown[k];
    if (code >= 0) {
      mask.drawImage(atlas.canvas, code * atlas.glyphWidth, 0, w, h, x, y, w, h);
    }
  }
};
var composite = (layers, grid, images) => {
  const { main, mask, ink, gaps, tint, tiles } = layers;
  const { columns, rows, cellWidth, cellHeight, dpr, originX } = grid;
  const left = originX * dpr;
  const width = columns * cellWidth * dpr;
  const height = rows * cellHeight * dpr;
  tiles.ctx.putImageData(images.tiles, 0, 0);
  main.ctx.globalCompositeOperation = "copy";
  main.ctx.drawImage(tiles.canvas, 0, 0, columns, rows, left, 0, width, height);
  main.ctx.globalCompositeOperation = "destination-out";
  main.ctx.drawImage(gaps.canvas, 0, 0);
  tint.ctx.putImageData(images.colours, 0, 0);
  ink.ctx.globalCompositeOperation = "copy";
  ink.ctx.drawImage(mask.canvas, 0, 0);
  ink.ctx.globalCompositeOperation = "source-in";
  ink.ctx.drawImage(tint.canvas, 0, 0, columns, rows, left, 0, width, height);
  main.ctx.globalCompositeOperation = "source-over";
  main.ctx.drawImage(ink.canvas, 0, 0);
};
var startSky = (canvas, cells, skyWidth, cell, { theme: chosen, faintFrom, ignore, night }) => {
  const layers = createLayers(canvas);
  const reduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  const darkScheme = globalThis.matchMedia("(prefers-color-scheme: dark)");
  const listening = new AbortController();
  const { signal } = listening;
  const themeOf = (choice) => {
    if (choice !== "auto") {
      return choice;
    }
    return darkScheme.matches ? "dark" : "light";
  };
  const sky2 = {
    choice: chosen,
    theme: themeOf(chosen),
    view: void 0,
    air: createAir(0, 0, 1, 1),
    clock: { time: 0, last: 0, owed: 0, drawnAt: Number.NEGATIVE_INFINITY },
    pace: { rate: FULL_RATE, since: 0, costs: [] },
    drawn: 0,
    raf: 0,
    visible: true
  };
  const isStar = (c, r) => {
    if (!sky2.view) {
      return false;
    }
    const { originX, cellWidth, skyOffset } = sky2.view.grid;
    const skyColumn = Math.floor((originX + c * cellWidth + skyOffset) / cellWidth);
    return isStarAt(skyColumn, r, sky2.view.frame.night.stars);
  };
  const draw = (half, every) => {
    const { view } = sky2;
    if (!view) {
      return;
    }
    const { grid, atlas, frame, images } = view;
    const turn = half === EVERY_ROW ? 0 : sky2.drawn % every;
    const changed = shadeFrame(
      grid,
      cells,
      sky2.air,
      frame,
      sky2.clock.time,
      sky2.theme,
      half,
      every,
      turn
    );
    stamp(layers, atlas, grid, frame, changed);
    composite(layers, grid, images);
    if (canvas.dataset.ready === void 0) {
      canvas.dataset.ready = "";
    }
  };
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < cell.width * 2 || rect.height < 1) {
      return;
    }
    const dpr = Math.min(globalThis.devicePixelRatio || 1, MOST_DPR);
    const faint = faintFrom ?? (Number.parseFloat(getComputedStyle(canvas).getPropertyValue("--sky-faint")) || 0);
    const was = sky2.view?.grid;
    if (was && was.width === rect.width && was.height === rect.height && was.dpr === dpr && was.faintFrom === faint) {
      return;
    }
    const grid = layoutGrid(rect.width, rect.height, dpr, skyWidth, cell, faint);
    const atlas = sky2.view && was?.dpr === dpr ? sky2.view.atlas : drawAtlas(cell.width, cell.height, dpr);
    const images = sizeLayers(layers, grid);
    sky2.view = {
      grid,
      atlas,
      images,
      frame: createFrame(grid, images.colours.data, images.tiles.data, night)
    };
    sky2.air = fitAir(sky2.air, grid.columns, grid.rows, grid.cellWidth, grid.cellHeight);
    sky2.drawn = 0;
    draw(EVERY_ROW, TURNS);
  };
  const tick = (now) => {
    sky2.raf = requestAnimationFrame(tick);
    sky2.pace = retried(sky2.pace, now);
    const isCalm = !sky2.air.lively;
    const rate = isCalm ? Math.min(sky2.pace.rate, CALM_RATE) : sky2.pace.rate;
    const due = beat(sky2.clock.drawnAt, rate, now);
    if (Number.isNaN(due)) {
      return;
    }
    const begin = performance.now();
    const { clock, dt, steps } = advance(sky2.clock, now, due);
    sky2.clock = clock;
    range(steps).forEach(() => {
      stepAir(sky2.air, STEP);
    });
    const sparkles = sky2.theme === "dark" ? sky2.view?.frame.sparkles : void 0;
    if (sky2.view && sparkles) {
      stepSparkles(sparkles, dt, sky2.view.grid.faintRow, isStar, Math.random);
    }
    const half = sky2.drawn & 1;
    sky2.drawn += 1;
    draw(half, isCalm ? 1 : TURNS);
    if (!isCalm) {
      sky2.pace = timed(sky2.pace, performance.now() - begin, now);
    }
  };
  const schedule = () => {
    cancelAnimationFrame(sky2.raf);
    if (signal.aborted) {
      return;
    }
    if (reduced.matches) {
      sky2.clock = { ...sky2.clock, time: 0 };
      draw(EVERY_ROW, TURNS);
      return;
    }
    if (!sky2.visible || document.hidden) {
      return;
    }
    sky2.clock = { ...sky2.clock, last: performance.now(), drawnAt: Number.NEGATIVE_INFINITY };
    sky2.raf = requestAnimationFrame(tick);
  };
  const pointerAt = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : void 0;
  };
  const onPointerMove = (e) => {
    if (reduced.matches || e.pointerType === "touch") {
      return;
    }
    const at = sky2.visible ? pointerAt(e) : void 0;
    if (at) {
      blow(sky2.air, at.x, at.y, e.timeStamp);
    } else {
      calm(sky2.air);
    }
  };
  const onPointerDown = (e) => {
    const isOnControl = ignore !== "" && e.target instanceof Element && e.target.closest(ignore) !== null;
    if (reduced.matches || isOnControl) {
      return;
    }
    const at = pointerAt(e);
    if (at) {
      puff(sky2.air, at.x, at.y);
    }
  };
  const onLeave = () => calm(sky2.air);
  const onTheme = () => {
    const next = themeOf(sky2.choice);
    if (signal.aborted || next === sky2.theme) {
      return;
    }
    sky2.theme = next;
    draw(EVERY_ROW, TURNS);
  };
  const sized = new ResizeObserver(resize);
  const seen = new IntersectionObserver(([entry]) => {
    sky2.visible = entry.isIntersecting;
    schedule();
  });
  sized.observe(canvas);
  seen.observe(canvas);
  darkScheme.addEventListener("change", onTheme, { signal });
  reduced.addEventListener("change", schedule, { signal });
  document.addEventListener("visibilitychange", schedule, { signal });
  globalThis.addEventListener("pointermove", onPointerMove, { passive: true, signal });
  globalThis.addEventListener("pointerdown", onPointerDown, { passive: true, signal });
  document.documentElement.addEventListener("pointerleave", onLeave, { signal });
  globalThis.addEventListener("blur", onLeave, { signal });
  resize();
  schedule();
  return {
    setTheme: (next) => {
      sky2.choice = next;
      onTheme();
    },
    stop: () => {
      listening.abort();
      cancelAnimationFrame(sky2.raf);
      sized.disconnect();
      seen.disconnect();
    }
  };
};

// index.ts
var sky = {
  columns: 400,
  rows: 71,
  cellWidth: 6,
  cellHeight: 9.75,
  version: "0654411dbe"
};
var SKY_WIDTH = sky.columns * sky.cellWidth;
var SKY_HEIGHT = sky.rows * sky.cellHeight;
var SKY_FILES = {
  text: "sky.txt",
  light: "sky-light.webp",
  dark: "sky-dark.webp",
  near: "clouds-near.webp",
  far: "clouds-far.webp"
};
var DEFAULT_ASSETS = "/ascii-sky/";
var CELL = { width: sky.cellWidth, height: sky.cellHeight };
var urlIn = (folder, file) => {
  const base = folder.endsWith("/") ? folder : `${folder}/`;
  return `${base}${SKY_FILES[file]}?v=${sky.version}`;
};
var skyUrl = (assets, file) => typeof assets === "string" ? urlIn(assets, file) : assets[file];
var fetched = async (url, signal) => {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`ascii-sky: ${url} answered ${response.status}`);
  }
  return response;
};
var pixelsOf = async (url, signal) => {
  const response = await fetched(url, signal);
  const bitmap = await createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none"
  });
  const { width, height } = bitmap;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("ascii-sky: no 2d context");
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return { pixels: ctx.getImageData(0, 0, width, height).data, width, height };
};
var loadSky = async (assets, signal) => {
  const [text, light, dark, near, far] = await Promise.all([
    fetched(skyUrl(assets, "text"), signal).then((response) => response.text()),
    pixelsOf(skyUrl(assets, "light"), signal),
    pixelsOf(skyUrl(assets, "dark"), signal),
    pixelsOf(skyUrl(assets, "near"), signal),
    pixelsOf(skyUrl(assets, "far"), signal)
  ]);
  return skyCells({
    still: {
      columns: sky.columns,
      rows: sky.rows,
      cellWidth: sky.cellWidth,
      cellHeight: sky.cellHeight,
      text,
      rgb: {
        light: light.pixels,
        dark: dark.pixels,
        sunset: sunsetColours(sky.columns, sky.rows, sky.cellHeight, text)
      }
    },
    near,
    far,
    shapes: measureShapes(sky.cellWidth, sky.cellHeight)
  });
};
var mountSky = (canvas, {
  theme = "auto",
  assets = DEFAULT_ASSETS,
  faintFrom,
  ignore = CONTROLS,
  night = NIGHT
} = {}) => {
  const loading = new AbortController();
  const mounted = { theme, running: void 0 };
  const ready = loadSky(assets, loading.signal).then(
    (cells) => {
      if (!loading.signal.aborted) {
        mounted.running = startSky(canvas, cells, SKY_WIDTH, CELL, {
          theme: mounted.theme,
          faintFrom,
          ignore,
          night
        });
      }
    },
    (error) => {
      if (!loading.signal.aborted) {
        throw error;
      }
    }
  );
  return {
    ready,
    setTheme: (next) => {
      mounted.theme = next;
      mounted.running?.setTheme(next);
    },
    stop: () => {
      loading.abort();
      mounted.running?.stop();
    }
  };
};
export {
  mountSky
};
