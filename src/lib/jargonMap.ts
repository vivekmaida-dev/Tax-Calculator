export interface JargonEntry {
  term: string
  plainEnglish: string
  whatItIs: string
  whyItMatters: string
  example: string
}

export const JARGON_MAP: Record<string, JargonEntry> = {
  'gross_total_income': {
    term: 'Gross Total Income',
    plainEnglish: 'Your total earnings before any tax saving',
    whatItIs: 'The sum of all income from all sources before any deductions',
    whyItMatters: 'This is the starting point. The government looks at this first.',
    example: 'Salary ₹12L + rent income ₹1.2L + bank interest ₹20K = Gross Total Income ₹13.4L',
  },
  'taxable_income': {
    term: 'Taxable Income',
    plainEnglish: 'The amount the government actually charges tax on after all your deductions',
    whatItIs: 'Gross Total Income minus all allowed deductions',
    whyItMatters: 'Tax is calculated only on this amount, not on your full salary',
    example: 'If you earn ₹15L and claim ₹2.5L in deductions, taxable income = ₹12.5L',
  },
  'standard_deduction': {
    term: 'Standard Deduction',
    plainEnglish: 'Free ₹75,000 cut the government gives every salaried person — no paperwork needed',
    whatItIs: 'A flat deduction automatically given to all salaried employees and pensioners',
    whyItMatters: 'Reduces your taxable income without needing any investment or proof',
    example: 'Salary ₹10L → automatically reduced to ₹9.25L taxable before any other calculation',
  },
  '80c': {
    term: 'Section 80C',
    plainEnglish: 'Tax savings bucket — put money in PF, PPF, ELSS, LIC, or home loan and save tax on up to ₹1.5 lakh',
    whatItIs: 'A deduction for specific investments and payments, up to ₹1.5 lakh per year',
    whyItMatters: 'If you invest ₹1.5L in 80C instruments, you save ₹15,000-₹45,000 in tax depending on your slab',
    example: 'EPF ₹60K + PPF ₹50K + LIC ₹40K = ₹1.5L → full ₹1.5L deduction claimed',
  },
  '80d': {
    term: 'Section 80D',
    plainEnglish: 'Health insurance premium deduction — buying insurance saves you tax too',
    whatItIs: 'Deduction for health insurance premiums paid for yourself, family, and parents',
    whyItMatters: 'Health insurance saves you in two ways: protects your health AND reduces your tax',
    example: 'Health insurance premium ₹18,000 for self + ₹22,000 for parents = ₹40,000 deduction',
  },
  'hra': {
    term: 'HRA Exemption',
    plainEnglish: 'If you pay rent AND get House Rent Allowance, part of that allowance is completely tax-free',
    whatItIs: 'The tax-exempt portion of the House Rent Allowance component in your salary',
    whyItMatters: 'Can save significant tax for people paying high rent in metro cities',
    example: 'Basic ₹50K/month, HRA received ₹20K, rent paid ₹25K in Mumbai → exempt ₹20K/month',
  },
  'tds': {
    term: 'TDS',
    plainEnglish: 'Tax your employer or bank already deducted before paying you — tax paid in advance on your behalf',
    whatItIs: 'Tax Deducted at Source — deducted directly before you receive income',
    whyItMatters: 'TDS already paid reduces your remaining tax liability when filing ITR',
    example: 'Your employer deducts ₹15,000/month as TDS = ₹1.8L TDS for the year',
  },
  '87a': {
    term: '87A Rebate',
    plainEnglish: 'If you earn below ₹12 lakh (new regime), the government gives back your entire tax — you pay zero',
    whatItIs: 'A rebate that reduces your total tax to zero if your taxable income is below a threshold',
    whyItMatters: 'Many people with income up to ₹12L pay zero tax in the new regime because of this',
    example: 'Income ₹11L in new regime → slab tax ₹60,000 → 87A rebate ₹60,000 → Final tax = ₹0',
  },
  'surcharge': {
    term: 'Surcharge',
    plainEnglish: 'Extra tax charged only on people earning more than ₹50 lakh per year',
    whatItIs: 'An additional percentage on your income tax, only for high earners',
    whyItMatters: 'Can add 10-25% extra on top of your regular tax if you earn over ₹50L',
    example: 'Income ₹60L → income tax ₹12L → 10% surcharge ₹1.2L → total increases to ₹13.2L',
  },
  'cess': {
    term: 'Cess',
    plainEnglish: 'An extra 4% everyone pays on their tax — goes to health and education government funds',
    whatItIs: 'Health and Education Cess at 4% on income tax + surcharge',
    whyItMatters: 'Even after all deductions and rebates, this 4% is always added',
    example: 'Tax ₹50,000 + 4% cess ₹2,000 = Total tax ₹52,000',
  },
  'ltcg': {
    term: 'LTCG',
    plainEnglish: 'Long-term profit — profit from selling something you held for more than 1-2 years (taxed lower)',
    whatItIs: 'Long Term Capital Gains — profit from assets held beyond a minimum period',
    whyItMatters: 'Taxed at a lower rate (10-12.5%) compared to short-term gains',
    example: 'Shares bought Jan 2023, sold Feb 2025 (held 25 months) → LTCG taxed at 12.5%',
  },
  'stcg': {
    term: 'STCG',
    plainEnglish: 'Short-term profit — profit from selling something you held for less than 1-2 years (taxed higher)',
    whatItIs: 'Short Term Capital Gains — profit from assets sold before the minimum holding period',
    whyItMatters: 'Taxed at 20% for equity, which is higher than LTCG rates',
    example: 'Shares bought Jan 2025, sold July 2025 (held 6 months) → STCG taxed at 20%',
  },
  'advance_tax': {
    term: 'Advance Tax',
    plainEnglish: 'Tax you pay in installments during the year if TDS does not cover your full tax bill',
    whatItIs: 'Quarterly tax payments you make directly to the government in installments',
    whyItMatters: 'If you don\'t pay advance tax when required, you pay extra interest (1%/month)',
    example: 'Freelancer earning ₹20L/year with no TDS must pay ₹X in June, Sep, Dec, March',
  },
  'form16': {
    term: 'Form 16',
    plainEnglish: 'Your employer\'s official yearly tax statement — like a report card showing your salary and tax paid',
    whatItIs: 'A certificate issued by your employer showing annual salary details and TDS deducted',
    whyItMatters: 'The primary document for filing your income tax return as a salaried person',
    example: 'Infosys gives you Form 16 in April showing ₹18L salary and ₹1.8L TDS deducted',
  },
  'form26as': {
    term: 'Form 26AS',
    plainEnglish: 'The government\'s own record of all tax collected on your behalf',
    whatItIs: 'A consolidated annual tax statement from the Income Tax department showing all TDS/TCS',
    whyItMatters: 'Must match with Form 16 — any mismatch can trigger a tax notice',
    example: 'Shows TDS from employer ₹1.8L + TDS on FD interest ₹3K + advance tax ₹50K paid',
  },
  'old_regime': {
    term: 'Old Tax Regime',
    plainEnglish: 'The traditional tax system — higher rates but you can claim lots of deductions (HRA, home loan, 80C)',
    whatItIs: 'The original tax structure with higher rates but allowance for most deductions',
    whyItMatters: 'Better for people with high investments, home loan, or HRA who want to reduce taxable income',
    example: 'Income ₹15L → deductions ₹4L → taxable ₹11L → pays less if deductions are large',
  },
  'new_regime': {
    term: 'New Tax Regime',
    plainEnglish: 'The simpler modern system — lower rates but fewer deductions. Better if you don\'t invest much.',
    whatItIs: 'Simplified tax system introduced in 2020 with lower slab rates but limited deductions',
    whyItMatters: 'Easier to understand and file, and often better for young earners with fewer investments',
    example: 'Income ₹15L in new regime → no deductions but lower rates → straightforward calculation',
  },
  'vda': {
    term: 'VDA / Crypto',
    plainEnglish: 'Crypto and NFTs — taxed at a flat 30% always. Losses cannot reduce tax on anything else.',
    whatItIs: 'Virtual Digital Assets — any cryptocurrency, NFT, or similar digital asset',
    whyItMatters: '30% flat tax regardless of how long you held it, and losses are ring-fenced',
    example: 'Bitcoin profit ₹1L → tax ₹30,000. Ethereum loss ₹50K → cannot reduce Bitcoin tax.',
  },
}
