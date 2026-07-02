// Thresholds for currency abbreviations
const TRILLION = 1_000_000_000_000
const BILLION = 1_000_000_000
const MILLION = 1_000_000
const THOUSAND = 1_000

type CurrencyTier = { threshold: number; divisor: number; suffix: string }

const CURRENCY_TIERS: CurrencyTier[] = [
  { threshold: TRILLION, divisor: TRILLION, suffix: 'T' },
  { threshold: BILLION, divisor: BILLION, suffix: 'B' },
  { threshold: MILLION, divisor: MILLION, suffix: 'M' },
  { threshold: THOUSAND, divisor: THOUSAND, suffix: 'K' },
]

const formatAbbreviated = (value: number, divisor: number, suffix: string): string => {
  const divided = value / divisor
  const formatted = divided % 1 === 0 ? divided.toFixed(0) : divided.toFixed(1)
  return `$${formatted}${suffix}`
}

const formatWithIntl = (value: number, decimals: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

const calculateSmallValueDecimals = (value: number): number => {
  let places = 6
  let tempValue = value
  while (tempValue < 0.1 && places < 8) {
    tempValue *= 10
    places++
  }
  return places
}

export const formatCurrency = (value: number, decimals = 2): string => {
  // Handle abbreviated large values
  for (const tier of CURRENCY_TIERS) {
    if (value >= tier.threshold) {
      return formatAbbreviated(value, tier.divisor, tier.suffix)
    }
  }

  // Standard formatting for values >= 1
  if (value >= 1) {
    return formatWithIntl(value, decimals)
  }

  // Very small values need more decimal places
  if (value < 0.01) {
    return formatWithIntl(value, calculateSmallValueDecimals(value))
  }

  return formatWithIntl(value, decimals)
}

export const formatPercentage = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(value / 100)
}

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    notation: value > 1_000_000 ? 'compact' : 'standard',
  }).format(value)
}
