import type { H3Event } from 'h3'
import type { StudioScope } from '../studio/tokens'
import { isRunId } from '#shared/studio'
import { hasStudioToken } from '../studio/tokens'

function studioEnv(event: H3Event): Env | undefined {
  return (event.context.cloudflare as { env?: Env } | undefined)?.env
}

export function useStudioBucket(event: H3Event): R2Bucket {
  const bucket = studioEnv(event)?.STUDIO
  if (!bucket) throw createError({ statusCode: 500, statusMessage: 'STUDIO binding is not available' })
  return bucket
}

/** Every object under a prefix. */
export async function listStudio(bucket: R2Bucket, prefix: string, include?: 'customMetadata'[]): Promise<R2Object[]> {
  const objects: R2Object[] = []
  let cursor: string | undefined
  do {
    const page = await bucket.list({ prefix, cursor, include })
    objects.push(...page.objects)
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return objects
}

/** The runs that have files, without reading the files. */
export async function listStudioRuns(bucket: R2Bucket): Promise<string[]> {
  const runs: string[] = []
  let cursor: string | undefined
  do {
    const page = await bucket.list({ prefix: 'runs/', delimiter: '/', cursor })
    runs.push(...page.delimitedPrefixes.map(p => p.slice('runs/'.length, -1)))
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return runs
}

/** The run in the URL, or a 404. */
export function studioRun(event: H3Event): string {
  const run = getRouterParam(event, 'run')
  if (!isRunId(run)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return run
}

/** A machine's token for this run, or a 404, as for /admin. */
export async function requireStudioToken(event: H3Event, scope: StudioScope, run: string): Promise<void> {
  if (!await hasStudioToken(studioEnv(event)?.STUDIO_SECRET, getRequestHeader(event, 'authorization'), scope, run))
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
}

/** Marco signed in, or the `manage` token. */
export async function requireStudioReader(event: H3Event, run: string): Promise<void> {
  if (getRequestHeader(event, 'authorization')) await requireStudioToken(event, 'manage', run)
  else await requireOperator(event)
}

/** For requests about all the runs: the token `manage` for "*", which no run can be called. */
export const EVERY_RUN = '*'

/** Where the information about a run's file is kept. */
export const infoKey = (run: string, file: string): string => `runs/${run}/info/${file}.json`
