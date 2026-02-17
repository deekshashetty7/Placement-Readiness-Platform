const STORAGE_KEY = 'placement-readiness-test-checklist'

const DEFAULT_CHECKLIST = {
  1: false,
  2: false,
  3: false,
  4: false,
  5: false,
  6: false,
  7: false,
  8: false,
  9: false,
  10: false,
}

export function getTestChecklist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_CHECKLIST }
    const parsed = JSON.parse(raw)
    const merged = { ...DEFAULT_CHECKLIST }
    for (let i = 1; i <= 10; i++) {
      if (typeof parsed[i] === 'boolean') merged[i] = parsed[i]
    }
    return merged
  } catch {
    return { ...DEFAULT_CHECKLIST }
  }
}

export function saveTestChecklist(checklist) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checklist))
  } catch (e) {
    console.warn('Test checklist save failed:', e)
  }
}

export function resetTestChecklist() {
  saveTestChecklist(DEFAULT_CHECKLIST)
  return { ...DEFAULT_CHECKLIST }
}

export function getTestsPassedCount(checklist) {
  return Object.values(checklist || getTestChecklist()).filter(Boolean).length
}

export function areAllTestsPassed(checklist) {
  const c = checklist ?? getTestChecklist()
  return Object.keys(c).every((k) => c[k] === true)
}
