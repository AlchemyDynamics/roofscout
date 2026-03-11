'use client'

import { useEffect, useState } from 'react'
import { formatDateShort } from '@/lib/utils'
import WeatherStrip from './WeatherStrip'
import OrderCard from './OrderCard'

const STATUS_GROUPS = [
  { label: 'Awaiting Confirmation', statuses: ['REQUESTED'] },
  { label: 'Confirmed', statuses: ['CONFIRMED', 'REMINDER_SENT'] },
  { label: 'In Progress', statuses: ['IN_PROGRESS', 'PROCESSING'] },
  { label: 'Completed', statuses: ['DELIVERED'] },
]

export default function DashboardClient() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await fetch('/api/orders')
    const data = await res.json()
    setOrders(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold text-lg">RoofScout Pilot</h1>
        <span className="text-slate-400 text-sm">{formatDateShort(new Date())}</span>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-8">
        <WeatherStrip />

        {loading ? (
          <div className="text-center text-slate-400 py-12">Loading orders...</div>
        ) : (
          STATUS_GROUPS.map((group) => {
            const groupOrders = orders.filter((o) => group.statuses.includes(o.status))
            if (groupOrders.length === 0) return null
            return (
              <section key={group.label}>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  {group.label} ({groupOrders.length})
                </h2>
                <div className="space-y-3">
                  {groupOrders.map((order) => (
                    <OrderCard key={order.id} order={order} onRefresh={load} />
                  ))}
                </div>
              </section>
            )
          })
        )}

        {!loading && orders.length === 0 && (
          <div className="text-center text-slate-400 py-12">
            No orders yet. Share your QR code to get started!
          </div>
        )}
      </div>
    </main>
  )
}
