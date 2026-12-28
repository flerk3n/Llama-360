import { matchRule, PRODUCTS } from '../lib/products'

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const between = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

/**
 * Stands in for the Flask API when there is no server to talk to. Same methods
 * and response shapes as DataBuilderService, mirroring mock mode in web.py.
 */
export default class SimulatedService {
  async interpretUseCase(usecase) {
    await wait(700)
    const rule = matchRule(usecase)
    if (rule) {
      return { data_product: rule.id, confidence: rule.confidence, reasoning: rule.reasoning, used_llm: 'business_rule' }
    }
    return {
      data_product: pick(PRODUCTS).id,
      confidence: between(0.7, 0.95),
      reasoning: 'No keyword rule matched. With the API running, Gemma 2B would read this one; here the product is picked at random.',
      used_llm: 'simulated',
    }
  }

  async generateData(dataProduct, sampleSize = 10) {
    await wait(800)
    const ids = new Set()
    while (ids.size < sampleSize) ids.add(`CUST_${Math.floor(between(10000, 99999))}`)
    return { data_product: dataProduct, records_generated: sampleSize, customer_ids: [...ids], timestamp: new Date().toISOString() }
  }

  async processCustomer() {
    await wait(1200)
    const score = (low) => between(low, 1)
    const checks = {
      completeness: { passed: true, score: score(0.8) },
      consistency: { passed: true, score: score(0.8) },
      privacy: { score: score(0.6) },
      timeliness: { passed: true, score: score(0.8) },
    }
    checks.privacy.passed = checks.privacy.score >= 0.75
    const overall = Object.values(checks).reduce((sum, c) => sum + c.score, 0) / 4
    return {
      mapping_report: { mapped_fields: Math.floor(between(5, 16)), mapping_confidence: between(0.8, 0.99), used_llm: 'simulated' },
      ingestion_report: { status: 'success', records_processed: Math.floor(between(1, 6)), timestamp: new Date().toISOString() },
      certification_report: { certification_status: checks.privacy.passed ? 'passed' : 'conditional_pass', overall_score: overall, checks },
    }
  }

  async generateReports(dataProduct, customerId) {
    await wait(800)
    const report = {
      simulated: true,
      data_product: dataProduct,
      customer_id: customerId,
      generated_at: new Date().toISOString(),
      score: Number(between(0.4, 1).toFixed(3)),
      status: pick(['approved', 'pending']),
    }
    const url = (body, type) => URL.createObjectURL(new Blob([body], { type }))
    const csv = ['field,value', ...Object.entries(report).map(([k, v]) => `${k},${v}`)].join('\n')
    return {
      json_report_url: url(JSON.stringify(report, null, 2), 'application/json'),
      csv_export_url: url(csv, 'text/csv'),
      generated_at: report.generated_at,
    }
  }

  getFullReportUrl(path) {
    return path
  }
}
