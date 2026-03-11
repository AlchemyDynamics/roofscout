import BookingFlow from '@/components/booking/BookingFlow'

export default function BookPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Book Your Inspection</h1>
          <p className="text-slate-500 mt-1">Flat $40 · Report in 24h · No need to be home</p>
        </div>
        <BookingFlow />
      </div>
    </main>
  )
}
