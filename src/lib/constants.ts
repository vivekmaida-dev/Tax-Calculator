export const FY = '2025-26'
export const AY = '2026-27'

// New Regime slabs FY 2025-26 (Budget 2025)
export const NEW_REGIME_SLABS = [
  { from: 0, to: 400000, rate: 0 },
  { from: 400000, to: 800000, rate: 5 },
  { from: 800000, to: 1200000, rate: 10 },
  { from: 1200000, to: 1600000, rate: 15 },
  { from: 1600000, to: 2000000, rate: 20 },
  { from: 2000000, to: 2400000, rate: 25 },
  { from: 2400000, to: Infinity, rate: 30 },
]

// Old Regime slabs FY 2025-26
export const OLD_REGIME_SLABS = [
  { from: 0, to: 250000, rate: 0 },
  { from: 250000, to: 500000, rate: 5 },
  { from: 500000, to: 1000000, rate: 20 },
  { from: 1000000, to: Infinity, rate: 30 },
]

export const SENIOR_CITIZEN_BASIC_EXEMPTION = 300000
export const SUPER_SENIOR_CITIZEN_BASIC_EXEMPTION = 500000

// Standard deductions
export const STANDARD_DEDUCTION_NEW = 75000
export const STANDARD_DEDUCTION_OLD = 50000

// 87A rebate
export const REBATE_87A_NEW_LIMIT = 1200000 // income <= 12L
export const REBATE_87A_NEW_MAX = 60000
export const REBATE_87A_OLD_LIMIT = 500000  // income <= 5L
export const REBATE_87A_OLD_MAX = 12500

// Surcharge brackets (applies on income tax before cess)
export const SURCHARGE_BRACKETS = [
  { above: 0, below: 5000000, rate: 0 },
  { above: 5000000, below: 10000000, rate: 10 },
  { above: 10000000, below: 20000000, rate: 15 },
  { above: 20000000, below: 50000000, rate: 25 },
  { above: 50000000, below: Infinity, rate: 37 }, // old regime only; new regime capped at 25%
]
export const SURCHARGE_NEW_REGIME_MAX_RATE = 25
export const CESS_RATE = 4 // percent

// Capital gains dates
export const CG_RATE_CHANGE_DATE = new Date('2024-07-23')
export const GRANDFATHERING_DATE = new Date('2018-01-31')

// Equity CG rates
export const EQUITY_STCG_BEFORE_JULY23 = 15
export const EQUITY_STCG_AFTER_JULY23 = 20
export const EQUITY_LTCG_BEFORE_JULY23_RATE = 10
export const EQUITY_LTCG_BEFORE_JULY23_EXEMPTION = 100000
export const EQUITY_LTCG_AFTER_JULY23_RATE = 12.5
export const EQUITY_LTCG_AFTER_JULY23_EXEMPTION = 125000
export const EQUITY_LTCG_HOLDING_MONTHS = 12

// Property CG rates
export const PROPERTY_LTCG_RATE_WITH_INDEXATION = 20
export const PROPERTY_LTCG_RATE_WITHOUT_INDEXATION = 12.5
export const PROPERTY_LTCG_HOLDING_MONTHS = 24

// Debt MF pivot date
export const DEBT_MF_PIVOT_DATE = new Date('2023-04-01')
export const DEBT_MF_LTCG_HOLDING_MONTHS = 36

// VDA / Crypto
export const VDA_TAX_RATE = 30
export const VDA_TDS_RATE = 1
export const VDA_TDS_THRESHOLD = 50000

// Deduction limits
export const SEC_80C_LIMIT = 150000
export const SEC_80CCD_1B_LIMIT = 50000
export const SEC_80CCD_2_RATE_PRIVATE = 10  // % of basic + DA
export const SEC_80CCD_2_RATE_GOVT = 14     // % of basic + DA
export const SEC_80D_SELF_LIMIT = 25000
export const SEC_80D_PARENTS_LIMIT = 25000
export const SEC_80D_PARENTS_SENIOR_LIMIT = 50000
export const SEC_80D_PREVENTIVE_CHECKUP = 5000
export const SEC_80DD_NORMAL = 75000
export const SEC_80DD_SEVERE = 125000
export const SEC_80DDB_NORMAL = 40000
export const SEC_80DDB_SENIOR = 100000
export const SEC_80E_YEARS = 8
export const SEC_80EE_LIMIT = 50000
export const SEC_80EEA_LIMIT = 150000
export const SEC_80EEB_LIMIT = 150000
export const SEC_80RRB_LIMIT = 300000
export const SEC_80TTA_LIMIT = 10000
export const SEC_80TTB_LIMIT = 50000
export const SEC_80U_NORMAL = 75000
export const SEC_80U_SEVERE = 125000

// House property
export const HP_SELF_OCCUPIED_INTEREST_LIMIT = 200000
export const HP_LOSS_SET_OFF_LIMIT = 200000
export const HP_STANDARD_DEDUCTION_RATE = 30  // percent of NAV

// Gratuity
export const GRATUITY_PRIVATE_MAX = 2000000

// Leave encashment
export const LEAVE_ENCASHMENT_MAX = 2500000

// VRS
export const VRS_EXEMPT_MAX = 500000

// Advance tax
export const ADVANCE_TAX_THRESHOLD = 10000
export const ADVANCE_TAX_INSTALLMENTS = [
  { byDate: 'June 15', cumPercent: 15 },
  { byDate: 'September 15', cumPercent: 45 },
  { byDate: 'December 15', cumPercent: 75 },
  { byDate: 'March 15', cumPercent: 100 },
]

// Interest rates
export const INTEREST_234A_RATE = 1  // % per month
export const INTEREST_234B_RATE = 1  // % per month
export const INTEREST_234C_RATE = 1  // % per month

// AMT
export const AMT_RATE = 18.5  // percent of adjusted total income

// CII (Cost Inflation Index) for indexation
export const CII: Record<string, number> = {
  '2001-02': 100,
  '2002-03': 105,
  '2003-04': 109,
  '2004-05': 113,
  '2005-06': 117,
  '2006-07': 122,
  '2007-08': 129,
  '2008-09': 137,
  '2009-10': 148,
  '2010-11': 167,
  '2011-12': 184,
  '2012-13': 200,
  '2013-14': 220,
  '2014-15': 240,
  '2015-16': 254,
  '2016-17': 264,
  '2017-18': 272,
  '2018-19': 280,
  '2019-20': 289,
  '2020-21': 301,
  '2021-22': 317,
  '2022-23': 331,
  '2023-24': 348,
  '2024-25': 363,
  '2025-26': 380,
}

// Surcharge threshold values for marginal relief
export const SURCHARGE_THRESHOLDS = [5000000, 10000000, 20000000, 50000000]

// Metro cities for HRA
export const METRO_CITIES = ['Mumbai', 'Delhi', 'Delhi NCR', 'Kolkata', 'Chennai', 'New Delhi']

// Agricultural income threshold for partial integration
export const AGRI_PARTIAL_INTEGRATION_THRESHOLD = 5000

// Gifts from non-relatives threshold
export const GIFT_TAXABLE_THRESHOLD = 50000

// Online gaming TDS threshold
export const ONLINE_GAMING_TDS_THRESHOLD = 10000

// Family pension deduction (section 57)
export const FAMILY_PENSION_DEDUCTION_RATE = 33.33
export const FAMILY_PENSION_DEDUCTION_MAX = 15000

// EPF interest taxability threshold
export const EPF_CONTRIBUTION_TAX_THRESHOLD_PRIVATE = 250000
export const EPF_CONTRIBUTION_TAX_THRESHOLD_GOVT = 500000

// Employer perquisite threshold (EPF + NPS + superannuation)
export const EMPLOYER_CONTRIBUTION_PERQUISITE_THRESHOLD = 750000

// Section 54 / 54F reinvestment periods (in months)
export const SEC_54_PURCHASE_MONTHS_BEFORE = 12
export const SEC_54_PURCHASE_MONTHS_AFTER = 24
export const SEC_54_CONSTRUCT_MONTHS = 36

// Section 54EC bond investment limit
export const SEC_54EC_LIMIT = 5000000
export const SEC_54EC_MONTHS = 6  // within 6 months of sale

// 80GG limits
export const SEC_80GG_MAX_MONTHLY = 5000
