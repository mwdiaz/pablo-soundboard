import { useEffect, useRef } from 'react'
import { ReactSortable } from 'react-sortablejs'
import { Play, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Clip, SentenceItem } from '@/types'

type Props = {
  items: SentenceItem[]
  setItems: (items: SentenceItem[]) => void
  playingItemUid: string | null
  isPlaying: boolean
  onPlay: () => void
  onStop: () => void
  onClear: () => void
  onRemove: (uid: string) => void
}

function newUid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// Each element in the ReactSortable list needs an `id`. Sentence items use
// their uid; the placeholder gets a sentinel id and a missing `clip`.
type ListEntry = { id: string; clip?: Clip; uid?: string }

export function SentenceArea({
  items,
  setItems,
  playingItemUid,
  isPlaying,
  onPlay,
  onStop,
  onClear,
  onRemove,
}: Props) {
  const listRef = useRef<HTMLOListElement | null>(null)

  // Auto-scroll the currently playing chip into view.
  useEffect(() => {
    if (!playingItemUid || !listRef.current) return
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-uid="${playingItemUid}"]`,
    )
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [playingItemUid])

  const sortableList: ListEntry[] = items.map((it) => ({
    id: it.uid,
    uid: it.uid,
    clip: it.clip,
  }))

  const handleSetList = (next: ListEntry[]) => {
    // Strip placeholder + any non-clip entries; mint uids for fresh clones.
    const realEntries = next.filter((e) => !!e.clip)
    setItems(
      realEntries.map((e) => ({
        uid: e.uid ?? newUid(),
        clip: e.clip!,
      })),
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentence</CardTitle>
        <CardAction>
          <Button
            type="button"
            onClick={onPlay}
            disabled={isPlaying || items.length === 0}
            className="font-semibold"
          >
            <Play /> Play
          </Button>
          <Button type="button" variant="outline" onClick={onStop}>
            <Square /> Stop
          </Button>
          <Button type="button" variant="outline" onClick={onClear}>
            Clear
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ReactSortable
          tag="ol"
          // @ts-expect-error react-sortablejs accepts a ref but its types don't expose it for tag="ol".
          ref={listRef}
          list={sortableList}
          setList={handleSetList}
          group={{ name: 'clips', pull: false, put: true }}
          animation={150}
          delay={100}
          delayOnTouchOnly
          touchStartThreshold={5}
          filter=".sentence-placeholder"
          preventOnFilter={false}
          className="m-0 flex min-h-16 list-none flex-wrap items-start gap-2 rounded-lg border border-dashed border-border bg-muted p-2.5"
        >
          {items.length === 0 ? (
            <li
              key="placeholder"
              className="sentence-placeholder px-1 py-1.5 text-sm italic text-muted-foreground"
            >
              Tap + or drag clips here…
            </li>
          ) : (
            items.map((item) => {
              const isPlayingThis = playingItemUid === item.uid
              return (
                <li
                  key={item.uid}
                  data-uid={item.uid}
                  className={cn(
                    'inline-flex cursor-grab select-none items-center gap-1 rounded-full border border-border bg-chip pl-3 pr-1 py-1 text-sm transition-colors',
                    isPlayingThis &&
                      'border-primary bg-primary text-primary-foreground',
                  )}
                >
                  <span>{item.clip.label}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove"
                    title="Remove"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemove(item.uid)
                    }}
                    className={cn(
                      'size-6 rounded-full text-current opacity-70 hover:bg-transparent hover:opacity-100',
                      isPlayingThis
                        ? 'hover:text-primary-foreground'
                        : 'hover:text-destructive',
                    )}
                  >
                    <X className="size-3.5" />
                  </Button>
                </li>
              )
            })
          )}
        </ReactSortable>
      </CardContent>
    </Card>
  )
}
