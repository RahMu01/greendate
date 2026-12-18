import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col items-center justify-center px-5 text-center">
      <Leaf className="h-10 w-10 text-brand-emerald" aria-hidden />
      <h1 className="mt-4 text-4xl font-bold">404</h1>
      <p className="mt-2 text-muted">This path wandered off campus.</p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-brand-emerald px-6 py-2.5 font-semibold text-white transition hover:bg-brand-forest"
      >
        Back to GreenDate
      </Link>
    </main>
  )
}
