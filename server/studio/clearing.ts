import type { StudioAmount, StudioClearing, StudioMark } from '#shared/studio'
import { acceptedFile, drawingOf, pictureItem } from '#shared/studio'

export interface StoredFile { file: string, size: number, uploaded: Date }
export type DatedMark = Pick<StudioMark, 'item' | 'verdict' | 'pick'> & { updated_at: string, bible: number }

const amount = (files: StoredFile[]): StudioAmount => ({ files: files.length, bytes: files.reduce((sum, f) => sum + f.size, 0) })

/** The files Marco marked for the bible, whose links are used from there: nothing ever clears them. */
const bibleFiles = (marks: DatedMark[]) => new Set(marks.filter(m => m.bible).map(m => m.item.replace(/^picture\//, 'tries/')))

/**
 * The rejected pictures of a run. A try that arrived after the rejection is
 * a new one that Marco hasn't judged, so it stays; so does anything accepted.
 */
export function rejectedFiles(files: StoredFile[], marks: DatedMark[]): StoredFile[] {
  const accepted = new Set(marks.filter(m => m.verdict === 'accept').map(acceptedFile))
  const bible = bibleFiles(marks)
  const rejected = new Map(marks.filter(m => m.verdict === 'reject').map(m => [m.item, Date.parse(m.updated_at)]))
  return files.filter((f) => {
    if (!f.file.startsWith('tries/') || accepted.has(f.file) || bible.has(f.file)) return false
    const since = rejected.get(pictureItem(f.file)) ?? rejected.get(`drawing/${drawingOf(f.file)}`)
    return since !== undefined && f.uploaded.getTime() <= since
  })
}

/**
 * The tries Marco passed over: those of a drawing whose accepted try is
 * stored. Pictures have a mark each, so an unmarked one is undecided, not
 * passed over. A try that arrived after the choice stays.
 */
export function unchosenFiles(files: StoredFile[], marks: DatedMark[]): StoredFile[] {
  const there = new Set(files.map(f => f.file))
  const accepted = new Set(marks.filter(m => m.verdict === 'accept').map(acceptedFile))
  const bible = bibleFiles(marks)
  const chosen = new Map(marks.filter(m => m.verdict === 'accept' && m.item.startsWith('drawing/') && m.pick && there.has(m.pick))
    .map(m => [m.item, Date.parse(m.updated_at)]))
  return files.filter((f) => {
    const since = chosen.get(`drawing/${drawingOf(f.file)}`)
    return f.file.startsWith('tries/') && !accepted.has(f.file) && !bible.has(f.file) && since !== undefined && f.uploaded.getTime() <= since
  })
}

export function clearingOf(files: StoredFile[], marks: DatedMark[], archived: string[]): StudioClearing {
  const there = new Set(files.map(f => f.file))
  const safe = new Set(archived)
  const bible = bibleFiles(marks)
  return {
    all: amount(files),
    rejected: amount(rejectedFiles(files, marks)),
    unchosen: amount(unchosenFiles(files, marks)),
    unarchived: marks.filter(m => m.verdict === 'accept' && /^(?:drawing|picture)\//.test(m.item))
      .map(acceptedFile).filter(f => there.has(f) && !safe.has(f)),
    bible: files.filter(f => bible.has(f.file)).length,
  }
}
