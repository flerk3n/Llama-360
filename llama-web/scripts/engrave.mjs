/**
 * Engraves the Llama 360 portrait.
 *
 * There is no source photo. The llama is a signed distance field, ray-marched
 * for depth and light, then "cut" the way a banknote portrait is: contour lines
 * that wrap the form and swell where the shadow deepens.
 *
 *   node scripts/engrave.mjs <out-dir> [width]
 *
 * Writes two alpha masks, one per ink plate, so CSS can print them in any colour:
 *   llama-ink.png    the engraving
 *   llama-weave.png  the woven neckband and ear tassels
 * Needs ffmpeg on the PATH.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { spawnSync } from 'node:child_process'
import { cpus } from 'node:os'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ASPECT = 1.2
// Three-quarter view, mirrored so the portrait looks left, into the page.
const VIEW = { yaw: 0.76, pitch: 0.06, cx: 0.0, cy: -0.12, span: 3.36 }

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
const smax = (a, b, k) => -smin(-a, -b, k)

const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  let u = x - xi, v = y - yi, w = z - zi
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w)
  const n = (a, b, c) => hash(xi + a, yi + b, zi + c)
  return mix(
    mix(mix(n(0, 0, 0), n(1, 0, 0), u), mix(n(0, 1, 0), n(1, 1, 0), u), v),
    mix(mix(n(0, 0, 1), n(1, 0, 1), u), mix(n(0, 1, 1), n(1, 1, 1), u), v), w) * 2 - 1
}

const ellipsoid = (x, y, z, rx, ry, rz) => {
  const k0 = Math.hypot(x / rx, y / ry, z / rz)
  const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz))
  return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1
}
const cone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => {
  const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az
  const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))
  return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - mix(ra, rb, t)
}

/* The animal. It faces +x; y is up; z runs ear to ear. */
const BAND = [-0.62, -0.40]
function wool(x, y, z) {
  let d = cone(x, y, z, -0.34, -1.75, 0, -0.17, -0.75, 0, 0.56, 0.37)
  d = smin(d, cone(x, y, z, -0.17, -0.75, 0, -0.02, 0.36, 0, 0.37, 0.29), 0.2)
  d = smin(d, ellipsoid(x + 0.5, y + 2.1, z, 1.0, 0.62, 0.74), 0.4)
  d = smin(d, ellipsoid(x + 0.06, y - 0.46, z, 0.31, 0.32, 0.29), 0.14)
  // topknot
  d = smin(d, ellipsoid(x - 0.05, y - 0.86, z, 0.2, 0.2, 0.17), 0.08)
  d = smin(d, ellipsoid(x - 0.2, y - 0.84, z - 0.04, 0.12, 0.13, 0.12), 0.05)
  d = smin(d, ellipsoid(x - 0.29, y - 0.74, z + 0.05, 0.085, 0.11, 0.085), 0.04)
  // cheek ruff
  d = smin(d, ellipsoid(x - 0.06, y - 0.3, Math.abs(z) - 0.17, 0.17, 0.24, 0.13), 0.1)
  return d
}
function face(x, y, z) {
  const az = Math.abs(z)
  let d = ellipsoid(x - 0.14, y - 0.5, z, 0.31, 0.25, 0.235)
  d = smin(d, cone(x, y, z, 0.24, 0.47, 0, 0.64, 0.35, 0, 0.215, 0.148), 0.14)
  d = smin(d, ellipsoid(x - 0.71, y - 0.335, z, 0.135, 0.128, 0.142), 0.08)
  d = smin(d, ellipsoid(x - 0.61, y - 0.222, z, 0.15, 0.075, 0.105), 0.05)
  d = smin(d, ellipsoid(x - 0.32, y - 0.63, az - 0.15, 0.12, 0.05, 0.07), 0.08) // brow
  d = smax(d, -ellipsoid(x - 0.35, y - 0.545, az - 0.235, 0.088, 0.062, 0.05), 0.04) // socket
  d = smax(d, -ellipsoid(x - 0.815, y - 0.385, az - 0.066, 0.05, 0.02, 0.03), 0.02) // nostril
  d = smax(d, -(Math.hypot(Math.max(Math.abs(x - 0.72) - 0.16, 0), y - 0.258 - (x - 0.7) * -0.05) - 0.011), 0.02) // mouth
  d = smax(d, -(Math.hypot(x - 0.853, z) - 0.014 - Math.max(0, y - 0.38) * 0.5), 0.02) // split lip
  // heavy upper lid and a short shelf of lashes
  const lid = ellipsoid(x - 0.34, y - 0.55, az - 0.18, 0.098, 0.082, 0.074)
  d = smin(d, smax(lid, 0.566 - y + (x - 0.34) * 0.2, 0.012), 0.014)
  return d
}
const eye = (x, y, z) => ellipsoid(x - 0.345, y - 0.545, Math.abs(z) - 0.183, 0.082, 0.068, 0.06)
const earCup = (x, y, az) => smin(
  cone(x, y, az, 0.03, 0.84, 0.21, -0.01, 1.04, 0.285, 0.045, 0.08),
  cone(x, y, az, -0.01, 1.04, 0.285, 0.03, 1.27, 0.235, 0.08, 0.018), 0.05)
function ears(x, y, z) {
  const az = Math.abs(z)
  let d = cone(x, y, az, -0.06, 0.66, 0.16, -0.1, 1.0, 0.26, 0.085, 0.108)
  d = smin(d, cone(x, y, az, -0.1, 1.0, 0.26, -0.06, 1.24, 0.25, 0.108, 0.066), 0.06)
  d = smin(d, cone(x, y, az, -0.06, 1.24, 0.25, 0.02, 1.4, 0.18, 0.066, 0.014), 0.05)
  return smax(d, -earCup(x, y, az), 0.014)
}
function tassel(x, y, z) {
  const az = Math.abs(z)
  let d = ellipsoid(x + 0.06, y - 0.79, az - 0.3, 0.05, 0.05, 0.045)
  return smin(d, cone(x, y, az, -0.06, 0.74, 0.325, -0.07, 0.5, 0.36, 0.032, 0.062), 0.02)
}
const neckAxisX = (y) => mix(-0.17, -0.02, clamp((y + 0.75) / 1.11))
function band(x, y) { return y > BAND[0] + (x - neckAxisX(y)) * 0.12 && y < BAND[1] + (x - neckAxisX(y)) * 0.12 }

const MAT = { wool: 0, face: 1, eye: 2, ear: 3, tassel: 4, band: 5 }
function scene(x, y, z, out) {
  let w = wool(x, y, z)
  if (w < 0.25) {
    if (band(x, y)) w -= 0.016
    else {
      const crown = smooth(0.62, 0.74, y)
      const f = Math.max(1 - smooth(0.25, 0.42, x), crown) * (1 + crown * 0.55) // wool thins toward the face
      w -= f * (0.042 * noise(x * 7, y * 5.4, z * 7) + 0.02 * noise(x * 15 + 4, y * 12, z * 15))
    }
  }
  const f = face(x, y, z), e = eye(x, y, z), a = ears(x, y, z), t = tassel(x, y, z)
  let d = smin(w, f, 0.05)
  d = smin(d, a, 0.04)
  d = Math.min(d, e, t)
  if (out) {
    const m = Math.min(w, f, e, a, t)
    out.mat = m === t ? MAT.tassel : m === e ? MAT.eye : m === a ? MAT.ear : m === f ? MAT.face : band(x, y) ? MAT.band : MAT.wool
    out.blend = clamp(0.5 + (f - w) / 0.16) // 0 = face, 1 = wool
  }
  return d
}

const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l) }

function renderRows({ W, H, from, to }) {
  const cy = Math.cos(VIEW.yaw), sy = Math.sin(VIEW.yaw), cp = Math.cos(VIEW.pitch), sp = Math.sin(VIEW.pitch)
  // camera basis (orthographic)
  const right = [cy, 0, -sy], fwd = [-sy * cp, -sp, -cy * cp]
  const u0 = norm([fwd[1] * right[2] - fwd[2] * right[1], fwd[2] * right[0] - fwd[0] * right[2], fwd[0] * right[1] - fwd[1] * right[0]])
  const upv = u0[1] < 0 ? u0.map((c) => -c) : u0
  const key = norm([right[0] * 0.75 + upv[0] * 0.75 - fwd[0] * 0.6, right[1] * 0.75 + upv[1] * 0.75 - fwd[1] * 0.6, right[2] * 0.75 + upv[2] * 0.75 - fwd[2] * 0.6])
  const px = VIEW.span / H
  // channels: tone, u, v, material, rim, hit
  const buf = new Float32Array(W * (to - from) * 6)
  const o = {}
  for (let j = from; j < to; j++) for (let i = 0; i < W; i++) {
    const sx = (W / 2 - i) * px + VIEW.cx, syy = (H / 2 - j) * px + VIEW.cy
    const ox = right[0] * sx + upv[0] * syy - fwd[0] * 3, oy = right[1] * sx + upv[1] * syy - fwd[1] * 3, oz = right[2] * sx + upv[2] * syy - fwd[2] * 3
    let t = 0.6, d = 1, near = 9
    for (let s = 0; s < 110 && t < 6; s++) {
      d = scene(ox + fwd[0] * t, oy + fwd[1] * t, oz + fwd[2] * t)
      if (d < near) near = d
      if (d < 0.0012) break
      t += d * 0.72
    }
    const k = ((j - from) * W + i) * 6
    if (d >= 0.004) { buf[k + 5] = -near; continue }
    const x = ox + fwd[0] * t, y = oy + fwd[1] * t, z = oz + fwd[2] * t, e = 0.004
    scene(x, y, z, o)
    const n = norm([
      scene(x + e, y, z) - scene(x - e, y, z),
      scene(x, y + e, z) - scene(x, y - e, z),
      scene(x, y, z + e) - scene(x, y, z - e)])
    const facing = -(n[0] * fwd[0] + n[1] * fwd[1] + n[2] * fwd[2])
    const lit = n[0] * key[0] + n[1] * key[1] + n[2] * key[2]
    let ao = 0
    for (let s = 1; s <= 5; s++) { const h = 0.035 * s; ao += Math.max(0, h - scene(x + n[0] * h, y + n[1] * h, z + n[2] * h)) / s }
    let sh = 1
    for (let q = 0.05, s = 0; s < 22 && q < 1.6; s++) { const h = scene(x + key[0] * q, y + key[1] * q, z + key[2] * q); sh = Math.min(sh, 9 * h / q); if (sh < 0) { sh = 0; break } q += clamp(h, 0.02, 0.12) }
    let tone = clamp(0.12 + 0.88 * Math.max(0, lit * 0.62 + 0.38) * mix(0.55, 1, clamp(sh))) * clamp(1 - ao * 3.4)
    // cut directions: rings round the neck, rings round the muzzle, blended at the cheek
    const depth = -(x * fwd[0] + y * fwd[1] + z * fwd[2])
    const curl = o.mat === MAT.wool ? 0.03 * noise(x * 6, y * 5, z * 6) + 0.013 * noise(x * 17, y * 13, z * 17) : 0
    const neckU = y - depth * 0.34 + curl
    const headU = (y - 0.45) * 0.93 + (x - 0.3) * 0.34 - depth * 0.42 + 0.45 + curl * 0.5
    const h = o.mat === MAT.ear ? 0 : smooth(-0.05, 0.5, y) * (1 - 0.35 * o.blend)
    let u = mix(neckU, headU, h)
    if (o.mat === MAT.ear) {
      u = y * 0.85 - depth * 0.5
      if (earCup(x, y, Math.abs(z)) < 0.012) tone *= 0.3 // inside the cup
    }
    if (o.mat === MAT.tassel) u = Math.atan2(z - Math.sign(z) * 0.335, x + 0.06) * 0.075
    if (o.mat === MAT.eye) {
      tone = Math.hypot(x - 0.385, y - 0.553) < 0.017 ? 1 : 0 // catchlight
    }
    buf[k] = tone; buf[k + 1] = u
    buf[k + 2] = o.mat === MAT.band ? Math.atan2(z, x - neckAxisX(y)) : (x * right[0] + z * right[2]) * 0.8 + y * 0.6
    buf[k + 3] = o.mat; buf[k + 4] = facing; buf[k + 5] = 1
    if (o.mat === MAT.band) buf[k + 1] = (y - BAND[0] - (x - neckAxisX(y)) * 0.12) / (BAND[1] - BAND[0])
  }
  return buf
}

if (!isMainThread) {
  const buf = renderRows(workerData)
  parentPort.postMessage(buf, [buf.buffer])
} else {
  const out = process.argv[2] ?? 'public/images'
  const W = 2 * Number(process.argv[3] ?? 1400) // cut at double size, then reduce
  const scale = 2 // shade at half size, cut lines at full size
  const w = Math.round(W / scale), h = Math.round(w * ASPECT), H = h * scale
  mkdirSync(out, { recursive: true })
  const lanes = Math.max(2, cpus().length - 2), chunks = lanes * 3, jobs = []
  for (let c = 0; c < chunks; c++) jobs.push({ from: Math.floor((c * h) / chunks), to: Math.floor(((c + 1) * h) / chunks) })
  const g = new Float32Array(w * h * 6)
  const file = fileURLToPath(import.meta.url)
  let next = 0
  await Promise.all(Array.from({ length: lanes }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++]
      const part = await new Promise((ok, no) => new Worker(file, { workerData: { W: w, H: h, ...job } }).once('message', ok).once('error', no))
      g.set(part, job.from * w * 6)
    }
  }))

  const at = (i, j, c) => g[(clamp(j, 0, h - 1) * w + clamp(i, 0, w - 1)) * 6 + c]
  const LINES = 58
  const ink = Buffer.alloc(W * H * 4), weave = Buffer.alloc(W * H * 4)
  const px = VIEW.span / H
  for (let J = 0; J < H; J++) for (let I = 0; I < W; I++) {
    const fx = (I + 0.5) / scale - 0.5, fy = (J + 0.5) / scale - 0.5
    const i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j
    const ni = clamp(Math.round(fx), 0, w - 1), nj = clamp(Math.round(fy), 0, h - 1)
    const hit = at(ni, nj, 5) === 1, k = (J * W + I) * 4
    ink[k] = ink[k + 1] = ink[k + 2] = weave[k] = weave[k + 1] = weave[k + 2] = 255
    if (!hit) continue
    const mat = at(ni, nj, 3)
    // interpolate only across samples of the same material
    const lerp = (c) => {
      let s = 0, q = 0
      for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
        if (at(i + di, j + dj, 5) !== 1 || at(i + di, j + dj, 3) !== mat) continue
        const f = (di ? a : 1 - a) * (dj ? b : 1 - b); s += f * at(i + di, j + dj, c); q += f
      }
      return q > 0 ? s / q : at(ni, nj, c)
    }
    const tone = lerp(0), u = lerp(1), v = lerp(2), rim = lerp(4)
    const grad = (c) => {
      const p = (x, y) => (at(x, y, 5) === 1 && at(x, y, 3) === mat ? at(x, y, c) : at(ni, nj, c))
      return Math.hypot(p(ni + 1, nj) - p(ni - 1, nj), p(ni, nj + 1) - p(ni, nj - 1)) / 2 / scale
    }
    // anti-aliased line: `width` is ink share of one period
    const line = (value, freq, width, slope) => {
      const p = value * freq, f = Math.abs(p - Math.floor(p) - 0.5) * 2
      const aa = Math.max(slope * freq * 2, 1e-4)
      if (aa > 1.6) return width
      return clamp((width - f) / aa + 0.5)
    }
    const dark = clamp((1 - Math.pow(tone, 0.8)) * 1.3 - 0.14)
    let c = 0
    if (mat === MAT.band) {
      const s = v * 7 / Math.PI, r = u, cell = Math.abs(s * 2 - Math.round(s * 2)) * 2
      const mid = Math.abs(r - 0.5) * 2, dia = cell + mid * 1.25
      const solid = mid > 0.86 ? 1 : mid > 0.76 ? 0 : dia < 0.32 ? 1 : dia < 0.55 ? 0 : dia < 0.95 ? 1 : 0.0
      weave[k + 3] = Math.round(255 * solid)
      c = line(u, 13, clamp(dark * 0.95 - 0.28), grad(1))
    } else if (mat === MAT.tassel) {
      weave[k + 3] = Math.round(255 * line(u, 60, 0.78, grad(1)))
      c = rim < 0.3 ? 0.8 : 0
    } else if (mat === MAT.eye) {
      c = tone > 0.5 ? 0 : 1
    } else {
      const freq = LINES
      c = line(u, freq, clamp(dark * 0.98, 0.05, 0.93), grad(1))
      if (dark > 0.56) c = Math.max(c, line(v, LINES * 0.8, clamp((dark - 0.56) * 1.35), grad(2)))
      const edge = smooth(0.24, 0.1, rim)
      c = Math.max(c, edge)
    }
    // plate edge: dissolve the bust into the paper
    const y01 = J / H
    const fade = smooth(1.0, 0.8, y01 + 0.02 * Math.sin(I * px * 9))
    if (fade < 1) c *= c > 1 - fade ? 1 : 0
    ink[k + 3] = Math.round(255 * clamp(c))
  }
  for (const [name, data] of [['llama-ink', ink], ['llama-weave', weave]]) {
    const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-vf', `scale=${W / 2}:-1:flags=area`, '-pix_fmt', 'ya8', '-compression_level', '9', '-pred', 'mixed', join(out, `${name}.png`)], { input: data, maxBuffer: 1 << 28 })
    if (r.status !== 0) throw new Error(String(r.stderr))
  }
  console.log(`engraved ${W / 2}x${H / 2} → ${out}`)
}
