
const HISTORY_STORAGE_KEY = 'codingHamsters.history'
const MAX_HISTORY_ENTRIES = 5

interface HistoryEntry {
  id: string
  originalUrl: string
  shortUrl: string
  createdAt: number
}

const isBrowser = (): boolean => typeof window !== 'undefined'

const safeRead = (): Array<HistoryEntry> => {
  if (!isBrowser()) {
    return []
  }

  const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw) as unknown
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (entry): entry is HistoryEntry =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof (entry as Record<string, unknown>).shortUrl === 'string' &&
            typeof (entry as Record<string, unknown>).originalUrl === 'string',
        )
        .slice(0, MAX_HISTORY_ENTRIES)
    }
  } catch {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY)
  }

  return []
}

const writeHistory = (entries: Array<HistoryEntry>): void => {
  if (!isBrowser()) {
    return
  }

  try {
    const payload = JSON.stringify(entries.slice(0, MAX_HISTORY_ENTRIES))
    window.localStorage.setItem(HISTORY_STORAGE_KEY, payload)
  } catch {
    // Ignore storage errors (quota, private mode, etc).
  }
}

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `fallback-${Math.random().toString(36).slice(2, 10)}`
}

const addHistoryEntry = (entry: Omit<HistoryEntry, 'id' | 'createdAt'>): Array<HistoryEntry> => {
  const history = safeRead()
  const nextEntry: HistoryEntry = {
    id: generateId(),
    createdAt: Date.now(),
    ...entry,
  }

  const existingWithoutDuplicate = history.filter((item) => item.shortUrl !== nextEntry.shortUrl)
  const nextHistory = [nextEntry, ...existingWithoutDuplicate].slice(0, MAX_HISTORY_ENTRIES)

  writeHistory(nextHistory)

  return nextHistory
}

export {
  safeRead as readHistory,
  writeHistory,
  addHistoryEntry,
  HISTORY_STORAGE_KEY,
  MAX_HISTORY_ENTRIES,
}
export type { HistoryEntry }
