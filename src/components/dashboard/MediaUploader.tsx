'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Upload, X, CheckCircle, AlertCircle, Film, Image, Loader2 } from 'lucide-react'

const SHOT_OPTIONS = [
  { value: 'address_confirm', label: '1 — Address Confirmation' },
  { value: 'wide_angle', label: '2 — Wide Establishing Shot' },
  { value: 'nadir', label: '3 — Top-Down (Nadir) Overview' },
  { value: 'section', label: '4 — Section Coverage' },
  { value: 'closeup', label: '5 — Close-Up / Issue Flag' },
]

const SECTION_OPTIONS = [
  { value: 'front', label: 'Front Slope' },
  { value: 'back', label: 'Back Slope' },
  { value: 'left', label: 'Left Side' },
  { value: 'right', label: 'Right Side' },
  { value: 'ridge', label: 'Ridge Line' },
  { value: 'gutter_front', label: 'Gutter — Front' },
  { value: 'gutter_back', label: 'Gutter — Back' },
  { value: 'gutter_left', label: 'Gutter — Left' },
  { value: 'gutter_right', label: 'Gutter — Right' },
  { value: 'chimney', label: 'Chimney / Flashing' },
  { value: 'vent', label: 'Vent / Penetration' },
  { value: 'other', label: 'Other' },
]

const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'avi', 'mkv', 'm4v'])

function isVideo(filename: string) {
  return VIDEO_EXTENSIONS.has(filename.split('.').pop()?.toLowerCase() ?? '')
}

interface UploadFile {
  id: string
  file: File
  shot: string
  section: string
  progress: number          // 0–100
  status: 'pending' | 'uploading' | 'done' | 'error'
  previewUrl?: string
  errorMsg?: string
}

interface SavedItem {
  id: string
  filename: string
  type: string
  shot: string | null
  section: string | null
  url: string
  createdAt: string
}

interface Props {
  orderId: string
  onComplete: () => void  // called after "Upload Complete" succeeds
}

export default function MediaUploader({ orderId, onComplete }: Props) {
  const [queue, setQueue] = useState<UploadFile[]>([])
  const [savedItems, setSavedItems] = useState<SavedItem[]>([])
  const [completing, setCompleting] = useState(false)
  const [defaultShot, setDefaultShot] = useState('section')
  const [defaultSection, setDefaultSection] = useState('front')
  const inputRef = useRef<HTMLInputElement>(null)

  // Fetch already-uploaded items on mount
  useEffect(() => {
    fetch(`/api/orders/${orderId}/upload`)
      .then((r) => r.json())
      .then((items) => Array.isArray(items) && setSavedItems(items))
      .catch(console.error)
  }, [orderId])

  // Generate preview URLs for images
  useEffect(() => {
    queue.forEach((qf) => {
      if (!qf.previewUrl && !isVideo(qf.file.name)) {
        const url = URL.createObjectURL(qf.file)
        setQueue((prev) =>
          prev.map((q) => (q.id === qf.id ? { ...q, previewUrl: url } : q))
        )
      }
    })
  }, [queue])

  function addFiles(files: FileList | File[]) {
    const newItems: UploadFile[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      shot: defaultShot,
      section: defaultSection,
      progress: 0,
      status: 'pending',
    }))
    setQueue((prev) => [...prev, ...newItems])
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    addFiles(e.dataTransfer.files)
  }, [defaultShot, defaultSection])

  function removeFromQueue(id: string) {
    setQueue((prev) => {
      const item = prev.find((q) => q.id === id)
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl)
      return prev.filter((q) => q.id !== id)
    })
  }

  function updateQueueItem(id: string, fields: Partial<UploadFile>) {
    setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, ...fields } : q)))
  }

  function uploadFile(qf: UploadFile): Promise<void> {
    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('file', qf.file)
      formData.append('shot', qf.shot)
      if (qf.shot === 'section') formData.append('section', qf.section)

      updateQueueItem(qf.id, { status: 'uploading', progress: 0 })

      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 100)
          updateQueueItem(qf.id, { progress: pct })
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const data = JSON.parse(xhr.responseText)
          updateQueueItem(qf.id, { status: 'done', progress: 100 })
          setSavedItems((prev) => [...prev, data.item])
          resolve()
        } else {
          const msg = JSON.parse(xhr.responseText)?.error ?? 'Upload failed'
          updateQueueItem(qf.id, { status: 'error', errorMsg: msg })
          reject(new Error(msg))
        }
      })

      xhr.addEventListener('error', () => {
        updateQueueItem(qf.id, { status: 'error', errorMsg: 'Network error' })
        reject(new Error('Network error'))
      })

      xhr.open('POST', `/api/orders/${orderId}/upload`)
      xhr.send(formData)
    })
  }

  async function uploadAll() {
    const pending = queue.filter((q) => q.status === 'pending')
    if (pending.length === 0) return

    for (const qf of pending) {
      try {
        await uploadFile(qf)
      } catch {
        // continue uploading remaining files even if one fails
      }
    }
  }

  async function handleComplete() {
    // Upload any remaining pending files first
    const pending = queue.filter((q) => q.status === 'pending')
    if (pending.length > 0) {
      toast.info(`Uploading ${pending.length} remaining file${pending.length > 1 ? 's' : ''}…`)
      await uploadAll()
    }

    const errors = queue.filter((q) => q.status === 'error')
    if (errors.length > 0) {
      toast.error(`${errors.length} file${errors.length > 1 ? 's' : ''} failed to upload. Fix before completing.`)
      return
    }

    setCompleting(true)
    const res = await fetch(`/api/orders/${orderId}/complete-upload`, { method: 'POST' })
    if (res.ok) {
      toast.success('Upload complete — ready for AI analysis')
      onComplete()
    } else {
      const { error } = await res.json()
      toast.error(error || 'Failed to complete upload')
    }
    setCompleting(false)
  }

  const pendingCount = queue.filter((q) => q.status === 'pending').length
  const uploadingCount = queue.filter((q) => q.status === 'uploading').length
  const doneCount = queue.filter((q) => q.status === 'done').length
  const errorCount = queue.filter((q) => q.status === 'error').length
  const totalMedia = savedItems.length

  return (
    <div className="space-y-4">
      {/* Already uploaded summary */}
      {totalMedia > 0 && (
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Already Uploaded ({totalMedia})
          </p>
          <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
            {savedItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-xs bg-white rounded-md px-2 py-1.5 border border-slate-100">
                {item.type === 'VIDEO'
                  ? <Film size={12} className="text-blue-400 shrink-0" />
                  : <Image size={12} className="text-green-400 shrink-0" />
                }
                <span className="truncate text-slate-600">
                  {item.shot?.replace('_', ' ')}
                  {item.section ? ` · ${item.section.replace('_', ' ')}` : ''}
                </span>
                <CheckCircle size={12} className="text-green-500 shrink-0 ml-auto" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Default shot/section for new files */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Default Shot Type</label>
          <select
            value={defaultShot}
            onChange={(e) => setDefaultShot(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {SHOT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        {defaultShot === 'section' && (
          <div>
            <label className="block text-xs text-slate-500 mb-1">Default Section</label>
            <select
              value={defaultSection}
              onChange={(e) => setDefaultSection(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {SECTION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Drop zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-slate-300 hover:border-sky-400 rounded-xl p-6 text-center cursor-pointer transition-colors group"
      >
        <Upload size={24} className="mx-auto text-slate-400 group-hover:text-sky-400 mb-2 transition-colors" />
        <p className="text-sm font-medium text-slate-600">Drop files here or click to browse</p>
        <p className="text-xs text-slate-400 mt-1">Photos (JPG, PNG) and Video (MP4, MOV)</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/mp4,video/quicktime,video/x-msvideo"
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </div>

      {/* Upload queue */}
      {queue.length > 0 && (
        <div className="space-y-2">
          {queue.map((qf) => (
            <div key={qf.id} className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="flex items-start gap-3">
                {/* Thumbnail or icon */}
                <div className="w-12 h-12 rounded-md overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                  {qf.previewUrl
                    ? <img src={qf.previewUrl} alt="" className="w-full h-full object-cover" />
                    : isVideo(qf.file.name)
                      ? <Film size={20} className="text-blue-400" />
                      : <Image size={20} className="text-slate-400" />
                  }
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-700 truncate">{qf.file.name}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {qf.status === 'done' && <CheckCircle size={14} className="text-green-500" />}
                      {qf.status === 'error' && <AlertCircle size={14} className="text-red-500" />}
                      {qf.status === 'uploading' && <Loader2 size={14} className="text-sky-500 animate-spin" />}
                      {qf.status === 'pending' && (
                        <button onClick={() => removeFromQueue(qf.id)} className="text-slate-400 hover:text-red-500">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Shot / section selectors (only while pending) */}
                  {qf.status === 'pending' && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={qf.shot}
                        onChange={(e) => updateQueueItem(qf.id, { shot: e.target.value })}
                        className="border border-slate-200 rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                      >
                        {SHOT_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      {qf.shot === 'section' && (
                        <select
                          value={qf.section}
                          onChange={(e) => updateQueueItem(qf.id, { section: e.target.value })}
                          className="border border-slate-200 rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                        >
                          {SECTION_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  {/* Progress bar */}
                  {(qf.status === 'uploading' || qf.status === 'done') && (
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${qf.status === 'done' ? 'bg-green-500' : 'bg-sky-500'}`}
                        style={{ width: `${qf.progress}%` }}
                      />
                    </div>
                  )}

                  {qf.status === 'error' && (
                    <p className="text-xs text-red-500">{qf.errorMsg}</p>
                  )}

                  {qf.status === 'done' && (
                    <p className="text-xs text-green-600">Uploaded</p>
                  )}

                  {qf.status === 'uploading' && (
                    <p className="text-xs text-sky-600">{qf.progress}%</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload pending button */}
      {pendingCount > 0 && (
        <button
          onClick={uploadAll}
          disabled={uploadingCount > 0}
          className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-slate-300 text-white font-semibold py-2 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
        >
          {uploadingCount > 0
            ? <><Loader2 size={14} className="animate-spin" /> Uploading…</>
            : `Upload ${pendingCount} File${pendingCount > 1 ? 's' : ''}`
          }
        </button>
      )}

      {/* Upload stats */}
      {queue.length > 0 && (
        <p className="text-xs text-center text-slate-400">
          {doneCount} done · {pendingCount} pending · {errorCount > 0 ? `${errorCount} failed · ` : ''}{totalMedia} total on server
        </p>
      )}

      {/* Complete upload */}
      <div className="pt-2 border-t border-slate-100">
        <p className="text-xs text-slate-500 mb-2">
          When all files are uploaded, mark complete to enable AI analysis.
        </p>
        <button
          onClick={handleComplete}
          disabled={completing || uploadingCount > 0 || totalMedia + doneCount === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
        >
          {completing
            ? <><Loader2 size={14} className="animate-spin" /> Completing…</>
            : 'Mark Upload Complete →'
          }
        </button>
      </div>
    </div>
  )
}
