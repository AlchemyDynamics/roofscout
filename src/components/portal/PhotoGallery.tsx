'use client'

import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface Photo {
  id: string
  url: string
  section: string | null
  shot: string | null
}

interface GroupedPhotos {
  section: string
  label: string
  photos: Photo[]
}

const SECTION_ORDER = [
  'address_confirm',
  'wide_angle',
  'nadir',
  'front',
  'back',
  'left',
  'right',
  'ridge',
  'gutter_front',
  'gutter_back',
  'gutter_left',
  'gutter_right',
  'chimney',
  'vent',
  'other',
]

const SECTION_LABELS: Record<string, string> = {
  address_confirm: 'Address Confirmation',
  wide_angle: 'Wide Shot',
  nadir: 'Top-Down Overview',
  front: 'Front Slope',
  back: 'Back Slope',
  left: 'Left Side',
  right: 'Right Side',
  ridge: 'Ridge Line',
  gutter_front: 'Gutter — Front',
  gutter_back: 'Gutter — Back',
  gutter_left: 'Gutter — Left',
  gutter_right: 'Gutter — Right',
  chimney: 'Chimney & Flashing',
  vent: 'Vents & Penetrations',
  other: 'Other',
}

function groupPhotos(photos: Photo[]): GroupedPhotos[] {
  const map = new Map<string, Photo[]>()

  for (const photo of photos) {
    // Use shot type for grouping if section is null (e.g. address_confirm, nadir)
    const key = photo.section ?? photo.shot ?? 'other'
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(photo)
  }

  return SECTION_ORDER
    .filter((key) => map.has(key))
    .map((key) => ({
      section: key,
      label: SECTION_LABELS[key] ?? key,
      photos: map.get(key)!,
    }))
}

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  // Flatten all photos into a single ordered array for lightbox navigation
  const grouped = groupPhotos(photos)
  const allPhotos = grouped.flatMap((g) => g.photos)

  function openLightbox(photo: Photo) {
    const idx = allPhotos.findIndex((p) => p.id === photo.id)
    setLightboxIndex(idx)
  }

  function closeLightbox() {
    setLightboxIndex(null)
  }

  function prev() {
    setLightboxIndex((i) => (i !== null ? Math.max(0, i - 1) : null))
  }

  function next() {
    setLightboxIndex((i) => (i !== null ? Math.min(allPhotos.length - 1, i + 1) : null))
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') prev()
    if (e.key === 'ArrowRight') next()
    if (e.key === 'Escape') closeLightbox()
  }

  if (photos.length === 0) return null

  return (
    <>
      <div className="space-y-6">
        {grouped.map((group) => (
          <div key={group.section}>
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
              {group.label} ({group.photos.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {group.photos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => openLightbox(photo)}
                  className="rounded-lg overflow-hidden border border-slate-200 hover:border-sky-400 transition-colors group focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.section ?? 'Roof photo'}
                    className="w-full object-cover aspect-video group-hover:opacity-90 transition-opacity"
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          {/* Close */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors z-10"
            aria-label="Close"
          >
            <X size={24} />
          </button>

          {/* Counter */}
          <p className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {lightboxIndex + 1} / {allPhotos.length}
          </p>

          {/* Prev */}
          {lightboxIndex > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); prev() }}
              className="absolute left-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Previous"
            >
              <ChevronLeft size={32} />
            </button>
          )}

          {/* Image */}
          <div className="max-w-4xl max-h-[85vh] mx-16" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allPhotos[lightboxIndex].url}
              alt="Inspection photo"
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
            {(allPhotos[lightboxIndex].section || allPhotos[lightboxIndex].shot) && (
              <p className="text-white/60 text-sm text-center mt-3">
                {SECTION_LABELS[allPhotos[lightboxIndex].section ?? allPhotos[lightboxIndex].shot ?? ''] ?? ''}
              </p>
            )}
          </div>

          {/* Next */}
          {lightboxIndex < allPhotos.length - 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); next() }}
              className="absolute right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Next"
            >
              <ChevronRight size={32} />
            </button>
          )}
        </div>
      )}
    </>
  )
}
