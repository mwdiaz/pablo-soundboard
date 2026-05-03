import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'

const STATIC_SRC = '/media/image/pablo_interesting_original.jpg'
const TALKING_SRC = '/media/image/pablo_talking.gif'

export function PabloStage({ talking }: { talking: boolean }) {
  // Append a cache-busting query string each time we start talking so the
  // GIF restarts from frame 0.
  const [talkingSrc, setTalkingSrc] = useState(TALKING_SRC)
  useEffect(() => {
    if (talking) setTalkingSrc(`${TALKING_SRC}?t=${Date.now()}`)
  }, [talking])

  return (
    <Card>
      <CardContent className="flex items-center justify-center p-4 sm:p-6">
        <img
          src={talking ? talkingSrc : STATIC_SRC}
          alt="Pablo"
          draggable={false}
          className="max-h-[280px] max-w-full select-none rounded-lg"
        />
      </CardContent>
    </Card>
  )
}
