import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export const SUPPORT_EMAIL = 'support@globeadmit.com'

interface InfoPageProps {
  /** Short routing code printed on the tag (the page's own "destination"). */
  code: string
  title: string
  intro?: string
  /** Shown above the body, e.g. the legal draft notice. */
  notice?: string
  updated?: string
  children: ReactNode
}

const footerNav = [
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Careers', to: '/careers' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
]

/** Shared shell for About, Contact, FAQ, Careers, Privacy and Terms: cobalt header, white reading sheet. */
export default function InfoPage({ code, title, intro, notice, updated, children }: InfoPageProps) {
  useEffect(() => {
    document.title = `${title} | GlobeAdmit`
    window.scrollTo({ top: 0 })
  }, [title])

  return (
    <div className="pt-[68px]">
      <header className="on-ground bg-indigo-700 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <p className="font-code inline-flex rounded-sm bg-white px-2 py-0.5 text-xs text-slate-950">{code}</p>
          <h1 className="display-cond mt-4 text-6xl text-white sm:text-8xl">{title}</h1>
          {intro && <p className="mt-5 max-w-[65ch] text-lg leading-relaxed text-indigo-100">{intro}</p>}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_14rem]">
          <article className="min-w-0 max-w-[70ch]">
            {notice && (
              <p role="note" className="mb-8 rounded-md border border-warning-300 bg-warning-50 px-4 py-3 text-sm text-warning-900">
                {notice}
              </p>
            )}
            {updated && <p className="font-code mb-6 text-xs text-slate-700">Last updated {updated}</p>}
            <div className="space-y-5 text-base leading-relaxed text-slate-800 [&_a]:font-semibold [&_a]:text-indigo-700 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-slate-950 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-950 [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
              {children}
            </div>
          </article>

          <nav aria-label="More about GlobeAdmit" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-t lg:border-slate-300">
              {footerNav.map((l) => (
                <li key={l.to} className="lg:border-b lg:border-slate-300">
                  <Link
                    to={l.to}
                    className="touch-link block rounded-sm px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-indigo-50 hover:text-indigo-800 max-lg:border max-lg:border-slate-300 lg:px-0"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  )
}
