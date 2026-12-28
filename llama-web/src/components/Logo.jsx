/** The seal: a llama in profile, struck on a scalloped coin. */
export function Mark({ size = 36, className = '', title }) {
  return (
    <svg
      viewBox="0 0 64 64" width={size} height={size} className={className}
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}
    >
      <path className="mark-coin" d={COIN} />
      <g clipPath="url(#llama-coin)">
        <path className="mark-llama" d={LLAMA} />
        <path className="mark-band" d={BAND} />
      </g>
      <path className="mark-coin" d={EYE} />
      <clipPath id="llama-coin"><circle cx="32" cy="32" r="28.4" /></clipPath>
    </svg>
  )
}

export default function Logo({ size = 36 }) {
  return (
    <span className="logo">
      <Mark size={size} />
      <span className="logo-word">Llama 360</span>
    </span>
  )
}

export const COIN = (() => {
  const pts = []
  for (let i = 0; i < 288; i++) {
    const a = (i / 288) * Math.PI * 2
    const r = 31 + 0.95 * Math.cos(a * 24)
    pts.push(`${(32 + r * Math.cos(a)).toFixed(2)} ${(32 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
})()
export const LLAMA =
  'M25.5 64C27.6 57 28.4 51 27.8 44.6C25 45.9 20.6 46.3 16.6 45.6C13.6 45 12 43.2 12.2 41.1C10.6 40.2 9.9 38.6 10.1 36.6C10.4 33.4 12.7 31.4 15.9 30.3C18.9 29.2 20.8 27.4 22 24.6C21.5 21.6 23.3 19 26.2 18.4C25.3 13.6 26 8.6 28.7 4.4C31.6 7.6 33 11.9 32.9 16.7C34.1 16.7 35.2 17 36.2 17.5C35.9 12.4 37 7.7 40.2 3.9C43.4 8.6 44.2 15 42.3 21.1C44.9 25 45.6 29.9 45.5 35C45.4 44 48.6 54 55 64Z'
export const BAND = 'M27.6 48.6C33.4 50.2 40.6 50 47.2 47.6L49.2 53.4C42 56 33.6 56.4 27 54.6Z'
export const EYE = 'M22.6 31.3L30.4 29.9C30.3 33 28.6 34.9 26.3 34.9C24.2 34.9 22.8 33.5 22.6 31.3Z'
