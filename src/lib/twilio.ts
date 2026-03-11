import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

const FROM = process.env.TWILIO_FROM_NUMBER!
const PILOT = process.env.PILOT_PHONE!

export async function smsCustomer(to: string, message: string) {
  if (!to) return
  await client.messages.create({ body: message, from: FROM, to })
}

export async function smsPilot(message: string) {
  if (!PILOT) return
  await client.messages.create({ body: message, from: FROM, to: PILOT })
}
