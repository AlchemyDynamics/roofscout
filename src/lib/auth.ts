import { NextRequest, NextResponse } from 'next/server'

// Single-operator pilot auth: the pilot_auth cookie must match PILOT_PASSWORD.
// If PILOT_PASSWORD is not configured, everything is denied (fail closed).
export function isPilotCookieValid(value: string | undefined): boolean {
  const expected = process.env.PILOT_PASSWORD
  return Boolean(expected) && value === expected
}

// For API routes: returns a 401 response if the request is not authenticated,
// or null if the pilot is authorized.
export function requirePilot(req: NextRequest): NextResponse | null {
  if (!isPilotCookieValid(req.cookies.get('pilot_auth')?.value)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return null
}
