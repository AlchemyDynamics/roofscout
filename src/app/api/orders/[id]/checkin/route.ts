import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { smsCustomer } from '@/lib/twilio'
import { requirePilot } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requirePilot(req)
  if (denied) return denied

  const { id } = await params

  const order = await prisma.order.update({
    where: { id },
    data: { status: 'IN_PROGRESS' },
    include: { customer: true, property: true },
  })

  if (order.customer.phone) {
    await smsCustomer(
      order.customer.phone,
      `RoofScout: Your roof inspection at ${order.property.address} is underway right now. You'll receive your report within 24 hours.`
    )
  }

  return NextResponse.json({ ok: true })
}
