import InfoPage, { SUPPORT_EMAIL } from './InfoPage'

export default function Privacy() {
  return (
    <InfoPage
      code="PRV"
      title="Privacy Policy"
      intro="What GlobeAdmit collects, why, who can see it, and what you can ask us to do."
      notice="Draft: this text is pending legal review and may change before it is final."
    >
      <h2 className="font-display">1. Who we are</h2>
      <p>
        GlobeAdmit operates a marketplace where students and families book study-abroad services from independent
        agencies. In this policy, &ldquo;we&rdquo; means GlobeAdmit. You can reach us at{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2 className="font-display">2. What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> your name, email address, password (stored in hashed form), role (student or guardian, agency or admin), and optional profile details such as a phone number or photo.
        </li>
        <li>
          <strong>Booking information:</strong> the services you book, dates, status, price and currency, and any notes
          you add.
        </li>
        <li>
          <strong>Documents:</strong> files you upload to a booking (PDF, DOC, DOCX, PNG or JPEG). These may contain
          sensitive personal data such as passport or academic records.
        </li>
        <li>
          <strong>Messages:</strong> chat messages between you and the agency on a booking.
        </li>
        <li>
          <strong>Reviews:</strong> ratings and comments you publish, and agency replies.
        </li>
        <li>
          <strong>Technical data:</strong> basic information needed to run the service, such as sign-in tokens stored in
          your browser.
        </li>
      </ul>

      <h2 className="font-display">3. How we use it</h2>
      <ul>
        <li>To create your account, sign you in and keep it secure.</li>
        <li>To place bookings and pass them to the agency you chose.</li>
        <li>To let you and the agency exchange documents and messages about that booking.</li>
        <li>To show notifications about your bookings.</li>
        <li>To review agencies, handle disputes and keep the platform safe.</li>
        <li>To calculate the platform commission on completed bookings.</li>
      </ul>

      <h2 className="font-display">4. Who can see your information</h2>
      <ul>
        <li>
          <strong>The agency you book:</strong> sees your name, contact details, booking, documents and messages for
          that booking.
        </li>
        <li>
          <strong>GlobeAdmit administrators:</strong> can access account, booking and document data where needed to
          operate and support the platform.
        </li>
        <li>
          <strong>Other visitors:</strong> can see your public reviews, and agencies&rsquo; public profiles and
          services. They cannot see your documents or messages.
        </li>
      </ul>
      <p>We do not sell your personal data.</p>

      <h2 className="font-display">5. Documents and retention</h2>
      <p>
        Documents stay attached to the booking they were uploaded to. You can delete a document from your Documents
        page. An agency may already have viewed or downloaded a file, which we cannot undo. We keep booking records for
        as long as they are needed to run the service, resolve disputes and meet legal obligations. A specific
        retention schedule will be set out here after legal review.
      </p>

      <h2 className="font-display">6. Your choices</h2>
      <p>
        You can update your profile from your account. You can ask us to access, correct or delete your personal data
        by emailing <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We may need to keep some records where the
        law or an open dispute requires it.
      </p>

      <h2 className="font-display">7. Security</h2>
      <p>
        We use access controls and encrypted connections, and passwords are stored hashed. No online service is
        completely secure, so please use a strong, unique password and avoid sharing documents the service does not
        need.
      </p>

      <h2 className="font-display">8. Children</h2>
      <p>
        Students under 18 should use GlobeAdmit with a parent or guardian, who can book on their behalf.
      </p>

      <h2 className="font-display">9. Changes</h2>
      <p>
        We will update this page when the policy changes. Material changes will be announced to account holders.
      </p>
    </InfoPage>
  )
}
