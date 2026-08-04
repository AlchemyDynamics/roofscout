import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requirePilot } from '@/lib/auth'

// Pilot taps "Upload Complete" — transitions order to PROCESSING
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requirePilot(req)
  if (denied) return denied

  const { id } = await params

  const order = await prisma.order.findUnique({
    where: { id },
    include: { mediaItems: { select: { id: true } } },
  })

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'IN_PROGRESS') {
    return NextResponse.json({ error: 'Order is not in progress' }, { status: 400 })
  }
  if (order.mediaItems.length === 0) {
    return NextResponse.json({ error: 'Upload at least one file before completing' }, { status: 400 })
  }

  await prisma.order.update({
    where: { id },
    data: { status: 'PROCESSING' },
  })

  return NextResponse.json({ ok: true })
}
