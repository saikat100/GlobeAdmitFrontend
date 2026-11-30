import { Link } from 'react-router-dom'
import InfoPage, { SUPPORT_EMAIL } from './InfoPage'

export default function Terms() {
  return (
    <InfoPage
      code="TOS"
      title="Terms of Service"
      intro="The rules for using GlobeAdmit as a student, guardian or agency."
      notice="Draft: this text is pending legal review and may change before it is final."
    >
      <h2 className="font-display">1. About these terms</h2>
      <p>
        By creating an account or using GlobeAdmit you agree to these terms and to our{' '}
        <Link to="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the service.
      </p>

      <h2 className="font-display">2. What GlobeAdmit is</h2>
      <p>
        GlobeAdmit is a marketplace. Services are provided by independent agencies, not by GlobeAdmit. When you book a
        service, you are contracting with the agency for that service. GlobeAdmit provides the platform for booking,
        documents, messaging and reviews.
      </p>

      <h2 className="font-display">3. Accounts</h2>
      <ul>
        <li>You must give accurate information and keep your sign-in details private.</li>
        <li>You are responsible for activity under your account.</li>
        <li>Account types are student or guardian, and agency. Agencies must complete a profile that our admin team may review.</li>
        <li>We may suspend an account that breaks these terms or puts others at risk.</li>
      </ul>

      <h2 className="font-display">4. Bookings</h2>
      <ul>
        <li>A booking is a request to an agency. It is not confirmed until the agency confirms it.</li>
        <li>An agency may decline a booking.</li>
        <li>Status changes (pending, confirmed, in progress, completed, cancelled, refunded) are shown on the booking.</li>
        <li>
          Prices are set by agencies and shown in each service&rsquo;s currency. Check the price type (fixed, starting
          from, per person, hourly, negotiable or custom) before you book.
        </li>
      </ul>

      <h2 className="font-display">5. Cancellations and refunds</h2>
      <ul>
        <li>A student or guardian can cancel a booking while it is pending.</li>
        <li>
          After confirmation, cancellation is handled by the agency or the GlobeAdmit admin team. Whether any amount is
          refunded depends on the service, the agency&rsquo;s stated terms and how much work was done.
        </li>
        <li>
          If a refund is agreed or decided, the booking status changes to Refunded. For disputes, write to{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the booking reference.
        </li>
      </ul>

      <h2 className="font-display">6. Documents you upload</h2>
      <ul>
        <li>Upload only files you are entitled to share, in the accepted formats (PDF, DOC, DOCX, PNG, JPEG).</li>
        <li>Documents are shared with the agency handling the booking and with platform administrators.</li>
        <li>Do not upload unlawful material or files containing malware.</li>
      </ul>

      <h2 className="font-display">7. Fees and commission</h2>
      <p>
        GlobeAdmit charges agencies a commission on completed bookings. The rate is set by the platform and may be
        changed for future bookings. Agencies agree to this commission by offering services on the platform. Students are not charged a
        separate platform fee on top of the displayed price.
      </p>

      <h2 className="font-display">8. Agencies</h2>
      <ul>
        <li>Agencies must describe services, prices and timelines accurately.</li>
        <li>Agencies must handle students&rsquo; documents with care and use them only for the booked service.</li>
        <li>
          A verified mark means our admin team reviewed the agency. It does not guarantee any visa, admission or
          legal outcome.
        </li>
      </ul>

      <h2 className="font-display">9. Reviews and conduct</h2>
      <p>
        Reviews must be honest and based on a real booking. Do not post abusive, discriminatory or misleading content,
        and do not try to interfere with the platform. We may remove content that breaks these rules.
      </p>

      <h2 className="font-display">10. No guarantee of outcomes</h2>
      <p>
        Visa decisions, admissions and legal results are made by third parties. Neither GlobeAdmit nor agencies can
        guarantee them.
      </p>

      <h2 className="font-display">11. Liability</h2>
      <p>
        To the extent the law allows, GlobeAdmit is not liable for the quality, timing or outcome of services provided
        by agencies, or for indirect losses. Nothing in these terms limits liability that cannot be limited by law. The
        final wording of this section will be set after legal review.
      </p>

      <h2 className="font-display">12. Changes and contact</h2>
      <p>
        We may update these terms and will post the new version here. Continued use after a change means you accept
        it. Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </InfoPage>
  )
}
