import InfoPage from './InfoPage'

export default function SafetyPage() {
  return (
    <InfoPage
      title="Safety Guidelines"
      intro="Anonymous chat is fun when everyone is kind and careful. These rules protect you and the community."
    >
      <section>
        <h2>Protect yourself</h2>
        <ul>
          <li>Never share passwords, OTP codes, bank details or money with a stranger.</li>
          <li>Be careful with links, even friendly-looking ones.</li>
          <li>Reveal social profiles only when you truly trust the person.</li>
          <li>If you ever meet in person, choose a public campus place and tell a friend.</li>
        </ul>
      </section>
      <section>
        <h2>Be a good stranger</h2>
        <ul>
          <li>No harassment, threats, sexual harassment, impersonation or scamming.</li>
          <li>No spam or repeated unwanted messages.</li>
          <li>Accept “no”, a declined reveal, or a disconnect gracefully.</li>
        </ul>
      </section>
      <section>
        <h2>Report and block</h2>
        <p>
          Every chat has Report, Block and Disconnect. Reports are reviewed by a
          moderator; nobody is banned automatically from one unverified report,
          but repeat abuse leads to restrictions. Blocking also stops the
          matching engine from pairing you two again.
        </p>
      </section>
    </InfoPage>
  )
}
