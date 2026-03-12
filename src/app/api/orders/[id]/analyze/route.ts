import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { analyzeRoofImages } from '@/lib/analysis'
import { sendReport } from '@/lib/resend'
import { generatePortalUrl } from '@/lib/utils'

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const order = await prisma.order.findUnique({
    where: { id },
    include: { customer: true, property: true, mediaItems: true },
  })

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'PROCESSING') {
    return NextResponse.json({ error: 'Order is not ready for analysis' }, { status: 400 })
  }

  // Read photos from disk and encode as base64 — OpenAI can't reach localhost URLs
  const photoItems = order.mediaItems.filter((m) => m.type === 'PHOTO').slice(0, 10)

  const imageDataUrls = await Promise.all(
    photoItems.map(async (item) => {
      const filePath = path.join(process.cwd(), 'uploads', id, item.filename)
      const buffer = await readFile(filePath)
      const ext = item.filename.split('.').pop()?.toLowerCase() ?? 'jpeg'
      const mime = MIME[ext] ?? 'image/jpeg'
      return `data:${mime};base64,${buffer.toString('base64')}`
    })
  )

  const analysis = await analyzeRoofImages(imageDataUrls)

  const report = await prisma.report.create({
    data: {
      orderId: id,
      conditionScore: analysis.conditionScore,
      summary: analysis.summary,
      findings: JSON.stringify(analysis.findings),
    },
  })

  await prisma.order.update({
    where: { id },
    data: { status: 'DELIVERED' },
  })

  const portalUrl = generatePortalUrl(order.token)
  const address = `${order.property.address}, ${order.property.city}, ${order.property.state}`
  const urgentCount  = analysis.findings.filter((f) => f.severity === 'urgent').length
  const monitorCount = analysis.findings.filter((f) => f.severity === 'monitor').length
  const inspectedDate = order.confirmedDate
    ? order.confirmedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : undefined

  await sendReport(
    order.customer.email,
    order.customer.name,
    address,
    portalUrl,
    analysis.conditionScore,
    analysis.summary,
    urgentCount,
    monitorCount,
    inspectedDate
  )

  await prisma.report.update({
    where: { id: report.id },
    data: { deliveredAt: new Date() },
  })

  return NextResponse.json({ ok: true, report })
}
