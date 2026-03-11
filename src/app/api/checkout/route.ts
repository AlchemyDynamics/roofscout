import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'

const schema = z.object({
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  requestedDate: z.string(),
  timePreference: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  waiverAccepted: z.boolean(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    if (!data.waiverAccepted) {
      return NextResponse.json({ error: 'Waiver must be accepted' }, { status: 400 })
    }

    // Upsert customer
    const customer = await prisma.customer.upsert({
      where: { email: data.email },
      update: { name: data.name, phone: data.phone },
      create: { email: data.email, name: data.name, phone: data.phone },
    })

    // Create property
    const property = await prisma.property.create({
      data: {
        address: data.address,
        city: data.city,
        state: data.state,
        zip: data.zip,
      },
    })

    // Create order (pending payment)
    const order = await prisma.order.create({
      data: {
        requestedDate: new Date(data.requestedDate + 'T12:00:00'),
        timePreference: data.timePreference,
        price: 4000,
        waiverAccepted: true,
        waiverAt: new Date(),
        customerId: customer.id,
        propertyId: property.id,
      },
    })

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Drone Roof Inspection',
              description: `${data.address}, ${data.city}, ${data.state}`,
            },
            unit_amount: 4000,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/book/success?order=${order.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/book`,
      customer_email: data.email,
      metadata: { orderId: order.id },
    })

    // Save session ID
    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    })

    return NextResponse.json({ checkoutUrl: session.url })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}
