import type { UploadResponse, TranslateResponse, JobStatus, SubtitleItem } from '@/types'

const API_BASE = '/api'

export async function uploadSubtitle(
  file: File,
  sourceLanguage: string
): Promise<UploadResponse> {
  const form = new FormData()
  form.append('file', file)
  form.append('source_language', sourceLanguage)

  const res = await fetch(`${API_BASE}/subtitles/upload`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Upload failed' }))
    throw new Error(err.detail || 'Upload failed')
  }
  return res.json()
}

export async function translateSubtitle(
  jobId: string,
  model: string,
  targetLanguage: string,
  customPrompt?: string | null
): Promise<TranslateResponse> {
  const res = await fetch(`${API_BASE}/subtitles/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      job_id: jobId,
      model,
      target_language: targetLanguage,
      custom_prompt: customPrompt || null,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Translate failed' }))
    throw new Error(err.detail || 'Translate failed')
  }
  return res.json()
}

export async function getJobStatus(jobId: string): Promise<JobStatus> {
  const res = await fetch(`${API_BASE}/jobs/${jobId}`)
  if (!res.ok) throw new Error('Failed to get job status')
  return res.json()
}

export async function getModels(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/models`)
  if (!res.ok) return ['qwen3:14b', 'qwen3:8b', 'gemma3:12b']
  const data = await res.json()
  return data.models
}

export async function getSubtitles(jobId: string): Promise<SubtitleItem[]> {
  const res = await fetch(`${API_BASE}/subtitles/${jobId}`)
  if (!res.ok) throw new Error('Failed to get subtitles')
  const data = await res.json()
  return data.subtitles
}

export function getDownloadUrl(jobId: string, fmt: 'srt' | 'csv' = 'srt'): string {
  return `${API_BASE}/subtitles/download/${jobId}?fmt=${fmt}`
}

export function getStreamUrl(jobId: string): string {
  return `${API_BASE}/jobs/${jobId}/stream`
}

export async function deleteJob(jobId: string): Promise<void> {
  await fetch(`${API_BASE}/jobs/${jobId}`, { method: 'DELETE' })
}
