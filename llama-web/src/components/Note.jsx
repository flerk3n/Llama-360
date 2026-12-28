import Guilloche from './Guilloche'
import { Mark } from './Logo'
import { productById } from '../lib/products'

const SEALS = { passed: 'Certified', conditional_pass: 'Conditional', failed: 'Failed' }

/**
 * A data product, issued as a specimen banknote. Plates go down in press order,
 * so a half-finished run looks like a half-printed note:
 *   1 background and denomination   the use case is read
 *   2 serial numbers                synthetic customers exist
 *   3 portrait                      fields are mapped
 *   4 seal                          certification is in
 */
export default function Note({ product = 'customer_360', seed, passes = 4, serial = 'CUST_36036', fields, status = 'passed', className = '' }) {
  const p = productById(product)
  const on = (n) => (passes >= n ? 'is-printed' : '')
  const label = passes === 0
    ? 'Blank note, nothing issued yet'
    : `Specimen note for ${p?.name ?? product}${passes >= 2 ? `, serial ${serial}` : ''}${passes >= 4 ? `, ${SEALS[status] ?? status}` : ''}`
  return (
    <div className={`note ${className}`} data-note={product} role="img" aria-label={label}>
      <div className="note-face" aria-hidden="true">
        <div className="note-watermark"><span className="llama"><i className="llama-ink" /></span></div>
        <div className={`note-plate note-ground ${on(1)}`}>
          <Guilloche seed={seed ?? product} repaintKey={product} density={0.8} weight={0.7} className="note-rosette" />
          <Guilloche seed={`${product}-small`} repaintKey={product} density={0.55} weight={0.6} className="note-rosette-small" />
          <span className="note-title">{p?.name ?? product}</span>
          <span className="note-value">360</span>
          <span className="note-micro">{`${product} `.repeat(24)}</span>
        </div>
        <div className={`note-plate note-serials ${on(2)}`}>
          <span>{serial}</span>
          <span>{serial}</span>
        </div>
        <div className={`note-plate note-portrait ${on(3)}`}>
          <span className="llama"><i className="llama-weave" /><i className="llama-ink" /></span>
          {fields != null && <span className="note-fields">{fields} fields mapped</span>}
        </div>
        <div className={`note-plate note-seal ${on(4)}`} data-status={status}>
          <Mark size="100%" />
          <span>{SEALS[status] ?? status}</span>
        </div>
        <span className="note-specimen">Specimen</span>
      </div>
    </div>
  )
}
