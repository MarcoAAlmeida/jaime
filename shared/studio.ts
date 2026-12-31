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

/** Pictures or sounds of one subject: a face, a costume sheet, a cover, a fighter's voice. */
export interface StudioGroup {
  id: string
  title: string
  note?: string
  /** Pictures to compare with. */
  refs?: { label: string, file: string }[]
  /** The settings tried, by the start of the file name: "<id>-…". */
  variants?: { id: string, label: string }[]
  /** What to call a file, by its name; the others are numbered. */
  names?: Record<string, string>
  /** In place of the run's own. */
  tags?: string[]
  characters?: string[]
}

export interface StudioManifest {
  /** How the run is reviewed; 'moves' when missing. */
  kind?: 'moves' | 'pictures'
  title: string
  createdAt: string
  /** For 'moves'; empty for 'pictures'. */
  drawings: StudioDrawing[]
  moves: StudioMove[]
  /** From shared/tags.ts, for the search. Every file has its run's, or its group's. */
  tags?: string[]
  /** Who is in it: "ryo", "estela". */
  characters?: string[]
  /** For 'pictures' only. */
  groups?: StudioGroup[]
}

export interface StudioMark {
  item: string
  verdict: 'accept' | 'reject' | null
  pick: string | null
  note: string
  /** Films only: Marco wants it on that channel. A wish list: nothing is uploaded by it. */
  youtube?: boolean
  tiktok?: boolean
  /** Pictures only: Marco marked it "for the bible", the art bible in Canva. Nothing happens to it. */
  bible?: boolean
}

/** What a file can be marked for, beside its verdict. */
export type StudioChannel = 'youtube' | 'tiktok' | 'bible'

/** How a picture, film or sound was made, told by boterie's script. */
export interface StudioInfo {
  /** The models and LoRAs. */
  resources?: { name: string, type: string, version?: string, strength?: number }[]
  /** The pictures given to the model; `file` is one of the same run. */
  refs?: { label: string, file?: string }[]
  /** What it did: "text to image". */
  workflow?: string
  prompt?: string
  negative?: string
  meta?: { label: string, value: string }[]
  /** What a joined film is made of, in order; `run` and `file` link to it in the studio. */
  parts?: { label: string, note?: string, run?: string, file?: string }[]
  /** The script that made a montage. */
  source?: { path: string, commit?: string, text?: string }
}

export type StudioKind = 'picture' | 'film' | 'sound'
/** A rejected file is only found if it is for the bible. */
export type StudioFoundState = 'accepted' | 'undecided' | 'rejected'

/** A file that the search found. */
export interface StudioFound {
  run: string
  runTitle: string
  file: string
  kind: StudioKind
  name: string
  tags: string[]
  characters: string[]
  state: StudioFoundState
  bible: boolean
  createdAt: string
  prompt: string | null
}

/** A film that Marco wants on a channel, or a picture he marked for the bible. */
export interface StudioWish extends Pick<StudioMark, 'verdict' | 'note'> {
  run: string
  file: string
  youtube: boolean
  tiktok: boolean
  bible: boolean
  updatedAt: string
}

/** What the list knows of a run without looking at its files. */
export interface StudioRunEntry {
  run: string
  title: string
  /** Empty for files without an index entry, until they are read. */
  createdAt: string
  kind: 'moves' | 'pictures'
}

export interface StudioRunSummary extends StudioRunEntry {
  /** Tries uploaded so far. */
  pictures: number
  /** Drawings with a try, or pictures, that have no verdict yet. */
  waiting: number
  accepted: number
  rejected: number
  /** Everything stored for the run, in bytes. */
  bytes: number
  /** An accepted try, or else the first one. */
  preview: string | null
}

export interface StudioAmount { files: number, bytes: number }

/** What clearing a run would remove. */
export interface StudioClearing {
  /** Everything stored for the run. */
  all: StudioAmount
  /** Rejected pictures that were there when Marco rejected them. */
  rejected: StudioAmount
  /** The other tries of drawings with an accepted one, if they were there when Marco chose. */
  unchosen: StudioAmount
  /** Accepted pictures that aren't in boterie's R2 archive, as far as its script has told us. */
  unarchived: string[]
  /** How many of its files are marked for the bible. They are never cleared, so a run with any can't be deleted. */
  bible: number
}

export interface StudioRun {
  run: string
  manifest: StudioManifest
  /** Every try so far, as "tries/<drawing>/<name>.png". */
  tries: string[]
  marks: StudioMark[]
}

/** The most runs one request may ask details of: each one means listing all its files. */
export const MAX_DETAILS = 5

const RUN = /^[a-z0-9][a-z0-9-]{0,63}$/
const FILE = /^(?:tries|refs)(?:\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}){1,3}\.(?:png|jpg|webp|mp4|webm|wav|mp3|ogg|flac|m4a)$/
const ITEM = /^(?:drawing|move|group)\/[A-Za-z0-9._-]{1,64}$/
const PICTURE = /^picture\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}\.(?:png|jpg|webp|mp4|webm|wav|mp3|ogg|flac|m4a)$/
const GROUP = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}$/

export const isRunId = (s: unknown): s is string => typeof s === 'string' && RUN.test(s)
export const isRunFile = (s: unknown): s is string => typeof s === 'string' && FILE.test(s)
export const isMarkItem = (s: unknown): s is string => typeof s === 'string' && (ITEM.test(s) || PICTURE.test(s))
/** A film is reviewed like a picture, with a player in its place. */
export const isFilm = (file: string): boolean => /\.(?:mp4|webm)$/.test(file)
/** A sound is reviewed like a picture too, as a waveform. */
export const isSound = (file: string): boolean => /\.(?:wav|mp3|ogg|flac|m4a)$/.test(file)
export const kindOfFile = (file: string): StudioKind => isFilm(file) ? 'film' : isSound(file) ? 'sound' : 'picture'
export const isCharacter = (s: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)
/** What a file, or its mark, can be marked for: films for the channels, pictures for the bible. */
export const channelsFor = (file: string): StudioChannel[] => isFilm(file) ? ['youtube', 'tiktok'] : /\.(?:png|jpg|webp)$/.test(file) ? ['bible'] : []
/** What a run's files are called: 'sound' when it has nothing else. */
export const wordFor = (files: string[]): 'sound' | 'picture' => files.length && files.every(isSound) ? 'sound' : 'picture'
/** A group's or a variant's id: it has to fit the path of an upload. */
export const isGroupId = (s: unknown): s is string => typeof s === 'string' && GROUP.test(s)
/** The drawing or group a try belongs to. */
export const drawingOf = (file: string): string => file.split('/')[1] ?? ''
/** The mark of one picture: "picture/<group>/<file name>". */
export const pictureItem = (file: string): string => file.replace(/^tries\//, 'picture/')
/** The name a picture gets outside the studio: "<run>-<group>-<file name>". */
export const pictureName = (run: string, file: string): string => [run, ...file.split('/').slice(1)].join('-')
/** The page's address for one picture, film or sound: "/studio/<run>?show=<group>/<file name>". */
export const pictureLink = (run: string, file: string): string => `/studio/${run}?show=${file.replace(/^tries\//, '')}`
/** The file an address asks for, or undefined. */
export function shownFile(show: unknown): string | undefined {
  const file = `tries/${String(show ?? '')}`
  return isRunFile(file) ? file : undefined
}
/** The picture an accepted mark stands for. */
export const acceptedFile = (m: { item: string, pick: string | null }): string => m.pick ?? m.item.replace(/^picture\//, 'tries/')
/** The variant that made a picture. The longest id wins: "a-2-1.png" is a-2's, not a's. */
export function variantOf<T extends { id: string }>(file: string, variants: T[]): T | undefined {
  const name = file.split('/').pop() ?? ''
  return variants.filter(v => name.startsWith(`${v.id}-`)).sort((a, b) => b.id.length - a.id.length)[0]
}
