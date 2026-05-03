export type Clip = {
  id: number
  label: string
  url: string
}

// Items inside the sentence carry their own instance id so the same clip
// can appear multiple times.
export type SentenceItem = {
  uid: string
  clip: Clip
}
