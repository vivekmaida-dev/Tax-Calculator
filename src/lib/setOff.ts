import type { CarryForwardLoss } from '../store/types'

export interface SetOffResult {
  salaryIncome: number
  hpIncome: number
  businessIncome: number
  cgStcg: number
  cgLtcg: number
  otherIncome: number
  hpLossSetOff: number
  businessLossSetOff: number
  stclSetOff: number
  ltclSetOff: number
  totalIncome: number
  carryForwardLosses: CarryForwardLoss[]
}

export interface CurrentYearLosses {
  hpLoss: number
  nonSpeculativeLoss: number
  speculativeLoss: number
  stcl: number
  ltcl: number
  vdaLossByAsset: Record<string, number>
}

export function computeSetOff(
  params: {
    salaryIncome: number
    hpIncome: number
    hpLoss: number
    nonSpeculativeIncome: number
    nonSpeculativeLoss: number
    speculativeIncome: number
    speculativeLoss: number
    stcg: number
    ltcg: number
    stcl: number
    ltcl: number
    otherIncome: number
    previousLosses: CarryForwardLoss[]
    isNewRegime: boolean
  }
): SetOffResult {
  let {
    salaryIncome, hpIncome, hpLoss, nonSpeculativeIncome, nonSpeculativeLoss,
    speculativeIncome, speculativeLoss, stcg, ltcg, stcl, ltcl, otherIncome,
    previousLosses, isNewRegime,
  } = params

  const newCarryForwards: CarryForwardLoss[] = []

  // Step 1: Intra-head set-off (speculative against speculative)
  const speculativeNet = speculativeIncome - speculativeLoss
  let residualSpecLoss = speculativeNet < 0 ? Math.abs(speculativeNet) : 0

  // Non-speculative intra-head
  const nonSpecNet = nonSpeculativeIncome - nonSpeculativeLoss
  let residualNonSpecLoss = nonSpecNet < 0 ? Math.abs(nonSpecNet) : 0

  // STCL offsets STCG and LTCG
  let residualSTCL = stcl
  const stcgAfterOffset = Math.max(0, stcg - residualSTCL)
  residualSTCL = Math.max(0, residualSTCL - stcg)
  const ltcgAfterStclOffset = Math.max(0, ltcg - residualSTCL)
  residualSTCL = Math.max(0, residualSTCL - ltcg)

  // LTCL offsets only LTCG
  const ltcgNet = Math.max(0, ltcgAfterStclOffset - ltcl)
  const residualLTCL = Math.max(0, ltcl - ltcgAfterStclOffset)

  // HP loss set-off (not in new regime)
  let hpLossSetOff = 0
  let residualHPLoss = hpLoss

  if (!isNewRegime) {
    hpLossSetOff = Math.min(hpLoss, 200000)
    residualHPLoss = hpLoss - hpLossSetOff
    // HP loss set-off reduces total income — apply against all heads
    // In practice: reduces salary, other income
    salaryIncome = Math.max(0, salaryIncome - hpLossSetOff)
  }

  // Non-speculative business loss: cannot offset salary
  // Can offset all except salary
  let businessLossSetOff = 0
  if (residualNonSpecLoss > 0) {
    const available = hpIncome + Math.max(0, speculativeNet) + stcgAfterOffset + ltcgNet + otherIncome
    businessLossSetOff = Math.min(residualNonSpecLoss, available)
    residualNonSpecLoss -= businessLossSetOff
  }

  // Carry forward
  if (residualHPLoss > 0) {
    newCarryForwards.push({ year: 'current', type: 'hp', amount: residualHPLoss })
  }
  if (residualNonSpecLoss > 0) {
    newCarryForwards.push({ year: 'current', type: 'non_speculative', amount: residualNonSpecLoss })
  }
  if (residualSpecLoss > 0) {
    newCarryForwards.push({ year: 'current', type: 'speculative', amount: residualSpecLoss })
  }
  if (residualSTCL > 0) {
    newCarryForwards.push({ year: 'current', type: 'stcl', amount: residualSTCL })
  }
  if (residualLTCL > 0) {
    newCarryForwards.push({ year: 'current', type: 'ltcl', amount: residualLTCL })
  }

  const totalIncome =
    salaryIncome +
    hpIncome +
    Math.max(0, nonSpecNet) -
    businessLossSetOff +
    stcgAfterOffset +
    ltcgNet +
    otherIncome

  return {
    salaryIncome,
    hpIncome: Math.max(0, hpIncome),
    businessIncome: Math.max(0, nonSpecNet),
    cgStcg: stcgAfterOffset,
    cgLtcg: ltcgNet,
    otherIncome,
    hpLossSetOff,
    businessLossSetOff,
    stclSetOff: stcl - residualSTCL,
    ltclSetOff: ltcl - residualLTCL,
    totalIncome: Math.max(0, totalIncome),
    carryForwardLosses: newCarryForwards,
  }
}
