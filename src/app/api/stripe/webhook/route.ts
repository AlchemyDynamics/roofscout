import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { sendBookingReceived } from '@/lib/resend'
import { smsPilot } from '@/lib/twilio'
import { formatDate } from '@/lib/utils'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const orderId = session.metadata?.orderId
    if (!orderId) return NextResponse.json({ ok: true })

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { stripePaymentId: session.payment_intent as string },
      include: { customer: true, property: true },
    })

    const address = `${order.property.address}, ${order.property.city}, ${order.property.state}`
    const requestedDate = formatDate(order.requestedDate)

    // Email customer
    await sendBookingReceived(order.customer.email, order.customer.name, address, requestedDate)

    // SMS pilot
    await smsPilot(
      `New RoofScout booking!\n${order.customer.name}\n${address}\nRequested: ${requestedDate} (${order.timePreference})\nOrder: ${orderId}`
    )
  }

  return NextResponse.json({ ok: true })
}
