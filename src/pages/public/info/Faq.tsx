import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import InfoPage, { SUPPORT_EMAIL } from './InfoPage'
import { cn } from '@/lib/utils'

interface QA {
  q: string
  a: React.ReactNode
}

interface Group {
  title: string
  items: QA[]
}

const groups: Group[] = [
  {
    title: 'Booking',
    items: [
      {
        q: 'How do I book a service?',
        a: (
          <>
            Create an account, open a service from <Link to="/services">Services</Link> and place a booking. The
            agency that offers it will confirm or decline. You can follow the booking from your dashboard.
          </>
        ),
      },
      {
        q: 'What do the booking statuses mean?',
        a: 'Pending: the agency has not answered yet. Confirmed: the agency accepted. In progress: work has started. Completed: the service is finished. Cancelled: the booking was stopped. Refunded: money was returned. Every status is shown as a word as well as a colour.',
      },
      {
        q: 'Can I cancel a booking?',
        a: 'You can cancel a booking yourself while it is still pending. After the agency has confirmed it, cancellation is handled by the agency or the GlobeAdmit admin team, so message the agency in the booking chat or email us.',
      },
    ],
  },
  {
    title: 'Documents',
    items: [
      {
        q: 'How do I upload documents?',
        a: 'Open the booking and upload files there. Accepted types are PDF, DOC, DOCX, PNG and JPEG. Each upload is attached to that booking.',
      },
      {
        q: 'Who can see my documents?',
        a: 'The documents on a booking are available to you, the agency handling that booking and GlobeAdmit administrators who support the platform. Only upload what the service needs.',
      },
      {
        q: 'Can I delete a document I uploaded?',
        a: 'Yes, from your Documents page. The agency may already have downloaded a copy, so ask them directly if that matters.',
      },
    ],
  },
  {
    title: 'Payments and refunds',
    items: [
      {
        q: 'How do I pay?',
        a: 'The price on a service is set by the agency and shown in that service’s own currency, for example BDT or USD. GlobeAdmit records the payment status on each booking. Check the service details and ask the agency in the booking chat how and when payment is expected, before you pay anyone.',
      },
      {
        q: 'What is the platform fee?',
        a: 'GlobeAdmit takes a commission from the agency on completed bookings. The percentage is set by the platform admin. It is not added on top of the price you see.',
      },
      {
        q: 'How do refunds work?',
        a: (
          <>
            Refund terms depend on the service and on how far the work has progressed. If a booking is refunded, its
            status changes to Refunded. To request one, message the agency in the booking chat first; if you cannot
            reach an agreement, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the booking
            reference.
          </>
        ),
      },
    ],
  },
  {
    title: 'Agencies and verification',
    items: [
      {
        q: 'What does “verified” mean?',
        a: 'Our admin team reviewed that agency’s profile before marking it verified. It tells you the agency was checked by us. It does not guarantee a visa or admission result; those are decided by the relevant authority.',
      },
      {
        q: 'Can I read reviews?',
        a: 'Yes. Students and guardians who completed a booking can leave a review, and the agency can reply. Reviews appear on the service and agency pages.',
      },
      {
        q: 'I am an agency. How do I add services?',
        a: (
          <>
            <Link to="/register">Register</Link> and choose the agency account type. Complete your profile, and our
            admin team will review it. Once verified you can create services and receive bookings.
          </>
        ),
      },
    ],
  },
  {
    title: 'Account',
    items: [
      {
        q: 'I forgot my password.',
        a: (
          <>
            Use <Link to="/forgot-password">Forgot password</Link> and follow the link sent to your email address.
          </>
        ),
      },
      {
        q: 'Something is wrong and none of this helps.',
        a: (
          <>
            Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See <Link to="/contact">Contact</Link> for
            what to include.
          </>
        ),
      },
    ],
  },
]

function Item({ qa }: { qa: QA }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="border-b border-slate-300">
      <h3 className="!mt-0 text-base">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 rounded-sm py-4 text-left font-display text-lg font-bold text-slate-950 hover:text-indigo-700"
        >
          <span>{qa.q}</span>
          <ChevronDown
            className={cn('h-5 w-5 flex-shrink-0 text-indigo-700 transition-transform motion-reduce:transition-none', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        hidden={!open}
        className="pb-5 text-base leading-relaxed text-slate-800"
      >
        {qa.a}
      </div>
    </div>
  )
}

export default function Faq() {
  return (
    <InfoPage
      code="FAQ"
      title="Questions"
      intro="How booking, documents, payments, refunds and verification work on GlobeAdmit."
    >
      {groups.map((g) => (
        <section key={g.title} aria-labelledby={`faq-${g.title.replace(/\W+/g, '-').toLowerCase()}`}>
          <h2 id={`faq-${g.title.replace(/\W+/g, '-').toLowerCase()}`} className="font-display">
            {g.title}
          </h2>
          <div className="mt-2 border-t border-slate-300">
            {g.items.map((qa) => (
              <Item key={qa.q} qa={qa} />
            ))}
          </div>
        </section>
      ))}
    </InfoPage>
  )
}
