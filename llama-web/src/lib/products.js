/**
 * The four data products the API can return (see BUSINESS_RULES in web.py).
 * Each one is printed as its own denomination; colours live in index.css
 * under [data-note="<id>"].
 */
export const PRODUCTS = [
  {
    id: 'customer_360',
    name: 'Customer 360',
    keyword: 'kyc',
    confidence: 0.95,
    reasoning:
      'KYC (Know Your Customer) is part of customer identity verification and profiling, making customer_360 the most appropriate choice.',
    purpose: 'One profile per customer, for identity checks, KYC and personalisation.',
    chip: 'KYC onboarding',
    example:
      'We need to implement a comprehensive KYC solution for new customer onboarding that verifies customer identity and performs risk assessment for compliance with regulations.',
  },
  {
    id: 'loan_eligibility',
    name: 'Loan Eligibility',
    keyword: 'loan',
    confidence: 0.85,
    reasoning:
      'Loan-related use cases including approvals, terms, risk assessment, and lending decisions align with the loan_eligibility data product.',
    purpose: 'Approval and terms, worked out from a customer’s financial record.',
    chip: 'Personalised loans',
    example:
      'We need to offer personalized loan options to our customers based on their credit score and financial history.',
  },
  {
    id: 'fraud_detection',
    name: 'Fraud Detection',
    keyword: 'fraud',
    confidence: 0.9,
    reasoning:
      'Use cases mentioning fraud, suspicious activity, or security threats are best handled by the fraud_detection data product.',
    purpose: 'Suspicious activity, picked out from ordinary transactions.',
    chip: 'Fraud alerts',
    example:
      'We need to detect fraudulent transactions in real-time to protect our customers from unauthorized charges.',
  },
  {
    id: 'churn_prediction',
    name: 'Churn Prediction',
    keyword: 'churn',
    confidence: 0.85,
    reasoning:
      'Customer retention, attrition, and loyalty use cases are best addressed by the churn_prediction data product.',
    purpose: 'Who is about to leave, while there is still time to keep them.',
    chip: 'Churn risk',
    example:
      'We need to predict which savings account customers are likely to churn so the retention team can reach them first.',
  },
]

export const productById = (id) => PRODUCTS.find((p) => p.id === id)

/** Same precedence as BUSINESS_RULES in web.py: kyc, fraud, loan, churn. */
const RULE_ORDER = ['kyc', 'fraud', 'loan', 'churn']
export function matchRule(text) {
  const t = text.toLowerCase()
  const hit = RULE_ORDER.find((k) => t.includes(k))
  return hit ? PRODUCTS.find((p) => p.keyword === hit) : null
}

export const BANKING_TERMS = [
  'credit card', 'loan', 'mortgage', 'banking', 'account', 'transaction', 'payment',
  'deposit', 'withdrawal', 'transfer', 'balance', 'customer', 'fraud', 'risk',
  'investment', 'savings', 'checking', 'debit', 'credit', 'score', 'approval',
  'application', 'interest', 'rate', 'financial', 'bank', 'lending', 'borrowing',
  'debt', 'income', 'statement', 'portfolio', 'asset', 'liability', 'kyc', 'know your customer',
  'identity', 'verification', 'onboarding', 'compliance', 'regulation', 'aml', 'due diligence',
  'churn', 'retention',
]

export function isBankingUseCase(text) {
  const t = text.toLowerCase()
  return BANKING_TERMS.some((term) => t.includes(term))
}
