import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendConfirmation } from '@/lib/resend'
import { smsCustomer } from '@/lib/twilio'
import { formatDate } from '@/lib/utils'
import { requirePilot } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requirePilot(req)
  if (denied) return denied

  const { id } = await params
  const { confirmedDate, pilotNote } = await req.json()

  const order = await prisma.order.update({
    where: { id },
    data: {
      status: 'CONFIRMED',
      confirmedDate: new Date(confirmedDate + 'T12:00:00'),
      pilotNote: pilotNote || null,
    },
    include: { customer: true, property: true },
  })

  const address = `${order.property.address}, ${order.property.city}, ${order.property.state}`
  const dateStr = formatDate(order.confirmedDate!)
  const timeWindow =
    order.timePreference === 'morning'
      ? '8am–12pm'
      : order.timePreference === 'afternoon'
      ? '12pm–5pm'
      : 'TBD'

  await sendConfirmation(
    order.customer.email,
    order.customer.name,
    address,
    dateStr,
    timeWindow,
    pilotNote
  )

  if (order.customer.phone) {
    await smsCustomer(
      order.customer.phone,
      `RoofScout: Your inspection at ${order.property.address} is confirmed for ${dateStr} (${timeWindow}). You don't need to be home. Questions? Reply to this message.`
    )
  }

  return NextResponse.json({ ok: true, order })
}
