import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export default function BookingSuccessPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md mx-auto text-center">
        <CheckCircle className="mx-auto text-green-500 mb-6" size={64} />
        <h1 className="text-2xl font-bold mb-3">Request Received!</h1>
        <p className="text-slate-600 mb-2">
          Your roof inspection request has been submitted and your payment is confirmed.
        </p>
        <p className="text-slate-600 mb-8">
          Your pilot will review weather and availability, then confirm your date within 24 hours.
          Check your email and phone for confirmation.
        </p>
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 mb-8 text-sm text-sky-800">
          <strong>You do not need to be home.</strong> Our certified pilot will conduct the inspection and your detailed report will arrive within 24 hours of the flight.
        </div>
        <Link href="/" className="text-sky-600 hover:text-sky-500 font-medium">
          ← Back to RoofScout
        </Link>
      </div>
    </main>
  )
}
