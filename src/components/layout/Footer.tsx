import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-line pb-24 md:pb-0">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="" className="h-9 w-9 rounded-lg" />
            <span className="font-bold">GreenDate</span>
          </div>
          <p className="mt-3 text-sm text-muted">Strangers Today. Connections Tomorrow.</p>
          <p className="mt-2 text-xs text-muted">
            A GUB-focused community project. Not affiliated with Green University of
            Bangladesh, and users are not verified students.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="font-semibold">Explore</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><a className="hover:text-brand-emerald" href="/#how">How It Works</a></li>
            <li><a className="hover:text-brand-emerald" href="/#faq">FAQ</a></li>
            <li><Link className="hover:text-brand-emerald" to="/safety">Safety Guidelines</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal" className="text-sm">
          <p className="font-semibold">Trust</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link className="hover:text-brand-emerald" to="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-brand-emerald" to="/terms">Terms of Service</Link></li>
            <li><Link className="hover:text-brand-emerald" to="/safety">Report &amp; Block</Link></li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">
        Be kind. Stay anonymous until you choose otherwise.
      </p>
    </footer>
  )
}
