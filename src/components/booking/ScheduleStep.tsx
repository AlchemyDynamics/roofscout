'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { BookingFormData, TimePreference } from '@/types'
import { addDays, format } from 'date-fns'

const schema = z.object({
  requestedDate: z.string().min(1, 'Select a preferred date'),
  timePreference: z.enum(['morning', 'afternoon', 'flexible']),
})

type Props = {
  data: BookingFormData
  onUpdate: (fields: Partial<BookingFormData>) => void
  onNext: () => void
  onBack: () => void
}

// Minimum 3 days from today so pilot has time to confirm
const minDate = format(addDays(new Date(), 3), 'yyyy-MM-dd')
const maxDate = format(addDays(new Date(), 60), 'yyyy-MM-dd')

export default function ScheduleStep({ data, onUpdate, onNext, onBack }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      requestedDate: data.requestedDate,
      timePreference: data.timePreference,
    },
  })

  function onSubmit(values: z.infer<typeof schema>) {
    onUpdate({
      requestedDate: values.requestedDate,
      timePreference: values.timePreference as TimePreference,
    })
    onNext()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <h2 className="text-lg font-semibold">When would you like the inspection?</h2>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        Select your <strong>preferred date</strong>. Your pilot will confirm based on weather and
        availability within 24 hours.
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Date</label>
        <input
          type="date"
          {...register('requestedDate')}
          min={minDate}
          max={maxDate}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        {errors.requestedDate && (
          <p className="text-red-500 text-xs mt-1">{errors.requestedDate.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Time Preference</label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { value: 'morning', label: 'Morning', sub: '8am–12pm' },
              { value: 'afternoon', label: 'Afternoon', sub: '12pm–5pm' },
              { value: 'flexible', label: 'Flexible', sub: 'Any time' },
            ] as const
          ).map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input
                type="radio"
                {...register('timePreference')}
                value={opt.value}
                className="sr-only peer"
              />
              <div className="border border-slate-200 peer-checked:border-sky-500 peer-checked:bg-sky-50 rounded-lg p-3 text-center transition-colors">
                <div className="font-medium text-sm">{opt.label}</div>
                <div className="text-xs text-slate-400">{opt.sub}</div>
              </div>
            </label>
          ))}
        </div>
        {errors.timePreference && (
          <p className="text-red-500 text-xs mt-1">{errors.timePreference.message}</p>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-slate-300 text-slate-700 font-medium py-3 rounded-lg hover:bg-slate-50 transition-colors"
        >
          ← Back
        </button>
        <button
          type="submit"
          className="flex-1 bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          Continue →
        </button>
      </div>
    </form>
  )
}
