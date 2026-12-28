import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Guilloche from '../components/Guilloche'
import Icon from '../components/Icon'
import Logo, { Mark } from '../components/Logo'
import Note from '../components/Note'
import { matchRule, PRODUCTS, productById } from '../lib/products'

const REPO = 'https://github.com/flerk3n/Llama-360'

function Hero({ product, setProduct }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const rule = matchRule(text)

  const change = (value) => {
    setText(value)
    const match = matchRule(value)
    if (match) setProduct(match.id)
  }
  const submit = (e) => {
    e.preventDefault()
    navigate(text.trim() ? `/studio?q=${encodeURIComponent(text.trim())}` : '/studio')
  }

  return (
    <header className="hero">
      <nav className="nav" aria-label="Main">
        <Link to="/" className="logo-link" aria-label="Llama 360 home"><Logo size={40} /></Link>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#products">Data products</a>
          <a href="#architecture">Architecture</a>
          <a href={REPO}>GitHub</a>
        </div>
        <Link to="/studio" className="btn btn-solid">Open the studio</Link>
      </nav>

      <div className="hero-art" aria-hidden="true">
        <Guilloche seed={text || product} repaintKey={product} className="hero-rosette" />
        <span className="hero-specimen">Specimen</span>
        <span className="llama hero-llama"><i className="llama-weave" /><i className="llama-ink" /></span>
      </div>

      <div className="hero-copy">
        <h1>Banking data, minted from a sentence.</h1>
        <p>
          Describe a use case. Llama 360 picks the data product, generates synthetic customers,
          maps the fields and certifies the result, using language models on your own machine.
        </p>
        <form className="ask" onSubmit={submit}>
          <label htmlFor="ask" className="sr-only">Describe a banking use case</label>
          <input id="ask" value={text} onChange={(e) => change(e.target.value)} placeholder="We need to verify new customers…" autoComplete="off" />
          <button type="submit" className="btn btn-solid">Mint it <Icon name="arrow" /></button>
        </form>
        <div className="chips" role="group" aria-label="Example use cases">
          {PRODUCTS.map((p) => (
            <button key={p.id} type="button" className="chip" aria-pressed={product === p.id} onClick={() => { setText(p.example); setProduct(p.id) }}>
              {p.chip}
            </button>
          ))}
        </div>
        <p className="hero-reading" aria-live="polite">
          {!text && 'Pick an example, or type your own and watch the plate recut.'}
          {text && rule && <>Reads as <code>{rule.id}</code> with {Math.round(rule.confidence * 100)}% confidence.</>}
          {text && !rule && 'No keyword rule for this one, so Gemma 2B reads it in the studio.'}
        </p>
      </div>
    </header>
  )
}

const PASSES = [
  {
    title: 'Read the sentence',
    body: 'Known banking terms like KYC, fraud, loan or churn match a rule straight away. Anything else goes to Gemma 2B, which chooses one of four data products and explains why.',
    endpoint: '/api/interpret-usecase',
  },
  {
    title: 'Number the customers',
    body: 'A batch of synthetic customers is generated for that product, so you can build and test without touching a real account.',
    endpoint: '/api/generate-data',
  },
  {
    title: 'Map the fields',
    body: 'Pick a customer to run through the pipeline. Phi-3 Mini matches source fields to the product’s schema by meaning, not by column name.',
    endpoint: '/api/process-customer',
  },
  {
    title: 'Seal and export',
    body: 'Every run is scored for completeness, consistency, privacy and timeliness, and the note gets its seal. Then it leaves as JSON for systems and CSV for people.',
    endpoint: '/api/generate-reports',
  },
]

function Exhibit({ step, product }) {
  const p = productById(product)
  if (step === 0) {
    return (
      <pre className="exhibit"><code>{`{
  "data_product": "${p.id}",
  "confidence": ${p.confidence},
  "used_llm": "business_rule"
}`}</code></pre>
    )
  }
  if (step === 1) {
    return (
      <ul className="exhibit exhibit-ids">
        {['CUST_36036', 'CUST_18842', 'CUST_70915', 'CUST_52207', 'CUST_94410', 'CUST_27631'].map((id, i) => (
          <li key={id} className={i === 0 ? 'is-picked' : ''}>{id}</li>
        ))}
      </ul>
    )
  }
  if (step === 2) {
    return (
      <table className="exhibit exhibit-map">
        <thead><tr><th>Source field</th><th>Target field</th></tr></thead>
        <tbody>
          {[['CUST_NM', 'full_name'], ['DOB', 'date_of_birth'], ['ADDR_LN1', 'street_address'], ['ACCT_OPN_DT', 'account_opened_at']].map(([a, b]) => (
            <tr key={a}><td>{a}</td><td><Icon name="arrow" size={14} />{b}</td></tr>
          ))}
        </tbody>
      </table>
    )
  }
  return (
    <ul className="exhibit exhibit-checks">
      {[['Completeness', 0.97], ['Consistency', 0.94], ['Privacy', 0.91], ['Timeliness', 0.96]].map(([name, score]) => (
        <li key={name}><Icon name="check" size={16} />{name}<span>{score.toFixed(2)}</span></li>
      ))}
    </ul>
  )
}

function Press({ product }) {
  const [active, setActive] = useState(0)
  const steps = useRef([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.step))),
      { rootMargin: '-55% 0px -44% 0px' },
    )
    steps.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section className="press" id="how">
      <div className="press-head">
        <h2>Four passes through the press</h2>
        <p>A banknote isn’t printed in one go. Neither is a data product: each stage lays down one plate, and you can stop and look after every one.</p>
      </div>
      <div className="press-body">
        <div className="press-note">
          <Note product={product} passes={active + 1} fields={12} />
          <p>Sample output. The customers are invented.</p>
        </div>
        <ol className="press-steps">
          {PASSES.map((pass, i) => (
            <li key={pass.title} ref={(el) => { steps.current[i] = el }} data-step={i} className={active === i ? 'is-active' : ''}>
              <h3>{pass.title}</h3>
              <p>{pass.body}</p>
              <Exhibit step={i} product={product} />
              <code className="endpoint">POST {pass.endpoint}</code>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Series() {
  return (
    <section className="series" id="products">
      <h2>One series, four denominations</h2>
      <ul>
        {PRODUCTS.map((p) => (
          <li key={p.id} data-note={p.id}>
            <Link to={`/studio?q=${encodeURIComponent(p.example)}`}>
              <Guilloche seed={p.id} density={0.9} className="series-rosette" />
              <h3>{p.name}</h3>
              <p>{p.purpose}</p>
              <span className="series-go">Try “{p.chip}” <Icon name="arrow" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Architecture() {
  return (
    <section className="arch" id="architecture">
      <div className="arch-head">
        <h2>Two small models, one machine</h2>
        <p>
          Reading intent and mapping schemas are different jobs, so they go to different models.
          Both run through Ollama on localhost. Your prompts don’t go to a hosted model.
        </p>
      </div>
      <div className="arch-map">
        <div className="arch-node">
          <h3>React studio</h3>
          <p>Takes the sentence, shows every stage</p>
          <code>:3000</code>
        </div>
        <Icon name="arrow" size={28} />
        <div className="arch-node">
          <h3>Flask API</h3>
          <p>Rules first, then models, then reports</p>
          <code>:5000</code>
        </div>
        <Icon name="arrow" size={28} />
        <div className="arch-models">
          <div className="arch-node arch-hot">
            <h3>Gemma 2B</h3>
            <p>Reads the use case and picks the product</p>
          </div>
          <div className="arch-node arch-hot">
            <h3>Phi-3 Mini</h3>
            <p>Maps source fields to the target schema</p>
          </div>
          <code>Ollama :11434</code>
        </div>
      </div>
    </section>
  )
}

const COMMANDS = `git clone ${REPO}.git
cd Llama-360/llama-web
npm install && npm run dev`

function Close() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(COMMANDS)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked: the text is selectable */ }
  }
  return (
    <footer className="close">
      <Guilloche seed="the end of the roll" className="close-rosette" />
      <div className="close-main">
        <h2>Print your own.</h2>
        <p>The studio runs without any keys or models. Add Flask and Ollama when you want the real pipeline behind it.</p>
        <div className="terminal">
          <pre><code>{COMMANDS}</code></pre>
          <button type="button" className="btn btn-ghost" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="close-actions">
          <Link to="/studio" className="btn btn-solid">Open the studio</Link>
          <a href={REPO} className="btn btn-line">Read the source</a>
        </div>
      </div>
      <div className="close-foot">
        <Mark size={44} />
        <span>© {new Date().getFullYear()} Llama 360</span>
        <a href={REPO}>GitHub</a>
        <a href="https://linkedin.com/in/flerk3n">LinkedIn</a>
        <a href="mailto:harshrj.dev@gmail.com">Email</a>
      </div>
    </footer>
  )
}

export default function Landing() {
  const [product, setProduct] = useState('customer_360')
  return (
    <div className="landing" data-note={product}>
      <Hero product={product} setProduct={setProduct} />
      <main>
        <Press product={product} />
        <Series />
        <Architecture />
      </main>
      <Close />
    </div>
  )
}
