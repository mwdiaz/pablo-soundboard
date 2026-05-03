import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Clip } from '@/types'

type Props = {
  clip: Clip
  previewing: boolean
  onPreview: (clip: Clip) => void
  onAdd: (clip: Clip) => void
}

export function ClipPill({ clip, previewing, onPreview, onAdd }: Props) {
  return (
    <div
      role="group"
      data-clip-id={clip.id}
      style={{ touchAction: 'manipulation' }}
      className={cn(
        'group inline-flex select-none items-stretch overflow-hidden rounded-full border border-border bg-chip text-foreground transition-colors',
        'hover:bg-chip-hover',
        'has-focus-visible:outline has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        previewing && 'outline outline-2 outline-offset-2 outline-ring',
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        title="Tap to preview"
        onClick={(e) => {
          e.stopPropagation()
          onPreview(clip)
        }}
        className="h-auto rounded-none bg-transparent px-3 py-2 text-sm font-normal hover:bg-transparent focus-visible:ring-0"
      >
        {clip.label}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Add ${clip.label} to sentence`}
        title="Add to sentence"
        onClick={(e) => {
          e.stopPropagation()
          onAdd(clip)
        }}
        className="size-auto min-w-9 rounded-none border-l border-border bg-transparent px-2.5 text-muted-foreground hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:ring-0"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  )
}
