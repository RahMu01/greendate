import type { ReactNode } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

export default function InfoPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-muted">{intro}</p>
        <div className="mt-8 space-y-6 text-[15px] leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted [&_ul]:space-y-1.5 [&_ul]:text-muted">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
