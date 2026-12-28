/**
 * Guilloché: the interlaced rosettes engraved on banknotes.
 *
 * A plate is a set of bands. Each band is one closed curve repeated with a
 * phase shift, r(θ) = base + Σ wₕ·cos(hθ + φ), so neighbouring lines weave.
 * Weights come from a hash of the seed text: same sentence, same plate.
 * Harmonics are fixed and only their weights change, so any two plates can be
 * tweened and every frame in between is still a closed, valid rosette.
 */
export const HARMONICS = [5, 8, 12, 16, 24]
const BANDS = [
  { base: 0.86, room: 0.13, lines: 18 },
  { base: 0.66, room: 0.15, lines: 20 },
  { base: 0.45, room: 0.15, lines: 18 },
  { base: 0.24, room: 0.13, lines: 14 },
]

function rng(text) {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

export function plate(seed) {
  const next = rng(seed || 'llama-360')
  return BANDS.flatMap(({ base, room }) => {
    const raw = HARMONICS.map(() => Math.pow(next(), 2.2))
    const lead = Math.floor(next() * HARMONICS.length)
    raw[lead] += 1.1
    const total = raw.reduce((a, b) => a + b, 0)
    return [base + (next() - 0.5) * 0.03, ...raw.map((w) => (w / total) * room)]
  })
}

export const mixPlates = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

const tables = new Map()
function trig(points) {
  if (!tables.has(points)) {
    const make = (fn, h) => Float32Array.from({ length: points + 1 }, (_, i) => fn((i / points) * Math.PI * 2 * h))
    tables.set(points, {
      cos: HARMONICS.map((h) => make(Math.cos, h)),
      sin: HARMONICS.map((h) => make(Math.sin, h)),
      x: make(Math.cos, 1),
      y: make(Math.sin, 1),
    })
  }
  return tables.get(points)
}

/** Calls emit(points[]) once per curve, in units of the rosette radius. */
export function trace(weights, points, density, emit) {
  const T = trig(points)
  const stride = HARMONICS.length + 1
  BANDS.forEach(({ lines }, b) => {
    const n = Math.max(6, Math.round(lines * density))
    const base = weights[b * stride]
    for (let k = 0; k < n; k++) {
      const phase = (k / n) * Math.PI * 2
      const out = new Float32Array((points + 1) * 2)
      const C = HARMONICS.map((_, h) => weights[b * stride + 1 + h] * Math.cos(phase * (h % 2 ? -1 : 1)))
      const S = HARMONICS.map((_, h) => weights[b * stride + 1 + h] * Math.sin(phase * (h % 2 ? -1 : 1)))
      for (let i = 0; i <= points; i++) {
        let r = base
        for (let h = 0; h < C.length; h++) r += T.cos[h][i] * C[h] - T.sin[h][i] * S[h]
        out[i * 2] = r * T.x[i]
        out[i * 2 + 1] = r * T.y[i]
      }
      emit(out)
    }
  })
}
