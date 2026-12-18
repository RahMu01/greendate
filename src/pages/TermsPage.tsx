import InfoPage from './InfoPage'

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Service"
      intro="Simple rules for using GreenDate. The final legal text will be published before public launch (Phase 10)."
    >
      <section>
        <h2>The service</h2>
        <p>
          GreenDate connects people interested in the Green University of
          Bangladesh community for anonymous random chat. It is an independent
          community project, not an official university service, and users are
          not verified students.
        </p>
      </section>
      <section>
        <h2>Your responsibilities</h2>
        <ul>
          <li>Be respectful; no harassment, threats, spam, scams or impersonation.</li>
          <li>Do not try to identify, track or expose other users.</li>
          <li>Do not abuse the matching, messaging or reporting systems.</li>
          <li>Share personal information only at your own choice and risk.</li>
        </ul>
      </section>
      <section>
        <h2>Moderation</h2>
        <p>
          We may restrict or suspend sessions that break these rules, based on
          moderator review of reports and safety signals.
        </p>
      </section>
    </InfoPage>
  )
}
