import { useEffect, useRef } from 'react'
import { mixPlates, plate, trace } from '../lib/guilloche'

const easeOut = (t) => 1 - Math.pow(1 - t, 4)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A rosette that recuts itself when `seed` changes. Draws in the inherited
 * text colour, and only animates while something is changing.
 */
export default function Guilloche({ seed, repaintKey, density = 1, weight = 0.9, className = '' }) {
  const ref = useRef(null)
  const state = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const s = { now: plate(seed), raf: 0, size: 0 }
    state.current = s

    s.draw = () => {
      const { size } = s
      if (!size) return
      ctx.clearRect(0, 0, size, size)
      ctx.strokeStyle = getComputedStyle(canvas).color
      ctx.lineWidth = weight * Math.min(window.devicePixelRatio || 1, 2)
      const c = size / 2
      const R = c * 0.985
      trace(s.now, size > 700 ? 480 : 300, density, (p) => {
        ctx.beginPath()
        ctx.moveTo(c + p[0] * R, c + p[1] * R)
        for (let i = 2; i < p.length; i += 2) ctx.lineTo(c + p[i] * R, c + p[i + 1] * R)
        ctx.stroke()
      })
    }

    const observer = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = Math.min(2000, Math.round(entry.contentRect.width * dpr))
      if (size === s.size) return
      s.size = canvas.width = canvas.height = size
      s.draw()
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(s.raf)
    }
    // The seed is only read for the first plate; later seeds tween below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [density, weight])

  useEffect(() => {
    const s = state.current
    const from = s.now
    const to = plate(seed)
    const span = reduced() ? 0 : 900
    const start = performance.now()
    cancelAnimationFrame(s.raf)
    const tick = (time) => {
      const t = span ? Math.min(1, Math.max(0, time - start) / span) : 1
      s.now = mixPlates(from, to, easeOut(t))
      s.draw()
      if (t < 1) s.raf = requestAnimationFrame(tick)
    }
    s.raf = requestAnimationFrame(tick)
  }, [seed, repaintKey])

  return <canvas ref={ref} aria-hidden="true" className={`guilloche ${className}`} />
}
