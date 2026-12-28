import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import Logo from '../components/Logo'
import Note from '../components/Note'
import { BANKING_TERMS, isBankingUseCase, PRODUCTS, productById } from '../lib/products'
import DataBuilderService from '../services/DataBuilderService'
import SimulatedService from '../services/SimulatedService'

const STEPS = ['Use case', 'Customers', 'Processing', 'Reports']
const MODELS = {
  business_rule: 'Matched by keyword rule',
  fallback_rule: 'Matched by keyword rule',
  error_fallback: 'Best guess after an error',
  simulated: 'Simulated',
}
const readBy = (id) => MODELS[id] ?? (id ? `Read by ${id}` : null)
const percent = (n) => `${(n * 100).toFixed(1)}%`
const CERT = { passed: 'Passed', conditional_pass: 'Conditional pass', failed: 'Failed' }

const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
const EMPTY = { reading: null, batch: null, customer: '', run: null, reports: null }

export default function Studio({ user, simulated, onLeave }) {
  const [params] = useSearchParams()
  const [step, setStep] = useState(0)
  const [useCase, setUseCase] = useState(params.get('q') ?? '')
  const [result, setResult] = useState(EMPTY)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [invalid, setInvalid] = useState(false)
  // 'checking' | 'live' | 'guest' | 'offline'
  const [link, setLink] = useState(simulated ? 'guest' : 'checking')
  const heading = useRef(null)
  const firstRender = useRef(true)

  const service = useMemo(() => (link === 'live' ? new DataBuilderService() : new SimulatedService()), [link])

  const connect = useCallback(async () => {
    // A deployed copy with no API address has nothing to ring.
    if (!isLocal && !import.meta.env.VITE_API_URL) return setLink('offline')
    setLink('checking')
    try {
      await new DataBuilderService().checkHealth()
      setLink('live')
    } catch {
      setLink('offline')
    }
  }, [])
  useEffect(() => { setLink('guest'); if (!simulated) connect() }, [simulated, connect])

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    heading.current?.focus()
  }, [step])

  const run = async (label, work) => {
    setBusy(label)
    setError('')
    try {
      await work()
    } catch (e) {
      setError(`${label} didn’t finish: ${e.message}. Nothing was lost, so you can try again.`)
    } finally {
      setBusy('')
    }
  }

  const edit = (text) => {
    setUseCase(text)
    setInvalid(false)
    setError('')
    if (result.reading) setResult(EMPTY)
  }
  const interpret = (e) => {
    e.preventDefault()
    const text = useCase.trim()
    if (!isBankingUseCase(text)) return setInvalid(true)
    return run('Reading the use case', async () => {
      const reading = await service.interpretUseCase(text)
      setResult({ ...EMPTY, reading })
    })
  }
  const generate = () => run('Generating customers', async () => {
    const batch = await service.generateData(result.reading.data_product)
    setResult((r) => ({ ...EMPTY, reading: r.reading, batch, customer: batch.customer_ids?.[0] ?? '' }))
    setStep(1)
  })
  const process = () => run('Processing the customer', async () => {
    const next = await service.processCustomer(result.reading.data_product, result.customer)
    setResult((r) => ({ ...r, run: next, reports: null }))
    setStep(2)
  })
  const report = () => run('Writing the reports', async () => {
    const reports = await service.generateReports(result.reading.data_product, result.customer)
    setResult((r) => ({ ...r, reports }))
    setStep(3)
  })
  const restart = () => { setResult(EMPTY); setUseCase(''); setError(''); setStep(0) }

  const { reading, batch, customer, run: processed, reports } = result
  const reached = reports ? 3 : processed ? 2 : batch ? 1 : 0
  const product = reading?.data_product ?? 'customer_360'
  const productName = productById(product)?.name ?? product
  const cert = processed?.certification_report
  const passes = !reading ? 0 : !batch ? 1 : !processed ? 2 : reports ? 4 : 3
  const file = `${product}_${customer}`

  return (
    <div className="studio" data-note={product} aria-busy={Boolean(busy)}>
      <header className="studio-bar">
        <Link to="/" className="logo-link" aria-label="Llama 360 home"><Logo size={32} /></Link>
        <span className="link-state" data-state={link}>
          {{ checking: 'Looking for the API…', live: 'Connected to the API', guest: 'Simulated data', offline: 'Simulated data' }[link]}
        </span>
        {user && (
          <span className="who">
            {user.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.hidden = true }} />}
            <span>{user.displayName || user.email || 'Signed in'}</span>
          </span>
        )}
        {onLeave && <button type="button" className="btn btn-quiet" onClick={onLeave}>{user ? 'Sign out' : 'Leave guest mode'}</button>}
      </header>

      {link === 'offline' && (
        <p className="studio-notice">
          <Icon name="alert" />
          <span>
            {isLocal || import.meta.env.VITE_API_URL
              ? <>The Flask API isn’t answering, so results are simulated in your browser. Start it with <code>python web.py</code>.</>
              : 'This copy has no API behind it, so results are simulated in your browser.'}
          </span>
          {(isLocal || import.meta.env.VITE_API_URL) && <button type="button" className="btn btn-quiet" onClick={connect} disabled={Boolean(busy)}>Try again</button>}
        </p>
      )}

      <div className="studio-grid">
        <nav className="rail" aria-label="Stages">
          <ol>
            {STEPS.map((name, i) => (
              <li key={name}>
                <button type="button" disabled={i > reached || Boolean(busy)} aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)}>
                  <span className="rail-dot">{i < step || (i <= reached && i !== step) ? <Icon name="check" size={14} /> : i + 1}</span>
                  {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <main className="stage">
          {error && <p className="alert" role="alert">{error}</p>}

          {step === 0 && (
            <>
              <h1 ref={heading} tabIndex={-1}>What do you need the data for?</h1>
              <p className="lede">Write it the way you’d say it to a colleague. One or two sentences is plenty.</p>
              <div className="chips" role="group" aria-label="Example use cases">
                {PRODUCTS.map((p) => (
                  <button key={p.id} type="button" className="chip" aria-pressed={useCase === p.example} onClick={() => edit(p.example)} disabled={Boolean(busy)}>{p.chip}</button>
                ))}
              </div>
              <form onSubmit={interpret}>
                <label htmlFor="usecase">Use case</label>
                <textarea
                  id="usecase" rows={4} value={useCase} onChange={(e) => edit(e.target.value)} disabled={Boolean(busy)}
                  aria-invalid={invalid} aria-describedby={invalid ? 'usecase-error' : undefined}
                  placeholder="We need to offer personalised loan options based on credit score"
                />
                {invalid && (
                  <div className="field-error" id="usecase-error" role="alert">
                    <p>That doesn’t mention anything banking-related yet. Try including a term such as loan, account, payment or KYC.</p>
                    <details>
                      <summary>See every term it recognises</summary>
                      <p>{BANKING_TERMS.join(', ')}</p>
                    </details>
                  </div>
                )}
                {!reading && (
                  <button type="submit" className="btn btn-solid" disabled={Boolean(busy) || !useCase.trim() || link === 'checking'}>
                    {busy ? `${busy}…` : 'Interpret use case'}
                  </button>
                )}
              </form>
              {reading && (
                <section className="reading" aria-live="polite">
                  <h2>{productName}</h2>
                  <p>{reading.reasoning}</p>
                  <dl>
                    <div><dt>Confidence</dt><dd>{percent(reading.confidence)}</dd></div>
                    <div><dt>How it was read</dt><dd>{readBy(reading.used_llm) ?? 'Not reported'}</dd></div>
                  </dl>
                  <button type="button" className="btn btn-solid" onClick={generate} disabled={Boolean(busy)}>{busy ? `${busy}…` : 'Generate synthetic customers'}</button>
                </section>
              )}
            </>
          )}

          {step === 1 && batch && (
            <>
              <h1 ref={heading} tabIndex={-1}>Choose a customer</h1>
              <p className="lede">{batch.records_generated} synthetic customers are ready for {productName}. Pick one to send through the pipeline.</p>
              <fieldset className="ids" disabled={Boolean(busy)}>
                <legend className="sr-only">Synthetic customers</legend>
                {batch.customer_ids.map((id) => (
                  <label key={id}>
                    <input
                      type="radio" name="customer" value={id} checked={customer === id}
                      onChange={() => setResult((r) => ({ ...r, customer: id, run: null, reports: null }))}
                    />
                    <span>{id}</span>
                  </label>
                ))}
              </fieldset>
              <button type="button" className="btn btn-solid" onClick={process} disabled={!customer || Boolean(busy)}>{busy ? `${busy}…` : `Process ${customer}`}</button>
            </>
          )}

          {step === 2 && processed && (
            <>
              <h1 ref={heading} tabIndex={-1}>{customer} is through the pipeline</h1>
              <dl className="facts">
                <div><dt>Fields mapped</dt><dd>{processed.mapping_report.mapped_fields}</dd></div>
                <div><dt>Mapped by</dt><dd>{MODELS[processed.mapping_report.used_llm] ?? processed.mapping_report.used_llm ?? 'Not reported'}</dd></div>
                <div><dt>Ingestion</dt><dd>{processed.ingestion_report.status === 'success' ? 'Succeeded' : processed.ingestion_report.status}</dd></div>
              </dl>
              {cert && (
                <section className="cert" data-status={cert.certification_status}>
                  <h2>Certification: {CERT[cert.certification_status] ?? cert.certification_status}</h2>
                  <table>
                    <thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Score</th></tr></thead>
                    <tbody>
                      {Object.entries(cert.checks).map(([name, check]) => (
                        <tr key={name} data-passed={check.passed}>
                          <th scope="row">{name}</th>
                          <td><span className="verdict"><Icon name={check.passed ? 'check' : 'cross'} size={16} />{check.passed ? 'Passed' : 'Failed'}</span></td>
                          <td>{check.score.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
              <button type="button" className="btn btn-solid" onClick={report} disabled={Boolean(busy)}>{busy ? `${busy}…` : 'Generate reports'}</button>
            </>
          )}

          {step === 3 && reports && (
            <>
              <h1 ref={heading} tabIndex={-1}>Your reports are ready</h1>
              <p className="lede">Both files describe {customer} as a {productName} record.</p>
              <ul className="files">
                {[['json', 'JSON report', 'For systems and pipelines', reports.json_report_url], ['csv', 'CSV export', 'For spreadsheets and BI tools', reports.csv_export_url]].map(([ext, name, hint, url]) => (
                  <li key={ext}>
                    <div><strong>{name}</strong><span>{hint}</span></div>
                    <a className="btn btn-solid" href={service.getFullReportUrl(url)} download={`${file}.${ext}`} target="_blank" rel="noopener noreferrer"><Icon name="download" /> Download {ext.toUpperCase()}</a>
                  </li>
                ))}
              </ul>
              <button type="button" className="btn btn-line" onClick={restart}>Start a new use case</button>
            </>
          )}
        </main>

        <aside className="proof" aria-label="Specimen note">
          <Note
            product={product} seed={useCase || product} passes={passes} serial={customer || 'CUST_00000'}
            fields={processed?.mapping_report.mapped_fields} status={cert?.certification_status ?? 'passed'}
          />
          <p>{['Your note prints here as each stage finishes.', 'Background and denomination down.', 'Serial numbers down.', 'Portrait down. Reports add the seal.', 'Printed and sealed.'][passes]}</p>
        </aside>
      </div>
    </div>
  )
}
