export interface SubtitleItem {
  id: number
  start: string
  end: string
  text: string
  translation?: string | null
}

export interface UploadResponse {
  job_id: string
  filename: string
  total_subtitles: number
  source_language: string
}

export interface TranslateRequest {
  job_id: string
  model: string
  target_language: string
  custom_prompt?: string | null
}

export interface TranslateResponse {
  job_id: string
  status: string
  stream_url: string
}

export interface ProgressEvent {
  event: 'progress' | 'complete' | 'error'
  translated?: number
  total?: number
  percent?: number
  job_id?: string
  message?: string
}

export interface JobStatus {
  job_id: string
  filename: string
  source_language: string
  target_language?: string | null
  model?: string | null
  total: number
  translated: number
  status: string
  error?: string | null
}

export type AppStep = 'upload' | 'preview' | 'translating' | 'result'
