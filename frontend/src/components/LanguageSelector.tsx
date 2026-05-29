import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Vietnamese', label: 'Vietnamese' },
  { value: 'Japanese', label: 'Japanese' },
  { value: 'Korean', label: 'Korean' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'Thai', label: 'Thai' },
  { value: 'Indonesian', label: 'Indonesian' },
]

interface LanguageSelectorProps {
  label?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function LanguageSelector({
  label = 'Target Language',
  value,
  onChange,
  disabled,
}: LanguageSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-text-muted text-sm font-medium">{label}</Label>
      <Select value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
        <SelectTrigger className="w-full bg-surface border-border text-text">
          <SelectValue placeholder="Select language" />
        </SelectTrigger>
        <SelectContent className="bg-surface border-border text-text">
          {LANGUAGES.map((lang) => (
            <SelectItem
              key={lang.value}
              value={lang.value}
              className="focus:bg-surface-hover focus:text-text"
            >
              {lang.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const SOURCE_LANG_LIST = [
  { value: 'Chinese', label: 'Chinese' },
  { value: 'English', label: 'English' },
  { value: 'Vietnamese', label: 'Vietnamese' },
]

export function SourceLanguageSelector({
  value,
  onChange,
  disabled,
}: LanguageSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-text-muted text-sm font-medium">Source Language</Label>
      <Select value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
        <SelectTrigger className="w-full bg-surface border-border text-text">
          <SelectValue placeholder="Select source language" />
        </SelectTrigger>
        <SelectContent className="bg-surface border-border text-text">
          {SOURCE_LANG_LIST.map((lang) => (
            <SelectItem
              key={lang.value}
              value={lang.value}
              className="focus:bg-surface-hover focus:text-text"
            >
              {lang.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
