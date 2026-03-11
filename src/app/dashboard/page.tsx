import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import DashboardClient from '@/components/dashboard/DashboardClient'

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const auth = cookieStore.get('pilot_auth')?.value

  if (auth !== process.env.PILOT_PASSWORD) {
    redirect('/dashboard/login')
  }

  return <DashboardClient />
}
