import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const formData = await req.formData()
  const files = formData.getAll('files') as File[]
  const shot = formData.get('shot') as string | null
  const section = formData.get('section') as string | null
  const type = (formData.get('type') as string) || 'PHOTO'

  const uploadDir = path.join(process.cwd(), 'uploads', id)
  await mkdir(uploadDir, { recursive: true })

  const savedItems = []

  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer())
    const filename = `${Date.now()}-${file.name}`
    const filepath = path.join(uploadDir, filename)
    await writeFile(filepath, buffer)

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
    savedItems.push(item)
  }

  await prisma.order.update({
    where: { id },
    data: { status: 'PROCESSING' },
  })

  return NextResponse.json({ ok: true, items: savedItems })
}
