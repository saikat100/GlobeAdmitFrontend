import { Check } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import logo from '@/assets/logo.png'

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
        <div className="tag-wrap is-flat self-start">
          <span className="tag tag-flat inline-flex items-center px-4 py-2 rounded-sm">
            <img src={logo} alt="GlobeAdmit" className="h-10 w-auto" />
          </span>
        </div>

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
          Your documents stay with the agency you book.
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8 flex flex-col items-start gap-3">
            <span className="tag-wrap is-flat inline-block">
              <span className="tag tag-flat inline-flex items-center rounded-sm bg-white px-3 py-1.5 ring-1 ring-slate-200">
                <img src={logo} alt="GlobeAdmit" className="h-9 w-auto" />
              </span>
            </span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
