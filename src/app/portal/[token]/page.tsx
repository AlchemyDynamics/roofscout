import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import type { Finding } from '@/lib/analysis'

const SEVERITY_COLORS = {
  low: 'bg-green-100 text-green-800',
  monitor: 'bg-amber-100 text-amber-800',
  urgent: 'bg-red-100 text-red-800',
}

const CATEGORY_LABELS: Record<string, string> = {
  shingle: 'Shingles',
  gutter: 'Gutters',
  structural: 'Structure',
  water: 'Water Damage',
  penetration: 'Penetrations',
  other: 'Other',
}

export default async function PortalPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  const order = await prisma.order.findUnique({
    where: { token },
    include: {
      customer: true,
      property: true,
      mediaItems: true,
      report: true,
    },
  })

  if (!order || !order.report) return notFound()

  const findings: Finding[] = JSON.parse(order.report.findings)
  const photos = order.mediaItems.filter((m) => m.type === 'PHOTO')
  const videos = order.mediaItems.filter((m) => m.type === 'VIDEO')
  const score = order.report.conditionScore

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-5">
        <p className="text-sky-400 text-sm font-medium mb-1">RoofScout Inspection Report</p>
        <h1 className="text-xl font-bold">{order.property.address}</h1>
        <p className="text-slate-400 text-sm">
          {order.property.city}, {order.property.state} {order.property.zip}
        </p>
        {order.confirmedDate && (
          <p className="text-slate-400 text-sm mt-1">
            Inspected: {formatDate(order.confirmedDate)}
          </p>
        )}
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        {/* Score */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Overall Condition Score</p>
          <div
            className={`text-6xl font-bold mb-2 ${
              score >= 80 ? 'text-green-500' : score >= 60 ? 'text-amber-500' : 'text-red-500'
            }`}
          >
            {score}
            <span className="text-2xl text-slate-400">/100</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 mt-3">
            <div
              className={`h-3 rounded-full transition-all ${
                score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
          <p className="text-slate-600 mt-4 text-sm">{order.report.summary}</p>
        </div>

        {/* Findings */}
        {findings.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-4">Findings ({findings.length})</h2>
            <div className="space-y-3">
              {findings.map((finding, i) => (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {CATEGORY_LABELS[finding.category] || finding.category}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${SEVERITY_COLORS[finding.severity]}`}
                    >
                      {finding.severity}
                    </span>
                    <span className="text-xs text-slate-400">{finding.location}</span>
                  </div>
                  <p className="text-sm text-slate-800 mb-1">{finding.description}</p>
                  <p className="text-sm text-sky-700 font-medium">→ {finding.recommendation}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Video */}
        {videos.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-4">Inspection Video</h2>
            <div className="space-y-3">
              {videos.map((v) => (
                <video
                  key={v.id}
                  src={v.url}
                  controls
                  className="w-full rounded-xl border border-slate-200"
                />
              ))}
            </div>
          </section>
        )}

        {/* Photos */}
        {photos.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-4">Inspection Photos ({photos.length})</h2>
            <div className="grid grid-cols-2 gap-3">
              {photos.map((p) => (
                <div key={p.id} className="rounded-xl overflow-hidden border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={p.section || 'Roof photo'}
                    className="w-full object-cover aspect-video"
                  />
                  {p.section && (
                    <p className="text-xs text-slate-500 px-2 py-1.5 capitalize">
                      {p.section.replace('_', ' ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="text-center text-slate-400 text-xs py-4 border-t border-slate-200">
          RoofScout · FAA Part 107 Certified Inspection · hello@roofscout.com
        </footer>
      </div>
    </main>
  )
}
