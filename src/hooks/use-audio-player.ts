import { useCallback, useEffect, useRef, useState } from 'react'
import type { Clip } from '@/types'

function urlForClip(clip: Clip): string {
  return clip.url
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')
}

export type PlayerState = {
  /** True while the soundboard is playing one or more clips. */
  playing: boolean
  /** uid of the currently-playing sentence item, if any. */
  currentItemUid: string | null
  /** id of the currently-previewing library clip, if any. */
  previewClipId: number | null
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const abortRef = useRef(false)
  const [state, setState] = useState<PlayerState>({
    playing: false,
    currentItemUid: null,
    previewClipId: null,
  })

  const stop = useCallback(() => {
    abortRef.current = true
    const a = audioRef.current
    if (a) {
      try {
        a.pause()
        a.currentTime = 0
      } catch {
        // ignore
      }
    }
    audioRef.current = null
    setState({ playing: false, currentItemUid: null, previewClipId: null })
  }, [])

  const playOne = useCallback((clip: Clip): Promise<void> => {
    return new Promise((resolve, reject) => {
      const audio = new Audio(urlForClip(clip))
      audioRef.current = audio
      audio.addEventListener('ended', () => resolve())
      audio.addEventListener('error', (e) => reject(e))
      audio.play().catch(reject)
    })
  }, [])

  const preview = useCallback(
    async (clip: Clip) => {
      stop()
      abortRef.current = false
      setState({
        playing: true,
        currentItemUid: null,
        previewClipId: clip.id,
      })
      try {
        await playOne(clip)
      } catch (err) {
        console.error('Preview failed', err)
      } finally {
        if (!abortRef.current) {
          setState({ playing: false, currentItemUid: null, previewClipId: null })
        }
      }
    },
    [playOne, stop],
  )

  const playSentence = useCallback(
    async (items: { uid: string; clip: Clip }[]) => {
      if (items.length === 0) return
      stop()
      abortRef.current = false
      try {
        for (const item of items) {
          if (abortRef.current) break
          setState({
            playing: true,
            currentItemUid: item.uid,
            previewClipId: null,
          })
          try {
            await playOne(item.clip)
          } catch (err) {
            console.error('Playback error', err)
          }
        }
      } finally {
        if (!abortRef.current) {
          setState({ playing: false, currentItemUid: null, previewClipId: null })
        }
      }
    },
    [playOne, stop],
  )

  useEffect(() => () => stop(), [stop])

  return { state, preview, playSentence, stop }
}
