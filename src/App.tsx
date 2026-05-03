import { useCallback, useEffect, useMemo, useState } from 'react'
import { PabloStage } from '@/components/PabloStage'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ClipLibrary } from '@/components/ClipLibrary'
import { SentenceArea } from '@/components/SentenceArea'
import { useAudioPlayer } from '@/hooks/use-audio-player'
import type { Clip, SentenceItem } from '@/types'

function newUid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function App() {
  const [clips, setClips] = useState<Clip[]>([])
  const [items, setItems] = useState<SentenceItem[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const { state, preview, playSentence, stop } = useAudioPlayer()

  useEffect(() => {
    let cancelled = false
    fetch('/manifest.json', { cache: 'no-cache' })
      .then((r) => r.json())
      .then((data: { clips: Clip[] }) => {
        if (cancelled) return
        setClips(data.clips)
      })
      .catch((err) => {
        console.error('Failed to load manifest', err)
        if (!cancelled) setLoadError('Failed to load clips.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handlePreview = useCallback(
    (clip: Clip) => {
      void preview(clip)
    },
    [preview],
  )

  const handleAdd = useCallback((clip: Clip) => {
    setItems((prev) => [...prev, { uid: newUid(), clip }])
  }, [])

  const handleRemove = useCallback((uid: string) => {
    setItems((prev) => prev.filter((it) => it.uid !== uid))
  }, [])

  const handlePlay = useCallback(() => {
    void playSentence(items)
  }, [items, playSentence])

  const handleClear = useCallback(() => {
    stop()
    setItems([])
  }, [stop])

  const talking = state.playing

  // Memoize clip rendering inputs to avoid extra renders.
  const previewingClipId = useMemo(
    () => state.previewClipId,
    [state.previewClipId],
  )

  return (
    <div className="mx-auto flex max-w-[980px] flex-col gap-4 px-4 pb-16 pt-4">
      <header className="relative px-2 pt-2 text-center">
        <div className="absolute right-1 top-1">
          <ThemeToggle />
        </div>
        <h1 className="m-0 text-xl font-bold tracking-tight sm:text-[22px]">
          Pablo Speaks
        </h1>
        <p className="mt-1 mb-0 text-xs text-muted-foreground sm:text-sm">
          Tap <strong>+</strong> or drag clips into the sentence, then press
          play. Tap a clip to preview it.
        </p>
      </header>

      <PabloStage talking={talking} />

      <SentenceArea
        items={items}
        setItems={setItems}
        playingItemUid={state.currentItemUid}
        isPlaying={state.playing && !state.previewClipId}
        onPlay={handlePlay}
        onStop={stop}
        onClear={handleClear}
        onRemove={handleRemove}
      />

      {loadError ? (
        <p className="rounded-xl bg-panel p-4 text-center text-sm text-destructive shadow-md">
          {loadError}
        </p>
      ) : (
        <ClipLibrary
          clips={clips}
          previewingClipId={previewingClipId}
          onPreview={handlePreview}
          onAdd={handleAdd}
        />
      )}
    </div>
  )
}

export default App
