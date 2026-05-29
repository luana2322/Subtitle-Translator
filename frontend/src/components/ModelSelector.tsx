import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ModelSelectorProps {
  models: string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function ModelSelector({ models, value, onChange, disabled }: ModelSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-text-muted text-sm font-medium">Model</Label>
      <Select value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
        <SelectTrigger className="w-full bg-surface border-border text-text">
          <SelectValue placeholder="Select model" />
        </SelectTrigger>
        <SelectContent className="bg-surface border-border text-text">
          {models.map((m) => (
            <SelectItem key={m} value={m} className="focus:bg-surface-hover focus:text-text">
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
