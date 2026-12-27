// The studio's review tool (/studio): a run is one batch of drawings made
// on a rented machine, reviewed as moving sprites and as stills.

/** A picture placed by its axis: the point that stays still in a move. */
export interface StudioPicture {
  file: string
  axis: [number, number]
  /** Pixels of this file for one pixel of the finished sprite. */
  scale: number
}

export interface StudioDrawing {
  id: string
  label: string
  /** Axis and scale shared by every try of this drawing. */
  axis: [number, number]
  scale: number
  /** The originals to compare with, by row name. */
  refs: Record<string, StudioPicture>
}

export interface StudioMove {
  id: string
  title: string
  note?: string
  frames: { drawing: string, ticks: number, x?: number, y?: number, flip?: boolean }[]
}

export interface StudioManifest {
  title: string
  createdAt: string
  drawings: StudioDrawing[]
  moves: StudioMove[]
}

export interface StudioMark {
  item: string
  verdict: 'accept' | 'reject' | null
  pick: string | null
  note: string
}

export interface StudioRunSummary { run: string, title: string, createdAt: string }

export interface StudioRun {
  run: string
  manifest: StudioManifest
  /** Every try so far, as "tries/<drawing>/<name>.png". */
  tries: string[]
  marks: StudioMark[]
}

const RUN = /^[a-z0-9][a-z0-9-]{0,63}$/
const FILE = /^(?:tries|refs)(?:\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}){1,3}\.(?:png|jpg|webp)$/
const ITEM = /^(?:drawing|move)\/[A-Za-z0-9._-]{1,64}$/

export const isRunId = (s: unknown): s is string => typeof s === 'string' && RUN.test(s)
export const isRunFile = (s: unknown): s is string => typeof s === 'string' && FILE.test(s)
export const isMarkItem = (s: unknown): s is string => typeof s === 'string' && ITEM.test(s)
/** The drawing a try belongs to. */
export const drawingOf = (file: string): string => file.split('/')[1] ?? ''
