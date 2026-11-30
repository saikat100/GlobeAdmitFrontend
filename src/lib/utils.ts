import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Symbols shown before the amount. Anything not listed falls back to its ISO code. */
const CURRENCY_SYMBOLS: Record<string, string> = { BDT: '৳', USD: '$', EUR: '€', GBP: '£', CAD: 'CA$', AUD: 'A$' }

/**
 * Formats a price using the item's own currency, with thousands separators.
 * BDT renders as "৳ 12,500" (no decimals unless needed); USD as "$1,250.00".
 */
export function formatCurrency(amount: number | string | null | undefined, currency = 'USD'): string {
  const value = Number(amount ?? 0)
  const code = (currency || 'USD').toUpperCase()
  const symbol = CURRENCY_SYMBOLS[code]
  const hasFraction = Math.abs(value % 1) > 0
  const digits = code === 'BDT' ? (hasFraction ? 2 : 0) : 2
  const num = new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  )
  if (!symbol) return `${code} ${num}`
  return code === 'BDT' ? `${symbol} ${num}` : `${symbol}${num}`
}

/** Short axis label, e.g. "৳ 12k" / "$3k". */
export function formatCurrencyCompact(amount: number, currency = 'USD'): string {
  const code = (currency || 'USD').toUpperCase()
  const symbol = CURRENCY_SYMBOLS[code] ?? code
  const num = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)
  return code === 'BDT' || !CURRENCY_SYMBOLS[code] ? `${symbol} ${num}` : `${symbol}${num}`
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str
}

/** Three-letter routing code for a service category (VIS, UNI, LEG, TRN, IMM, INS). */
export function categoryCode(category?: { slug?: string; name?: string } | null): string {
  const raw = `${category?.slug ?? ''} ${category?.name ?? ''}`.toLowerCase()
  if (raw.includes('visa')) return 'VIS'
  if (raw.includes('universit')) return 'UNI'
  if (raw.includes('legal')) return 'LEG'
  if (raw.includes('translat')) return 'TRN'
  if (raw.includes('immigr')) return 'IMM'
  if (raw.includes('insur')) return 'INS'
  const letters = (category?.slug || category?.name || '').replace(/[^a-zA-Z]/g, '')
  return (letters.slice(0, 3) || 'SVC').toUpperCase()
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Turns sparse `{ month: 'YYYY-MM', [key]: n }` rows into a continuous run of the last
 * `count` calendar months (zero where absent), ending with the current month.
 */
export function fillMonthlySeries<K extends string>(
  rows: Array<{ month: string } & Record<K, number>>,
  key: K,
  count = 6
): Array<{ month: string } & Record<K, number>> {
  const byKey = new Map(rows.map((r) => [r.month, Number(r[key]) || 0]))
  const now = new Date()
  const out: Array<{ month: string } & Record<K, number>> = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ month: MONTH_SHORT[d.getMonth()], [key]: byKey.get(k) ?? 0 } as { month: string } & Record<K, number>)
  }
  return out
}
