import { useCallback, useState, useRef } from 'react'
import { Upload, FileText } from 'lucide-react'

interface FileUploadProps {
  onFileSelected: (file: File) => void
  disabled?: boolean
}

export function FileUpload({ onFileSelected, disabled }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.toLowerCase().endsWith('.srt')) {
        alert('Only .srt files are supported')
        return
      }
      if (file.size > 50 * 1024 * 1024) {
        alert('File too large (max 50MB)')
        return
      }
      setSelectedFile(file)
      onFileSelected(file)
    },
    [onFileSelected]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all
        ${dragOver
          ? 'border-accent bg-accent/10'
          : selectedFile
            ? 'border-primary/50 bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-surface-hover'
        }
        ${disabled ? 'pointer-events-none opacity-50' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".srt"
        onChange={handleChange}
        className="hidden"
      />

      {selectedFile ? (
        <div className="flex flex-col items-center gap-3">
          <FileText className="h-10 w-10 text-primary" />
          <div>
            <p className="text-base font-medium text-text">{selectedFile.name}</p>
            <p className="text-sm text-text-dim">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <Upload className="h-10 w-10 text-text-dim" />
          <div>
            <p className="text-base font-medium text-text">
              Drop your .srt file here
            </p>
            <p className="text-sm text-text-dim">or click to browse</p>
          </div>
        </div>
      )}
    </div>
  )
}
