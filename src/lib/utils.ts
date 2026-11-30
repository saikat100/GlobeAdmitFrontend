import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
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
