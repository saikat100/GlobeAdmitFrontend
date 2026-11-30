import { Mail } from 'lucide-react'
import InfoPage, { SUPPORT_EMAIL } from './InfoPage'

export default function Contact() {
  return (
    <InfoPage
      code="CTC"
      title="Contact"
      intro="The fastest way to reach the GlobeAdmit team is email. We read every message."
    >
      <p>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-purple-500 px-5 py-2.5 text-base font-bold !text-slate-950 !no-underline hover:bg-purple-400"
        >
          <Mail className="h-5 w-5" aria-hidden="true" />
          {SUPPORT_EMAIL}
        </a>
      </p>

      <dl className="divide-y divide-slate-200 border-y border-slate-200">
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="font-semibold text-slate-950">Support email</dt>
          <dd>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="font-semibold text-slate-950">Phone</dt>
          <dd>We do not have a public phone line yet. Please email us.</dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="font-semibold text-slate-950">Office address</dt>
          <dd>We do not have a public office address to list yet. Please email us.</dd>
        </div>
      </dl>

      <h2 className="font-display">What to include</h2>
      <ul>
        <li>For a booking problem, your booking reference (it looks like a short code on your booking page).</li>
        <li>The email address on your GlobeAdmit account, so we can find it.</li>
        <li>What you expected, and what happened instead.</li>
      </ul>
      <p>
        Please do not send passport scans or other identity documents by email. Upload them to your booking, where they
        are visible only to you and the agency handling it.
      </p>
      <p>
        If your question is about the progress of a specific application, use the chat on that booking: the agency
        handling it can answer faster than we can.
      </p>
    </InfoPage>
  )
}
