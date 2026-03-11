'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import type { BookingFormData } from '@/types'

type Props = {
  data: BookingFormData
  onUpdate: (fields: Partial<BookingFormData>) => void
  onBack: () => void
  onSubmit: () => void
  loading: boolean
}

export default function WaiverStep({ data, onUpdate, onBack, onSubmit, loading }: Props) {
  const [accepted, setAccepted] = useState(data.waiverAccepted)

  function handleAccept(checked: boolean) {
    setAccepted(checked)
    onUpdate({ waiverAccepted: checked })
  }

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold">Review & Pay</h2>

      {/* Order summary */}
      <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Property</span>
          <span className="font-medium text-right">
            {data.address}, {data.city}, {data.state} {data.zip}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Preferred Date</span>
          <span className="font-medium">
            {data.requestedDate
              ? format(new Date(data.requestedDate + 'T12:00:00'), 'MMMM d, yyyy')
              : '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Time Preference</span>
          <span className="font-medium capitalize">{data.timePreference}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Contact</span>
          <span className="font-medium">
            {data.name} · {data.email}
          </span>
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between font-semibold">
          <span>Total</span>
          <span className="text-sky-600">$40.00</span>
        </div>
      </div>

      {/* Waiver */}
      <div className="border border-slate-200 rounded-lg p-4 text-xs text-slate-600 space-y-2 max-h-40 overflow-y-auto">
        <p className="font-semibold text-slate-800">Liability Waiver & Service Agreement</p>
        <p>
          By booking this service, you confirm that you are the property owner or have authorization
          from the property owner to conduct a drone inspection of the premises located at the
          address provided.
        </p>
        <p>
          You authorize RoofScout and its licensed pilot(s) to operate an unmanned aerial vehicle
          (drone) over and around your property for the purpose of conducting a visual roof
          inspection.
        </p>
        <p>
          RoofScout is not liable for any pre-existing property conditions. The inspection report is
          for informational purposes only and does not constitute a professional structural
          engineering assessment.
        </p>
        <p>
          RoofScout may use anonymized images for marketing or training purposes unless you request
          otherwise in writing.
        </p>
        <p>
          Cancellations made more than 48 hours before the confirmed date receive a full refund.
          Cancellations within 24 hours of the confirmed date are non-refundable.
        </p>
        <p>
          All flights are conducted by FAA Part 107 certified pilots in compliance with applicable
          federal, state, and local regulations.
        </p>
      </div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => handleAccept(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
        />
        <span className="text-sm text-slate-700">
          I have read and agree to the Liability Waiver & Service Agreement above.
        </span>
      </label>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-slate-300 text-slate-700 font-medium py-3 rounded-lg hover:bg-slate-50 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!accepted || loading}
          className="flex-1 bg-sky-500 hover:bg-sky-400 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
        >
          {loading ? 'Redirecting...' : 'Pay $40 →'}
        </button>
      </div>
    </div>
  )
}
