import { useMemo, useState } from 'react'
import { ReactSortable } from 'react-sortablejs'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ClipPill } from '@/components/ClipPill'
import type { Clip } from '@/types'

type Props = {
  clips: Clip[]
  previewingClipId: number | null
  onPreview: (clip: Clip) => void
  onAdd: (clip: Clip) => void
}

function isPhrase(label: string) {
  return /\s/.test(label.trim())
}

function alphabetical(a: Clip, b: Clip) {
  return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
}

export function ClipLibrary({
  clips,
  previewingClipId,
  onPreview,
  onAdd,
}: Props) {
  const [search, setSearch] = useState('')

  const { singles, phrases } = useMemo(() => {
    const q = search.trim().toLowerCase()
    const matches = q
      ? clips.filter((c) => c.label.toLowerCase().includes(q))
      : clips.slice()
    return {
      singles: matches.filter((c) => !isPhrase(c.label)).sort(alphabetical),
      phrases: matches.filter((c) => isPhrase(c.label)).sort(alphabetical),
    }
  }, [clips, search])

  const groups = [
    { key: 'single' as const, title: 'Single words', clips: singles },
    { key: 'phrases' as const, title: 'Phrases', clips: phrases },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clips</CardTitle>
        <CardAction>
          <Input
            type="search"
            value={search}
            placeholder="Search clips…"
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
            className="sm:w-64"
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-[50vh] pr-2">
          <div className="flex flex-col gap-1">
            {groups.map((group) => {
              if (group.clips.length === 0) return null
              return (
                <div key={group.key}>
                  <h3 className="mt-2 mb-0.5 px-1 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
                    {group.title} · {group.clips.length}
                  </h3>
                  <ReactSortable
                    tag="div"
                    className="flex flex-wrap gap-1.5"
                    list={group.clips.map((c) => ({ id: c.id, clip: c }))}
                    setList={() => {
                      /* library is read-only; clones go to the sentence */
                    }}
                    group={{ name: 'clips', pull: 'clone', put: false }}
                    sort={false}
                    animation={150}
                    delay={200}
                    delayOnTouchOnly
                    touchStartThreshold={5}
                  >
                    {group.clips.map((clip) => (
                      <div key={clip.id} data-clip-id={clip.id}>
                        <ClipPill
                          clip={clip}
                          previewing={previewingClipId === clip.id}
                          onPreview={onPreview}
                          onAdd={onAdd}
                        />
                      </div>
                    ))}
                  </ReactSortable>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
