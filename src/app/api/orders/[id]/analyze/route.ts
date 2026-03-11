import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { analyzeRoofImages } from '@/lib/analysis'
import { sendReport } from '@/lib/resend'
import { generatePortalUrl } from '@/lib/utils'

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

  // Get photo URLs for analysis (photos only, up to 10)
  const photoItems = order.mediaItems.filter((m) => m.type === 'PHOTO').slice(0, 10)
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL!
  const imageUrls = photoItems.map((m) => `${baseUrl}${m.url}`)

  const analysis = await analyzeRoofImages(imageUrls)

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

  await sendReport(
    order.customer.email,
    order.customer.name,
    address,
    portalUrl,
    analysis.conditionScore,
    analysis.summary
  )

  await prisma.report.update({
    where: { id: report.id },
    data: { deliveredAt: new Date() },
  })

  return NextResponse.json({ ok: true, report })
}
