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
  summary: string,
  urgentCount = 0,
  monitorCount = 0,
  inspectedDate?: string
) {
  function conditionLabel(score: number) {
    if (score >= 90) return 'Excellent'
    if (score >= 75) return 'Good'
    if (score >= 60) return 'Fair'
    if (score >= 40) return 'Poor'
    return 'Critical'
  }

  function scoreColor(score: number) {
    if (score >= 75) return '#16a34a'  // green-600
    if (score >= 60) return '#d97706'  // amber-600
    return '#dc2626'                   // red-600
  }

  const color  = scoreColor(conditionScore)
  const label  = conditionLabel(conditionScore)
  const isUrgent = urgentCount > 0
  const subject = isUrgent
    ? `⚠️ Your Roof Inspection Report — ${urgentCount} Urgent Issue${urgentCount > 1 ? 's' : ''} Found`
    : `Your Roof Inspection Report Is Ready — RoofScout`

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>RoofScout Inspection Report</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">

        <!-- Header -->
        <tr>
          <td style="background:#0f172a;padding:28px 32px;">
            <p style="margin:0 0 6px;color:#38bdf8;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">RoofScout · Drone Inspection</p>
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;line-height:1.3;">Your inspection report<br>is ready, ${name}.</h1>
          </td>
        </tr>

        <!-- Property -->
        <tr>
          <td style="padding:20px 32px;border-bottom:1px solid #e2e8f0;">
            <p style="margin:0 0 4px;color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Property</p>
            <p style="margin:0;color:#0f172a;font-size:15px;font-weight:600;">${address}</p>
            ${inspectedDate ? `<p style="margin:4px 0 0;color:#64748b;font-size:13px;">Inspected: ${inspectedDate}</p>` : ''}
          </td>
        </tr>

        <!-- Score -->
        <tr>
          <td style="padding:28px 32px;text-align:center;border-bottom:1px solid #e2e8f0;">
            <p style="margin:0 0 8px;color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Overall Condition Score</p>
            <p style="margin:0;color:${color};font-size:72px;font-weight:900;line-height:1;">${conditionScore}</p>
            <p style="margin:4px 0 4px;color:#94a3b8;font-size:13px;">out of 100</p>
            <span style="display:inline-block;background:${color}18;color:${color};font-size:13px;font-weight:700;padding:4px 14px;border-radius:99px;margin-bottom:16px;">${label}</span>
            <!-- Table-based progress bar for email client compatibility -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:4px;">
              <tr>
                <td width="${conditionScore}%" height="8" style="background:${color};border-radius:4px;font-size:0;">&nbsp;</td>
                <td height="8" style="background:#e2e8f0;border-radius:4px;font-size:0;">&nbsp;</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Finding counts -->
        <tr>
          <td style="padding:20px 32px;border-bottom:1px solid #e2e8f0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td width="33%" style="text-align:center;padding:12px 8px;background:${urgentCount > 0 ? '#fef2f2' : '#f8fafc'};border-radius:10px;margin:4px;">
                  <p style="margin:0;font-size:28px;font-weight:800;color:${urgentCount > 0 ? '#dc2626' : '#cbd5e1'};">${urgentCount}</p>
                  <p style="margin:4px 0 0;font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;">Urgent</p>
                </td>
                <td width="4%"></td>
                <td width="33%" style="text-align:center;padding:12px 8px;background:${monitorCount > 0 ? '#fffbeb' : '#f8fafc'};border-radius:10px;">
                  <p style="margin:0;font-size:28px;font-weight:800;color:${monitorCount > 0 ? '#d97706' : '#cbd5e1'};">${monitorCount}</p>
                  <p style="margin:4px 0 0;font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;">Monitor</p>
                </td>
                <td width="4%"></td>
                <td width="33%" style="text-align:center;padding:12px 8px;background:#f8fafc;border-radius:10px;">
                  <p style="margin:0;font-size:28px;font-weight:800;color:#94a3b8;">📋</p>
                  <p style="margin:4px 0 0;font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;">Full Report</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Summary -->
        <tr>
          <td style="padding:24px 32px;border-bottom:1px solid #e2e8f0;">
            <p style="margin:0 0 8px;color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Inspector Summary</p>
            <p style="margin:0;color:#334155;font-size:14px;line-height:1.6;">${summary}</p>
          </td>
        </tr>

        ${isUrgent ? `
        <!-- Urgent alert -->
        <tr>
          <td style="padding:20px 32px;background:#fef2f2;border-bottom:1px solid #fecaca;">
            <p style="margin:0 0 6px;color:#991b1b;font-size:13px;font-weight:700;">⚠️ Action Recommended</p>
            <p style="margin:0;color:#b91c1c;font-size:13px;line-height:1.5;">This report identified ${urgentCount} urgent issue${urgentCount > 1 ? 's' : ''}. We recommend contacting a licensed roofing contractor for a professional assessment and repair quote.</p>
          </td>
        </tr>` : ''}

        <!-- CTA -->
        <tr>
          <td style="padding:32px;text-align:center;">
            <a href="${portalUrl}" style="display:inline-block;background:#0ea5e9;color:#ffffff;font-size:16px;font-weight:700;padding:16px 36px;border-radius:10px;text-decoration:none;letter-spacing:0.3px;">View Full Report →</a>
            <p style="margin:16px 0 0;color:#94a3b8;font-size:12px;">Includes photos, video footage, and detailed findings</p>
          </td>
        </tr>

        <!-- What's included -->
        <tr>
          <td style="padding:0 32px 24px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:10px;padding:16px;">
              <tr><td style="padding:16px;">
                <p style="margin:0 0 10px;color:#475569;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Your report includes</p>
                <p style="margin:0 0 6px;color:#475569;font-size:13px;">✓ &nbsp;Annotated inspection photos by section</p>
                <p style="margin:0 0 6px;color:#475569;font-size:13px;">✓ &nbsp;Full drone video walkthrough</p>
                <p style="margin:0 0 6px;color:#475569;font-size:13px;">✓ &nbsp;AI-analyzed condition findings</p>
                <p style="margin:0;color:#475569;font-size:13px;">✓ &nbsp;Recommended next steps</p>
              </td></tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#0f172a;padding:20px 32px;text-align:center;">
            <p style="margin:0 0 4px;color:#94a3b8;font-size:12px;font-weight:600;">RoofScout · FAA Part 107 Certified</p>
            <p style="margin:0;color:#64748b;font-size:11px;">Questions? Reply to this email or contact hello@roofscout.com</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`

  await resend.emails.send({
    from: 'RoofScout <hello@roofscout.com>',
    to,
    subject,
    html,
  })
}
