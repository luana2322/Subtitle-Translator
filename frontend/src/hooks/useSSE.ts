import { useEffect, useRef, useCallback } from 'react'
import type { ProgressEvent } from '@/types'

export function useSSE(
  url: string | null,
  onEvent: (event: ProgressEvent) => void
) {
  const eventSourceRef = useRef<EventSource | null>(null)
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!url) return

    cleanup()

    const es = new EventSource(url)
    eventSourceRef.current = es

    es.addEventListener('progress', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data) as ProgressEvent
        onEventRef.current(data)
      } catch { /* ignore parse errors */ }
    })

    es.addEventListener('complete', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data) as ProgressEvent
        onEventRef.current(data)
      } catch { /* ignore */ }
      es.close()
    })

    es.addEventListener('error', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data) as ProgressEvent
        onEventRef.current(data)
      } catch {
        onEventRef.current({ event: 'error', message: 'Connection lost' })
      }
      es.close()
    })

    es.onerror = () => {
      onEventRef.current({ event: 'error', message: 'Connection lost' })
      es.close()
    }

    return cleanup
  }, [url, cleanup])
}
