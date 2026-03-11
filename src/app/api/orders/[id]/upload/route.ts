import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'avi', 'mkv', 'm4v'])

function detectType(filename: string): 'VIDEO' | 'PHOTO' {
  const ext = filename.split('.').pop()?.toLowerCase() ?? ''
  return VIDEO_EXTENSIONS.has(ext) ? 'VIDEO' : 'PHOTO'
}

// Upload one file at a time — called per file from the client
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const shot = formData.get('shot') as string | null
  const section = formData.get('section') as string | null

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const order = await prisma.order.findUnique({ where: { id }, select: { id: true, status: true } })
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'IN_PROGRESS') {
    return NextResponse.json({ error: 'Order is not in progress' }, { status: 400 })
  }

  const uploadDir = path.join(process.cwd(), 'uploads', id)
  await mkdir(uploadDir, { recursive: true })

  const buffer = Buffer.from(await file.arrayBuffer())
  const sanitized = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filename = `${Date.now()}-${sanitized}`
  const filepath = path.join(uploadDir, filename)
  await writeFile(filepath, buffer)

  const type = detectType(filename)
  const url = `/uploads/${id}/${filename}`

  const item = await prisma.mediaItem.create({
    data: {
      orderId: id,
      type,
      url,
      filename,
      shot: shot || null,
      section: section || null,
    },
  })

  return NextResponse.json({ ok: true, item })
}

// List all media items for an order
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const items = await prisma.mediaItem.findMany({
    where: { orderId: id },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(items)
}
