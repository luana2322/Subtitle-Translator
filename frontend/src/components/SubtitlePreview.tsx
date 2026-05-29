import { useState, useMemo } from 'react'
import type { SubtitleItem } from '@/types'
import { Pagination } from './Pagination'

interface SubtitlePreviewProps {
  subtitles: SubtitleItem[]
}

const PAGE_SIZE = 50

export function SubtitlePreview({ subtitles }: SubtitlePreviewProps) {
  const [page, setPage] = useState(1)

  const totalPages = Math.ceil(subtitles.length / PAGE_SIZE)

  const pageItems = useMemo(
    () => subtitles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [subtitles, page]
  )

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-alt border-b border-border">
              <th className="px-3 py-2.5 text-left text-text-dim font-medium w-12">#</th>
              <th className="px-3 py-2.5 text-left text-text-dim font-medium w-32">Start</th>
              <th className="px-3 py-2.5 text-left text-text-dim font-medium w-32">End</th>
              <th className="px-3 py-2.5 text-left text-text-dim font-medium">Original</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pageItems.map((item) => (
              <tr key={item.id} className="hover:bg-surface-hover transition-colors">
                <td className="px-3 py-2 text-text-dim">{item.id}</td>
                <td className="px-3 py-2 text-text-muted font-mono text-xs">{item.start}</td>
                <td className="px-3 py-2 text-text-muted font-mono text-xs">{item.end}</td>
                <td className="px-3 py-2 text-text">{item.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
