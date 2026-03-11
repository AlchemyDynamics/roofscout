'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { BookingFormData } from '@/types'

const schema = z.object({
  address: z.string().min(5, 'Enter your street address'),
  city: z.string().min(2, 'Enter your city'),
  state: z.string().length(2, 'Use 2-letter state code'),
  zip: z.string().regex(/^\d{5}$/, 'Enter a valid ZIP code'),
})

type Props = {
  data: BookingFormData
  onUpdate: (fields: Partial<BookingFormData>) => void
  onNext: () => void
}

export default function PropertyStep({ data, onUpdate, onNext }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      address: data.address,
      city: data.city,
      state: data.state,
      zip: data.zip,
    },
  })

  function onSubmit(values: z.infer<typeof schema>) {
    onUpdate(values)
    onNext()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold mb-4">What property are we inspecting?</h2>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Street Address</label>
        <input
          {...register('address')}
          placeholder="123 Main St"
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
          <input
            {...register('city')}
            placeholder="Springfield"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
          <input
            {...register('state')}
            placeholder="TX"
            maxLength={2}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase"
          />
          {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">ZIP Code</label>
        <input
          {...register('zip')}
          placeholder="78201"
          maxLength={5}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        {errors.zip && <p className="text-red-500 text-xs mt-1">{errors.zip.message}</p>}
      </div>

      <button
        type="submit"
        className="w-full bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-lg transition-colors mt-2"
      >
        Continue →
      </button>
    </form>
  )
}
