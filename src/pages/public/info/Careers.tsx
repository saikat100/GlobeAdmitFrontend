import InfoPage, { SUPPORT_EMAIL } from './InfoPage'

export default function Careers() {
  return (
    <InfoPage
      code="CAR"
      title="Careers"
      intro="We do not have any open roles listed right now."
    >
      <p>
        GlobeAdmit is a small product team. When we do open a role, it will be posted on this page first. Until then
        there is nothing to apply for, and we would rather say so than show you a form that goes nowhere.
      </p>
      <p>
        If you would like to introduce yourself anyway, email{' '}
        <a href={`mailto:${SUPPORT_EMAIL}?subject=Introduction`}>{SUPPORT_EMAIL}</a> with a few lines about what you
        do and what you would like to work on. We cannot promise a reply to every message, but we do read them.
      </p>
      <p>
        Agencies who want to list services on GlobeAdmit do not need to apply for a job: register as an agency from the
        sign-up page and our admin team will review the profile.
      </p>
    </InfoPage>
  )
}
