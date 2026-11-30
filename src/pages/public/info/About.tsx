import { Link } from 'react-router-dom'
import InfoPage from './InfoPage'

export default function About() {
  return (
    <InfoPage
      code="ABT"
      title="About GlobeAdmit"
      intro="GlobeAdmit is a marketplace for everything a student needs to study abroad, from the first visa question to the last translated certificate."
    >
      <p>
        Studying abroad is rarely one task. It is a visa, an admission, a legal check, a certified translation, an
        insurance policy, and a deadline attached to each. Most students and families find these providers one by one,
        and hand over passports and transcripts without knowing who will really handle them.
      </p>
      <p>
        GlobeAdmit puts the whole route in one place. You browse services from agencies, book the one you need, upload
        the documents that booking requires, and talk to the agency in a chat that belongs to that booking. You can see
        where each booking stands at any time.
      </p>

      <h2 className="font-display">How it works</h2>
      <ol>
        <li>
          <strong>Find.</strong> Browse by category: Visa Processing, University Application, Legal Support, Document
          Translation, Immigration Consultation and Health Insurance. See the agency behind each service.
        </li>
        <li>
          <strong>Book.</strong> Choose a service and place a booking. The agency confirms it, or declines it.
        </li>
        <li>
          <strong>Share documents.</strong> Upload files (PDF, DOC, DOCX, PNG or JPEG) to the booking they belong to,
          not to a general inbox.
        </li>
        <li>
          <strong>Follow progress.</strong> A booking moves through pending, confirmed, in progress and completed. It
          can also be cancelled or refunded. Each status is written out in words.
        </li>
        <li>
          <strong>Review.</strong> After a booking is completed you can leave a review, and the agency can reply.
        </li>
      </ol>

      <h2 className="font-display">Who is behind each service</h2>
      <p>
        Services on GlobeAdmit are offered by independent agencies, not by GlobeAdmit itself. Agencies are reviewed by
        our admin team before they receive a verified mark, and that mark appears on their services and profile. A
        verified mark means the agency passed our check; it is not a guarantee of any visa or admission outcome, which
        only the relevant authority can decide.
      </p>

      <h2 className="font-display">Get in touch</h2>
      <p>
        Questions, or an agency that wants to list its services? See the <Link to="/contact">contact page</Link> or read
        the <Link to="/faq">FAQ</Link>.
      </p>
    </InfoPage>
  )
}
