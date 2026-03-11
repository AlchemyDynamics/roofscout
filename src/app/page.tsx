import Link from 'next/link'
import { CheckCircle, Clock, FileText, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-slate-900 text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-sky-500/20 text-sky-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-sky-500/30">
            <span className="w-2 h-2 bg-sky-400 rounded-full animate-pulse" />
            Now serving your neighborhood
          </div>
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Drone Roof Inspections.<br />
            <span className="text-sky-400">No ladder required.</span>
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Get a professional drone inspection of your roof, gutters, and structure.
            Detailed AI-powered report delivered to your inbox within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/book"
              className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
            >
              Book an Inspection — $40
            </Link>
          </div>
          <p className="text-slate-400 text-sm mt-4">You don&apos;t need to be home. No contracts.</p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: '📋', step: '1', title: 'Book Online', desc: 'Choose your preferred date and pay securely. Takes 3 minutes.' },
              { icon: '📅', step: '2', title: 'Pilot Confirms', desc: 'Your pilot checks weather and confirms your date within 24h.' },
              { icon: '🚁', step: '3', title: 'We Fly', desc: "Our certified pilot flies a systematic inspection. You don't need to be home." },
              { icon: '📊', step: '4', title: 'Get Your Report', desc: 'AI-analyzed report with annotated photos and video delivered to your inbox.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="text-xs font-bold text-sky-500 uppercase tracking-wider mb-1">Step {item.step}</div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What Your Report Includes</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              'Shingle condition assessment',
              'Gutter debris & drainage evaluation',
              'Structural anomaly detection',
              'Flashing & penetration inspection',
              'Water damage indicators',
              'Overall condition score (0–100)',
              'Annotated photo evidence',
              'Full drone video walkthrough',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 bg-white rounded-lg p-4 shadow-sm">
                <CheckCircle className="text-sky-500 shrink-0" size={20} />
                <span className="text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust signals */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            <div>
              <Shield className="mx-auto text-sky-500 mb-3" size={32} />
              <h3 className="font-semibold mb-1">FAA Certified Pilot</h3>
              <p className="text-slate-500 text-sm">Part 107 licensed. All flights conducted safely and legally.</p>
            </div>
            <div>
              <Clock className="mx-auto text-sky-500 mb-3" size={32} />
              <h3 className="font-semibold mb-1">24-Hour Delivery</h3>
              <p className="text-slate-500 text-sm">Your full report delivered within 24 hours of the inspection.</p>
            </div>
            <div>
              <FileText className="mx-auto text-sky-500 mb-3" size={32} />
              <h3 className="font-semibold mb-1">AI-Powered Analysis</h3>
              <p className="text-slate-500 text-sm">Every photo analyzed with computer vision for thoroughness.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-slate-900 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to see what&apos;s on your roof?</h2>
        <p className="text-slate-400 mb-8">Flat $40 fee. No surprises. Report in 24 hours.</p>
        <Link
          href="/book"
          className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors inline-block"
        >
          Book Now — $40
        </Link>
      </section>

      <footer className="bg-slate-950 text-slate-500 text-center py-8 text-sm">
        <p>© 2025 RoofScout · FAA Part 107 Certified · Questions? hello@roofscout.com</p>
      </footer>
    </main>
  )
}
