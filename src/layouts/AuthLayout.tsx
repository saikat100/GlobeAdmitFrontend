import { Check } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Wordmark } from '@/components/brand/Wordmark'

const steps = [
  { code: 'FND', text: 'Find a verified agency for your service' },
  { code: 'DOC', text: 'Upload your documents with the booking' },
  { code: 'TRK', text: 'Chat and track status in one place' },
]

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel: cobalt ground with a routing tag */}
      <div className="on-ground hidden lg:flex lg:w-1/2 xl:w-2/5 flex-col justify-between bg-indigo-700 px-12 py-14 text-white">
        <Link to="/" aria-label="GlobeAdmit home" className="self-start">
          <Wordmark tone="light" size="lg" />
        </Link>

        <div>
          <p className="display-cond text-[7rem] xl:text-[8rem] text-white">
            Your route<br />starts here
          </p>
          <ul className="mt-10 space-y-4 max-w-sm">
            {steps.map((s) => (
              <li key={s.code} className="flex items-center gap-4">
                <span className="font-code inline-flex w-14 justify-center rounded-sm bg-white px-2 py-1 text-xs text-slate-950">
                  {s.code}
                </span>
                <span className="text-sm text-indigo-100">{s.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-center gap-2 text-sm text-indigo-200">
          <Check className="h-4 w-4" aria-hidden="true" />
          Documents are shared only with the agency you book and platform admins.
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8 flex flex-col items-start gap-3">
            <Link to="/" aria-label="GlobeAdmit home">
              <Wordmark tone="dark" size="md" />
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
