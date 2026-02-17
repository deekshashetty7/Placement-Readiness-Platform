import { normalizeToSchema } from './schema'

const STORAGE_KEY = 'placement-readiness-history'

function safeParseList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { list: [], corrupted: 0 }
    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed) ? parsed : []
    const valid = []
    let corrupted = 0
    for (const item of list) {
      try {
        if (item && typeof item === 'object' && item.id && item.jdText != null) {
          valid.push(normalizeToSchema(item))
        } else {
          corrupted++
        }
      } catch {
        corrupted++
      }
    }
    return { list: valid, corrupted }
  } catch {
    return { list: [], corrupted: 1 }
  }
}

export function saveAnalysis(entry) {
  const { list } = safeParseList()
  const normalized = normalizeToSchema(entry)
  list.unshift(normalized)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (e) {
    console.warn('localStorage save failed:', e)
  }
}

export function getAnalyses() {
  return safeParseList().list
}

export function getCorruptedCount() {
  return safeParseList().corrupted
}

export function getAnalysisById(id) {
  const list = getAnalyses()
  return list.find((e) => e.id === id) || null
}

export function updateAnalysis(updatedEntry) {
  const { list } = safeParseList()
  const idx = list.findIndex((e) => e.id === updatedEntry.id)
  if (idx === -1) return
  list[idx] = normalizeToSchema(updatedEntry)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (e) {
    console.warn('localStorage update failed:', e)
  }
}

export function generateId() {
  return `pr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
