import { useState, useCallback, useEffect } from 'react'
import { Languages, Settings, X, Download, ChevronDown, ChevronUp } from 'lucide-react'

import { FileUpload } from '@/components/FileUpload'
import { ModelSelector } from '@/components/ModelSelector'
import { LanguageSelector, SourceLanguageSelector } from '@/components/LanguageSelector'
import { SubtitlePreview } from '@/components/SubtitlePreview'
import { TranslationProgress } from '@/components/TranslationProgress'
import { TranslationResult } from '@/components/TranslationResult'
import { Statistics } from '@/components/Statistics'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

import * as api from '@/services/api'
import { useSSE } from '@/hooks/useSSE'
import type { SubtitleItem, ProgressEvent, AppStep } from '@/types'

export function HomePage() {
  const [step, setStep] = useState<AppStep>('upload')

  const [file, setFile] = useState<File | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [models, setModels] = useState<string[]>(['qwen3:14b', 'qwen3:8b', 'gemma3:12b'])
  const [model, setModel] = useState('qwen3:14b')
  const [sourceLanguage, setSourceLanguage] = useState('Chinese')
  const [targetLanguage, setTargetLanguage] = useState('English')
  const [filename, setFilename] = useState('')
  const [totalSubtitles, setTotalSubtitles] = useState(0)

  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([])
  const [translated, setTranslated] = useState(0)
  const [percent, setPercent] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [customPrompt, setCustomPrompt] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [streamUrl, setStreamUrl] = useState<string | null>(null)

  useEffect(() => {
    api.getModels().then(setModels).catch(() => {})
  }, [])

  const handleFileSelected = useCallback((f: File) => {
    setFile(f)
  }, [])

  const handleUpload = useCallback(async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.uploadSubtitle(file, sourceLanguage)
      setJobId(res.job_id)
      setFilename(res.filename)
      setTotalSubtitles(res.total_subtitles)
      setSubtitles([])
      setTranslated(0)
      setPercent(0)
      setStep('preview')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [file, sourceLanguage])

  useEffect(() => {
    if (step === 'preview' && jobId && subtitles.length === 0) {
      api.getSubtitles(jobId).then(setSubtitles).catch(() => {})
    }
  }, [step, jobId, subtitles.length])

  const handleTranslate = useCallback(async () => {
    if (!jobId) return
    setLoading(true)
    setError(null)
    setStep('translating')
    try {
      const res = await api.translateSubtitle(jobId, model, targetLanguage, customPrompt || null)
      setStreamUrl(res.stream_url)
    } catch (e: any) {
      setError(e.message)
      setStep('preview')
      setLoading(false)
    }
  }, [jobId, model, targetLanguage, customPrompt])

  const handleSSEEvent = useCallback((event: ProgressEvent) => {
    if (event.event === 'progress') {
      setTranslated(event.translated ?? 0)
      setPercent(event.percent ?? 0)
    } else if (event.event === 'complete') {
      setTranslated(event.total ?? 0)
      setPercent(100)
      setStreamUrl(null)
      setLoading(false)
      api.getSubtitles(jobId!).then(setSubtitles).then(() => setStep('result'))
    } else if (event.event === 'error') {
      setError(event.message ?? 'Translation failed')
      setStreamUrl(null)
      setLoading(false)
      setStep('preview')
    }
  }, [jobId])

  useSSE(streamUrl, handleSSEEvent)

  const handleUpdateTranslation = useCallback(
    (id: number, translation: string) => {
      setSubtitles((prev) =>
        prev.map((s) => (s.id === id ? { ...s, translation } : s))
      )
    },
    []
  )

  const handleDownload = useCallback((fmt: 'srt' | 'csv') => {
    if (!jobId) return
    const url = api.getDownloadUrl(jobId, fmt)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename.replace('.srt', '')}_translated.${fmt}`
    a.click()
  }, [jobId, filename])

  const handleReset = useCallback(() => {
    setStep('upload')
    setFile(null)
    setJobId(null)
    setSubtitles([])
    setTranslated(0)
    setPercent(0)
    setError(null)
    setStreamUrl(null)
  }, [])

  return (
    <div className="min-h-screen bg-[#11111b]">
      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Languages className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text">Subtitle Translator</h1>
            <p className="text-sm text-text-dim">Powered by Ollama</p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
            <X className="h-4 w-4 shrink-0" />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto hover:text-red-300">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Upload Step */}
        {(step === 'upload') && (
          <div className="space-y-6">
            <FileUpload onFileSelected={handleFileSelected} disabled={loading} />

            {file && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <SourceLanguageSelector
                    value={sourceLanguage}
                    onChange={setSourceLanguage}
                  />
                  <LanguageSelector
                    value={targetLanguage}
                    onChange={setTargetLanguage}
                  />
                </div>

                <ModelSelector
                  models={models}
                  value={model}
                  onChange={setModel}
                />

                {/* Advanced Settings */}
                <div>
                  <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-1 text-sm text-text-dim hover:text-text-muted transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Advanced Settings
                    {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {showAdvanced && (
                    <div className="mt-3 space-y-1.5">
                      <label className="text-text-muted text-sm font-medium">Custom Prompt</label>
                      <Textarea
                        placeholder="Override the default translation prompt..."
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        className="min-h-[80px] bg-surface border-border text-text text-sm placeholder:text-text-dim"
                      />
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleUpload}
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-dark text-white cursor-pointer"
                >
                  {loading ? 'Uploading...' : 'Upload & Preview'}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Preview Step */}
        {(step === 'preview' || step === 'translating' || step === 'result') && (
          <div className="space-y-6">
            {/* Stats */}
            <Statistics
              filename={filename}
              totalSubtitles={totalSubtitles}
              sourceLanguage={sourceLanguage}
            />

            {/* Controls for preview */}
            {step === 'preview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <LanguageSelector
                    value={targetLanguage}
                    onChange={setTargetLanguage}
                  />
                  <ModelSelector
                    models={models}
                    value={model}
                    onChange={setModel}
                  />
                </div>

                <Button
                  onClick={handleTranslate}
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-dark text-white cursor-pointer"
                >
                  {loading ? 'Starting...' : '▶ Translate'}
                </Button>
              </div>
            )}

            {/* Progress */}
            {step === 'translating' && (
              <TranslationProgress
                translated={translated}
                total={totalSubtitles}
                percent={percent}
              />
            )}

            {/* Preview */}
            {step === 'preview' && subtitles.length > 0 && (
              <div>
                <h2 className="text-sm font-medium text-text-muted mb-3">Preview</h2>
                <SubtitlePreview subtitles={subtitles} />
              </div>
            )}

            {/* Result */}
            {step === 'result' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium text-text-muted">
                    Translation Complete
                  </h2>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleDownload('srt')}
                      className="bg-primary hover:bg-primary-dark text-white cursor-pointer gap-1.5"
                    >
                      <Download className="h-4 w-4" />
                      .SRT
                    </Button>
                    <Button
                      onClick={() => handleDownload('csv')}
                      variant="outline"
                      className="border-border text-text hover:bg-surface-hover cursor-pointer gap-1.5"
                    >
                      <Download className="h-4 w-4" />
                      .CSV
                    </Button>
                    <Button
                      onClick={handleReset}
                      variant="ghost"
                      className="text-text-dim hover:text-text hover:bg-surface-hover cursor-pointer"
                    >
                      New File
                    </Button>
                  </div>
                </div>

                <TranslationResult
                  subtitles={subtitles}
                  onUpdate={handleUpdateTranslation}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
