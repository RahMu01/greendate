import InfoPage from './InfoPage'

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      intro="GreenDate is built for temporary, anonymous conversations. This page explains, in plain words, what we keep and what we do not. It will be finalised before public launch (Phase 10)."
    >
      <section>
        <h2>Anonymous first</h2>
        <p>
          You can chat without registering, without a student ID and without a
          university email. Your mascot nickname is separate from your real
          identity, and GreenDate is GUB-focused but does not verify that users
          are Green University students.
        </p>
      </section>
      <section>
        <h2>What you choose to reveal</h2>
        <p>
          Name, department, batch, section and social profiles are shared only
          when you select those exact fields and send a reveal. The other person
          cannot see them before that, accepting their reveal never reveals
          yours, and you can revoke visibility.
        </p>
      </section>
      <section>
        <h2>Chat retention</h2>
        <ul>
          <li>Messages exist so the live conversation can work.</li>
          <li>After disconnect, ordinary message content is deleted under the configured retention period.</li>
          <li>If a conversation is reported, the minimum evidence needed for moderation may be retained separately.</li>
          <li>Identity information is not saved automatically. Friendship data is kept only if you create an account and opt in.</li>
        </ul>
        <p>
          We will not claim something is permanently deleted while backups, logs
          or moderation records still contain it.
        </p>
      </section>
      <section>
        <h2>Your controls</h2>
        <p>
          Disconnect, block and report are available in every chat. Blocked users
          are never matched with you again.
        </p>
      </section>
    </InfoPage>
  )
}
