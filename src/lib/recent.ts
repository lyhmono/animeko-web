import { readJson, writeJson } from './sync'

export interface RecentItem {
  source: string
  playUrl: string
  title: string
  anime: string
  ep: string
  ts: number
  /** 以下为可选增强字段：封面与连播链。旧版本数据没有这些字段，读取时原样兼容。 */
  cover?: string
  subjectUrl?: string
  subjectId?: number
  bep?: string
}

export const RECENT_LIMIT = 8

export function listRecent(limit = RECENT_LIMIT): RecentItem[] {
  const list = readJson<RecentItem[]>('recent', [])
  if (!Array.isArray(list)) return []
  return list
    .filter((r) => r && typeof r.playUrl === 'string' && r.playUrl.startsWith('http'))
    .map((r) => ({
      source: String(r.source ?? ''),
      playUrl: r.playUrl,
      title: String(r.title ?? ''),
      anime: String(r.anime ?? ''),
      ep: String(r.ep ?? ''),
      ts: typeof r.ts === 'number' ? r.ts : 0,
      ...(typeof r.cover === 'string' && r.cover ? { cover: r.cover } : {}),
      ...(typeof r.subjectUrl === 'string' && r.subjectUrl ? { subjectUrl: r.subjectUrl } : {}),
      ...(typeof r.subjectId === 'number' && r.subjectId > 0 ? { subjectId: r.subjectId } : {}),
      ...(typeof r.bep === 'string' && r.bep ? { bep: r.bep } : {}),
    }))
    .slice(0, limit)
}

export function addRecent(item: RecentItem): RecentItem[] {
  const list = listRecent(RECENT_LIMIT).filter(
    (r) => !(r.source === item.source && r.playUrl === item.playUrl),
  )
  const next = [item, ...list].slice(0, RECENT_LIMIT)
  writeJson('recent', next)
  return next
}
