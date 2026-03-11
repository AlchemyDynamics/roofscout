'use client'

import { useState } from 'react'
import { formatDateShort } from '@/lib/utils'
import { toast } from 'sonner'
import MediaUploader from './MediaUploader'

interface Order {
  id: string
  status: string
  requestedDate: string
  confirmedDate?: string
  timePreference: string
  pilotNote?: string
  customer: { name: string; email: string; phone?: string }
  property: { address: string; city: string; state: string; zip: string }
  report?: { conditionScore: number; deliveredAt?: string }
}

const STATUS_COLORS: Record<string, string> = {
  REQUESTED: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-sky-100 text-sky-800',
  RESCHEDULED: 'bg-purple-100 text-purple-800',
  REMINDER_SENT: 'bg-sky-100 text-sky-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
}

export default function OrderCard({
  order,
  onRefresh,
}: {
  order: Order
  onRefresh: () => void
}) {
  const [expanded, setExpanded] = useState(order.status === 'REQUESTED')
  const [confirmDate, setConfirmDate] = useState(
    order.requestedDate ? order.requestedDate.split('T')[0] : ''
  )
  const [pilotNote, setPilotNote] = useState('')
  const [loading, setLoading] = useState(false)

  const address = `${order.property.address}, ${order.property.city}, ${order.property.state}`

  async function handleConfirm() {
    if (!confirmDate) return toast.error('Select a date')
    setLoading(true)
    const res = await fetch(`/api/orders/${order.id}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmedDate: confirmDate, pilotNote }),
    })
    if (res.ok) {
      toast.success('Order confirmed & customer notified')
      onRefresh()
    } else {
      toast.error('Failed to confirm')
    }
    setLoading(false)
  }

  async function handleCheckin() {
    setLoading(true)
    const res = await fetch(`/api/orders/${order.id}/checkin`, { method: 'POST' })
    if (res.ok) {
      toast.success('Flight started — customer notified')
      onRefresh()
    }
    setLoading(false)
  }

  async function handleAnalyze() {
    setLoading(true)
    const res = await fetch(`/api/orders/${order.id}/analyze`, { method: 'POST' })
    if (res.ok) {
      toast.success('Analysis complete — report delivered')
      onRefresh()
    } else {
      toast.error('Analysis failed')
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <button
        className="w-full text-left p-4 flex items-start justify-between gap-3"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || ''}`}
            >
              {order.status.replace('_', ' ')}
            </span>
            <span className="text-xs text-slate-400">
              {order.confirmedDate
                ? `Confirmed: ${formatDateShort(order.confirmedDate)}`
                : `Requested: ${formatDateShort(order.requestedDate)}`}
            </span>
          </div>
          <p className="font-medium text-slate-900 truncate">{address}</p>
          <p className="text-sm text-slate-500">
            {order.customer.name} · {order.timePreference}
          </p>
        </div>
        <span className="text-slate-400 text-lg">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-100 pt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Customer</p>
              <p className="font-medium">{order.customer.name}</p>
              <p className="text-slate-500">{order.customer.email}</p>
              {order.customer.phone && (
                <p className="text-slate-500">{order.customer.phone}</p>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Property</p>
              <p className="font-medium">{order.property.address}</p>
              <p className="text-slate-500">
                {order.property.city}, {order.property.state} {order.property.zip}
              </p>
            </div>
          </div>

          {/* Actions by status */}
          {order.status === 'REQUESTED' && (
            <div className="space-y-3 bg-slate-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                Confirm Inspection Date
              </p>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Confirmed Date</label>
                <input
                  type="date"
                  value={confirmDate}
                  onChange={(e) => setConfirmDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Note to customer (optional)
                </label>
                <input
                  type="text"
                  value={pilotNote}
                  onChange={(e) => setPilotNote(e.target.value)}
                  placeholder="e.g. I'll be there around 10am"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-slate-300 text-white font-semibold py-2 rounded-lg transition-colors text-sm"
              >
                {loading ? 'Confirming...' : 'Confirm & Notify Customer'}
              </button>
            </div>
          )}

          {(order.status === 'CONFIRMED' || order.status === 'REMINDER_SENT') && (
            <button
              onClick={handleCheckin}
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-400 disabled:bg-slate-300 text-white font-semibold py-2 rounded-lg transition-colors text-sm"
            >
              {loading ? 'Checking in...' : 'Check In — Start Flight'}
            </button>
          )}

          {order.status === 'IN_PROGRESS' && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Upload Inspection Media
              </p>
              <MediaUploader orderId={order.id} onComplete={onRefresh} />
            </div>
          )}

          {order.status === 'PROCESSING' && (
            <div className="space-y-3">
              <div className="bg-indigo-50 rounded-lg p-3 text-sm text-indigo-800">
                <p className="font-semibold mb-0.5">Media upload complete</p>
                <p className="text-indigo-600 text-xs">Run AI analysis to generate and deliver the report.</p>
              </div>
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
              >
                {loading ? 'Analyzing… (may take 30–60s)' : 'Run AI Analysis & Send Report'}
              </button>
            </div>
          )}

          {order.status === 'DELIVERED' && order.report && (
            <div className="bg-green-50 rounded-lg p-3 text-sm">
              <p className="font-semibold text-green-800">Report Delivered</p>
              <p className="text-green-700">Condition score: {order.report.conditionScore}/100</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
