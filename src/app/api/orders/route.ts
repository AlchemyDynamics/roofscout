import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requirePilot } from '@/lib/auth'

// GET all orders for pilot dashboard
export async function GET(req: NextRequest) {
  const denied = requirePilot(req)
  if (denied) return denied

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: {
      customer: true,
      property: true,
      report: { select: { conditionScore: true, deliveredAt: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(orders)
}
