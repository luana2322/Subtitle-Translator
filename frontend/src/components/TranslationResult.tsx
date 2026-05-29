import { useState, useMemo } from 'react'
import type { SubtitleItem } from '@/types'
import { Pagination } from './Pagination'
import { Pencil, Check, X } from 'lucide-react'

interface TranslationResultProps {
  subtitles: SubtitleItem[]
  onUpdate: (id: number, translation: string) => void
}

const PAGE_SIZE = 50

export function TranslationResult({ subtitles, onUpdate }: TranslationResultProps) {
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')

  const totalPages = Math.ceil(subtitles.length / PAGE_SIZE)

  const pageItems = useMemo(
    () => subtitles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [subtitles, page]
  )

  const startEdit = (item: SubtitleItem) => {
    setEditingId(item.id)
    setEditValue(item.translation || item.text)
  }

  const saveEdit = () => {
    if (editingId !== null && editValue.trim()) {
      onUpdate(editingId, editValue.trim())
    }
    setEditingId(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-alt border-b border-border">
              <th className="px-3 py-2.5 text-left text-text-dim font-medium w-12">#</th>
              <th className="px-3 py-2.5 text-left text-text-dim font-medium">Original</th>
              <th className="px-3 py-2.5 text-left text-text-dim font-medium">Translation</th>
              <th className="px-3 py-2.5 text-center text-text-dim font-medium w-16">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pageItems.map((item) => (
              <tr key={item.id} className="hover:bg-surface-hover transition-colors">
                <td className="px-3 py-2 text-text-dim">{item.id}</td>
                <td className="px-3 py-2 text-text">{item.text}</td>
                <td className="px-3 py-2">
                  {editingId === item.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 bg-surface-alt border border-border rounded px-2 py-1 text-text text-sm focus:outline-none focus:border-primary"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') cancelEdit()
                        }}
                      />
                      <button
                        onClick={saveEdit}
                        className="p-1 rounded text-green-500 hover:bg-surface-hover"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-1 rounded text-red-500 hover:bg-surface-hover"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className={item.translation ? 'text-text' : 'text-text-dim italic'}>
                      {item.translation || 'Not translated'}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 text-center">
                  <button
                    onClick={() => startEdit(item)}
                    className="p-1 rounded text-text-dim hover:text-accent hover:bg-surface-hover transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </td>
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
