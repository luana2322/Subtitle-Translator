import { FileText, Subtitles, Languages } from 'lucide-react'

interface StatisticsProps {
  filename: string
  totalSubtitles: number
  sourceLanguage: string
}

export function Statistics({ filename, totalSubtitles, sourceLanguage }: StatisticsProps) {
  const stats = [
    {
      icon: FileText,
      label: 'File',
      value: filename,
    },
    {
      icon: Subtitles,
      label: 'Subtitles',
      value: totalSubtitles.toLocaleString(),
    },
    {
      icon: Languages,
      label: 'Source',
      value: sourceLanguage,
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5"
        >
          <s.icon className="h-5 w-5 text-primary shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-text-dim">{s.label}</p>
            <p className="text-sm font-medium text-text truncate">{s.value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
