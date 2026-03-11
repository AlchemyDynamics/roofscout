import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendBookingReceived(
  to: string,
  name: string,
  address: string,
  requestedDate: string
) {
  await resend.emails.send({
    from: 'RoofScout <hello@roofscout.com>',
    to,
    subject: 'Inspection Request Received — RoofScout',
    html: `
      <h2>Hi ${name},</h2>
      <p>We received your roof inspection request for <strong>${address}</strong> on <strong>${requestedDate}</strong>.</p>
      <p>Your pilot will review availability and weather, then confirm your date within 24 hours.</p>
      <p>You will receive a confirmation email and text message once confirmed. <strong>You do not need to be home for the inspection.</strong></p>
      <p>Questions? Reply to this email.</p>
      <p>— The RoofScout Team</p>
    `,
  })
}

export async function sendConfirmation(
  to: string,
  name: string,
  address: string,
  confirmedDate: string,
  timeWindow: string,
  pilotNote?: string
) {
  await resend.emails.send({
    from: 'RoofScout <hello@roofscout.com>',
    to,
    subject: 'Inspection Confirmed ✓ — RoofScout',
    html: `
      <h2>Hi ${name}, you're confirmed!</h2>
      <p>Your roof inspection at <strong>${address}</strong> is scheduled for:</p>
      <p><strong>${confirmedDate}</strong> — ${timeWindow}</p>
      ${pilotNote ? `<p><em>Note from your pilot: ${pilotNote}</em></p>` : ''}
      <p><strong>You do not need to be home.</strong> Our pilot will fly the inspection and you'll receive your report within 24 hours of the flight.</p>
      <p>— The RoofScout Team</p>
    `,
  })
}

export async function sendReminder(
  to: string,
  name: string,
  address: string,
  confirmedDate: string,
  timeWindow: string
) {
  await resend.emails.send({
    from: 'RoofScout <hello@roofscout.com>',
    to,
    subject: 'Reminder: Roof Inspection Tomorrow — RoofScout',
    html: `
      <h2>Hi ${name},</h2>
      <p>Just a reminder that your roof inspection at <strong>${address}</strong> is scheduled for <strong>tomorrow, ${confirmedDate}</strong> during the ${timeWindow} window.</p>
      <p>No action needed — you do not need to be home. Your pilot will handle everything.</p>
      <p>— The RoofScout Team</p>
    `,
  })
}

export async function sendReport(
  to: string,
  name: string,
  address: string,
  portalUrl: string,
  conditionScore: number,
  summary: string
) {
  await resend.emails.send({
    from: 'RoofScout <hello@roofscout.com>',
    to,
    subject: 'Your Roof Inspection Report Is Ready — RoofScout',
    html: `
      <h2>Hi ${name}, your report is ready!</h2>
      <p>We've completed the inspection of <strong>${address}</strong>.</p>
      <p><strong>Overall Condition Score: ${conditionScore}/100</strong></p>
      <p>${summary}</p>
      <p><a href="${portalUrl}" style="background:#0ea5e9;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:12px;">View Full Report</a></p>
      <p>Your report includes annotated photos, video footage, and recommended next steps.</p>
      <p>— The RoofScout Team</p>
    `,
  })
}
