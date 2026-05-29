interface TranslationProgressProps {
  translated: number
  total: number
  percent: number
}

export function TranslationProgress({ translated, total, percent }: TranslationProgressProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-text-muted">Translating...</span>
        <span className="text-text-dim">
          {translated} / {total} subtitles
        </span>
      </div>

      <div className="relative h-3 w-full overflow-hidden rounded-full bg-surface-alt">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-300 ease-out"
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>

      <div className="text-right">
        <span className="text-2xl font-bold text-primary">{percent}%</span>
      </div>
    </div>
  )
}
