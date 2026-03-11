'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import PropertyStep from './PropertyStep'
import ScheduleStep from './ScheduleStep'
import CustomerStep from './CustomerStep'
import WaiverStep from './WaiverStep'
import type { BookingFormData } from '@/types'

const STEPS = ['Property', 'Schedule', 'Your Info', 'Review & Pay']

const defaultData: BookingFormData = {
  address: '',
  city: '',
  state: '',
  zip: '',
  requestedDate: '',
  timePreference: 'flexible',
  name: '',
  email: '',
  phone: '',
  waiverAccepted: false,
}

export default function BookingFlow() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<BookingFormData>(defaultData)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function update(fields: Partial<BookingFormData>) {
    setData((prev) => ({ ...prev, ...fields }))
  }

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0))
  }

  async function submit() {
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Something went wrong')
      window.location.href = json.checkoutUrl
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create booking')
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Progress bar */}
      <div className="flex border-b border-slate-100">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`flex-1 py-3 text-center text-xs font-medium transition-colors ${
              i === step
                ? 'text-sky-600 border-b-2 border-sky-500'
                : i < step
                ? 'text-slate-400'
                : 'text-slate-300'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="p-6">
        {step === 0 && <PropertyStep data={data} onUpdate={update} onNext={next} />}
        {step === 1 && <ScheduleStep data={data} onUpdate={update} onNext={next} onBack={back} />}
        {step === 2 && <CustomerStep data={data} onUpdate={update} onNext={next} onBack={back} />}
        {step === 3 && (
          <WaiverStep data={data} onUpdate={update} onBack={back} onSubmit={submit} loading={loading} />
        )}
      </div>
    </div>
  )
}
