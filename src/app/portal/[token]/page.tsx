import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import type { Finding } from '@/lib/analysis'
import PhotoGallery from '@/components/portal/PhotoGallery'
import { AlertTriangle, CheckCircle, Clock, Eye, Shield } from 'lucide-react'

// ─── Condition helpers ────────────────────────────────────────────────────────

function getCondition(score: number) {
  if (score >= 90) return { label: 'Excellent', scoreColor: 'text-green-600', barColor: 'bg-green-500', cardBg: 'bg-green-50', cardBorder: 'border-green-200' }
  if (score >= 75) return { label: 'Good',      scoreColor: 'text-green-600', barColor: 'bg-green-500', cardBg: 'bg-green-50',  cardBorder: 'border-green-200' }
  if (score >= 60) return { label: 'Fair',      scoreColor: 'text-amber-600', barColor: 'bg-amber-500', cardBg: 'bg-amber-50',  cardBorder: 'border-amber-200' }
  if (score >= 40) return { label: 'Poor',      scoreColor: 'text-red-600',   barColor: 'bg-red-500',   cardBg: 'bg-red-50',    cardBorder: 'border-red-200' }
  return             { label: 'Critical',        scoreColor: 'text-red-700',   barColor: 'bg-red-600',   cardBg: 'bg-red-100',   cardBorder: 'border-red-300' }
}

const SEVERITY_STYLE = {
  urgent:  { badge: 'bg-red-100 text-red-800',    border: 'border-l-red-500',   icon: '🔴' },
  monitor: { badge: 'bg-amber-100 text-amber-800', border: 'border-l-amber-500', icon: '🟡' },
  low:     { badge: 'bg-green-100 text-green-800', border: 'border-l-green-500', icon: '🟢' },
}

const CATEGORY_LABELS: Record<string, string> = {
  shingle:     'Shingles',
  gutter:      'Gutters',
  structural:  'Structure',
  water:       'Water Damage',
  penetration: 'Penetrations',
  other:       'Other',
}

const SHOT_ORDER = ['address_confirm', 'wide_angle', 'nadir', 'section', 'closeup']
const SHOT_LABELS: Record<string, string> = {
  address_confirm: '1 — Address Confirmation',
  wide_angle:      '2 — Wide Establishing Shot',
  nadir:           '3 — Top-Down Overview',
  section:         '4 — Section Coverage',
  closeup:         '5 — Close-Up Detail',
}

function getNextSteps(findings: Finding[]): string[] {
  const urgent = findings.filter((f) => f.severity === 'urgent')
  const monitor = findings.filter((f) => f.severity === 'monitor')
  const steps: string[] = []

  if (urgent.length > 0) {
    steps.push(`Address ${urgent.length} urgent issue${urgent.length > 1 ? 's' : ''} promptly — these may worsen with weather exposure.`)
    steps.push('Contact a licensed roofing contractor for a detailed quote and repair timeline.')
  }
  if (monitor.length > 0) {
    steps.push(`Monitor ${monitor.length} flagged area${monitor.length > 1 ? 's' : ''}. Schedule a follow-up inspection in 6–12 months.`)
  }
  if (urgent.length === 0 && monitor.length === 0) {
    steps.push('Your roof is in good condition. Schedule a routine inspection in 12–18 months.')
  }
  steps.push('Keep this report on file — it\'s useful for insurance claims and future contractors.')

  return steps
}

// ─── Pending state (report not yet ready) ────────────────────────────────────

function PendingPage({ address }: { address: string }) {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md mx-auto text-center">
        <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="text-sky-500" size={32} />
        </div>
        <h1 className="text-xl font-bold mb-2">Report Being Prepared</h1>
        <p className="text-slate-600 mb-2">
          The inspection of <strong>{address}</strong> has been completed.
        </p>
        <p className="text-slate-500 text-sm mb-8">
          Your AI-powered report is being generated and will be emailed to you shortly.
          This page will update automatically.
        </p>
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 text-sm text-sky-800">
          Typical report delivery: within 1 hour of inspection completion.
        </div>
        {/* Auto-refresh every 30s */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <meta httpEquiv="refresh" content="30" />
      </div>
    </main>
  )
}

// ─── Main portal page ─────────────────────────────────────────────────────────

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
      mediaItems: { orderBy: { createdAt: 'asc' } },
      report: true,
    },
  })

  if (!order) return notFound()

  // Report not ready yet — show pending state instead of 404
  if (!order.report) {
    const address = `${order.property.address}, ${order.property.city}, ${order.property.state}`
    return <PendingPage address={address} />
  }

  const findings: Finding[] = JSON.parse(order.report.findings)
  const photos = order.mediaItems.filter((m) => m.type === 'PHOTO')
  const videos = order.mediaItems
    .filter((m) => m.type === 'VIDEO')
    .sort((a, b) => SHOT_ORDER.indexOf(a.shot ?? '') - SHOT_ORDER.indexOf(b.shot ?? ''))

  const urgentCount  = findings.filter((f) => f.severity === 'urgent').length
  const monitorCount = findings.filter((f) => f.severity === 'monitor').length
  const lowCount     = findings.filter((f) => f.severity === 'low').length

  const score = order.report.conditionScore
  const cond  = getCondition(score)
  const nextSteps = getNextSteps(findings)

  // Sort findings: urgent first, then monitor, then low
  const sortedFindings = [...findings].sort((a, b) => {
    const order = { urgent: 0, monitor: 1, low: 2 }
    return order[a.severity] - order[b.severity]
  })

  const address = order.property.address
  const fullAddress = `${order.property.city}, ${order.property.state} ${order.property.zip}`

  return (
    <main className="min-h-screen bg-slate-50">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="bg-slate-900 text-white px-6 py-6">
        <div className="max-w-3xl mx-auto">
          <p className="text-sky-400 text-xs font-semibold uppercase tracking-widest mb-3">
            RoofScout · Drone Inspection Report
          </p>
          <h1 className="text-2xl font-bold leading-tight">{address}</h1>
          <p className="text-slate-400 text-sm mt-1">{fullAddress}</p>
          {order.confirmedDate && (
            <p className="text-slate-500 text-xs mt-2">
              Inspected {formatDate(order.confirmedDate)} · FAA Part 107 Certified Pilot
            </p>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">

        {/* ── Score card ─────────────────────────────────────── */}
        <div className={`rounded-2xl border p-6 text-center ${cond.cardBg} ${cond.cardBorder}`}>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
            Overall Condition Score
          </p>
          <div className={`text-7xl font-black leading-none mb-1 ${cond.scoreColor}`}>
            {score}
          </div>
          <p className="text-slate-400 text-sm mb-1">out of 100</p>
          <span className={`inline-block text-sm font-bold px-3 py-1 rounded-full mb-4 ${cond.scoreColor} bg-white/60`}>
            {cond.label}
          </span>
          <div className="w-full bg-white/60 rounded-full h-3 mb-5">
            <div
              className={`h-3 rounded-full ${cond.barColor}`}
              style={{ width: `${score}%` }}
            />
          </div>
          <p className="text-slate-700 text-sm leading-relaxed max-w-xl mx-auto">
            {order.report.summary}
          </p>
        </div>

        {/* ── Severity summary strip ─────────────────────────── */}
        <div className="grid grid-cols-3 gap-3">
          <div className={`rounded-xl p-4 text-center border ${urgentCount > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
            <p className={`text-3xl font-bold ${urgentCount > 0 ? 'text-red-600' : 'text-slate-400'}`}>
              {urgentCount}
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Urgent</p>
          </div>
          <div className={`rounded-xl p-4 text-center border ${monitorCount > 0 ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
            <p className={`text-3xl font-bold ${monitorCount > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
              {monitorCount}
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Monitor</p>
          </div>
          <div className={`rounded-xl p-4 text-center border ${lowCount > 0 ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200'}`}>
            <p className={`text-3xl font-bold ${lowCount > 0 ? 'text-green-600' : 'text-slate-400'}`}>
              {lowCount}
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Low / Info</p>
          </div>
        </div>

        {/* ── Next steps ─────────────────────────────────────── */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} className="text-sky-500" />
            <h2 className="font-bold text-slate-900">Recommended Next Steps</h2>
          </div>
          <ul className="space-y-2">
            {nextSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                <CheckCircle size={16} className="text-sky-500 shrink-0 mt-0.5" />
                {step}
              </li>
            ))}
          </ul>
        </section>

        {/* ── Video section ──────────────────────────────────── */}
        {videos.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-4">Inspection Video</h2>
            <div className="space-y-4">
              {videos.map((v) => (
                <div key={v.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <video
                    src={v.url}
                    controls
                    playsInline
                    className="w-full"
                    preload="metadata"
                  />
                  {v.shot && (
                    <p className="text-xs text-slate-500 font-medium px-4 py-2.5 border-t border-slate-100">
                      {SHOT_LABELS[v.shot] ?? v.shot.replace('_', ' ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Findings ───────────────────────────────────────── */}
        {sortedFindings.length > 0 ? (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Eye size={18} className="text-slate-500" />
              <h2 className="text-lg font-bold">Findings ({findings.length})</h2>
            </div>
            <div className="space-y-3">
              {sortedFindings.map((finding, i) => {
                const style = SEVERITY_STYLE[finding.severity]
                return (
                  <div
                    key={i}
                    className={`bg-white rounded-xl border border-slate-200 border-l-4 ${style.border} p-4`}
                  >
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {CATEGORY_LABELS[finding.category] ?? finding.category}
                      </span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${style.badge}`}>
                        {style.icon} {finding.severity}
                      </span>
                      {finding.location && (
                        <span className="text-xs text-slate-400">{finding.location}</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-800 mb-2">{finding.description}</p>
                    <p className="text-sm font-medium text-sky-700">
                      → {finding.recommendation}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        ) : (
          <section className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
            <CheckCircle className="mx-auto text-green-500 mb-3" size={32} />
            <h2 className="font-bold text-green-800 mb-1">No Significant Issues Found</h2>
            <p className="text-green-700 text-sm">
              Your roof appears to be in great condition. Schedule a routine inspection in 12–18 months.
            </p>
          </section>
        )}

        {/* ── Photo gallery ──────────────────────────────────── */}
        {photos.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-lg font-bold">Inspection Photos</h2>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {photos.length} photos · tap to enlarge
              </span>
            </div>
            <PhotoGallery photos={photos} />
          </section>
        )}

        {/* ── Urgent callout if needed ───────────────────────── */}
        {urgentCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex gap-4">
            <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-semibold text-red-800 mb-1">Action Recommended</p>
              <p className="text-sm text-red-700">
                This report identified {urgentCount} urgent issue{urgentCount > 1 ? 's' : ''}.
                We recommend contacting a licensed roofing contractor for a professional assessment and repair quote.
              </p>
            </div>
          </div>
        )}

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="text-center text-slate-400 text-xs py-6 border-t border-slate-200 space-y-1">
          <p className="font-medium text-slate-500">RoofScout</p>
          <p>FAA Part 107 Certified Drone Inspection</p>
          <p>
            Questions?{' '}
            <a href="mailto:hello@roofscout.com" className="text-sky-500 hover:underline">
              hello@roofscout.com
            </a>
          </p>
          {order.report.deliveredAt && (
            <p className="mt-2">Report delivered {formatDate(order.report.deliveredAt)}</p>
          )}
        </footer>
      </div>
    </main>
  )
}
