/**
 * Standardized Analysis Entry Schema
 * All saved history entries conform to this shape.
 */

const EMPTY_SKILLS = {
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: [],
}

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

export function createEmptyEntry() {
  const now = new Date().toISOString()
  return {
    id: '',
    createdAt: now,
    company: '',
    role: '',
    jdText: '',
    extractedSkills: { ...EMPTY_SKILLS },
    roundMapping: [],
    checklist: [],
    plan7Days: [],
    questions: [],
    baseScore: 35,
    skillConfidenceMap: {},
    finalScore: 35,
    updatedAt: now,
  }
}

/**
 * Normalize raw analysis output to schema
 */
export function normalizeToSchema(raw) {
  const es = raw.extractedSkills || {}
  const byCat = es.byCategory || es

  const extractedSkills = {
    coreCS: Array.isArray(byCat.coreCS) ? byCat.coreCS : [],
    languages: Array.isArray(byCat.languages) ? byCat.languages : [],
    web: Array.isArray(byCat.web) ? byCat.web : [],
    data: Array.isArray(byCat.data) ? byCat.data : [],
    cloud: Array.isArray(byCat.cloudDevOps) ? byCat.cloudDevOps : (Array.isArray(byCat.cloud) ? byCat.cloud : []),
    testing: Array.isArray(byCat.testing) ? byCat.testing : [],
    other: Array.isArray(byCat.other) ? byCat.other : (Array.isArray(byCat.General) ? byCat.General : []),
  }

  const roundMapping = (raw.roundMapping || []).map((r) => ({
    roundTitle: r.roundTitle ?? r.title ?? `Round ${r.round}`,
    focusAreas: Array.isArray(r.focusAreas) ? r.focusAreas : [],
    whyItMatters: r.whyItMatters ?? r.whyMatters ?? '',
  }))

  const checklist = (raw.checklist || []).map((c) => ({
    roundTitle: c.roundTitle ?? c.round ?? '',
    items: Array.isArray(c.items) ? c.items : [],
  }))

  const plan7Days = (raw.plan7Days || raw.plan || []).map((p) => ({
    day: p.day ?? 0,
    focus: p.focus ?? '',
    tasks: Array.isArray(p.tasks) ? p.tasks : [],
  }))

  const baseScore = typeof raw.baseScore === 'number' ? raw.baseScore : (raw.readinessScore ?? 35)
  const map = raw.skillConfidenceMap || {}
  const allSkills = [
    ...extractedSkills.coreCS,
    ...extractedSkills.languages,
    ...extractedSkills.web,
    ...extractedSkills.data,
    ...extractedSkills.cloud,
    ...extractedSkills.testing,
    ...extractedSkills.other,
  ]
  let delta = 0
  allSkills.forEach((s) => {
    delta += map[s] === 'know' ? 2 : -2
  })
  const finalScore = Math.min(100, Math.max(0, baseScore + delta))

  const now = new Date().toISOString()

  return {
    id: raw.id ?? '',
    createdAt: raw.createdAt ?? now,
    company: typeof raw.company === 'string' ? raw.company : '',
    role: typeof raw.role === 'string' ? raw.role : '',
    jdText: typeof raw.jdText === 'string' ? raw.jdText : '',
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions: Array.isArray(raw.questions) ? raw.questions : [],
    baseScore,
    skillConfidenceMap: map && typeof map === 'object' ? map : {},
    finalScore,
    updatedAt: raw.updatedAt ?? now,
    companyIntel: raw.companyIntel ?? null,
  }
}

/**
 * Compute finalScore from baseScore and skillConfidenceMap
 */
export function computeFinalScore(baseScore, skillConfidenceMap, extractedSkills) {
  const es = extractedSkills || EMPTY_SKILLS
  const allSkills = [
    ...(es.coreCS || []),
    ...(es.languages || []),
    ...(es.web || []),
    ...(es.data || []),
    ...(es.cloud || []),
    ...(es.testing || []),
    ...(es.other || []),
  ]
  let delta = 0
  allSkills.forEach((s) => {
    delta += skillConfidenceMap?.[s] === 'know' ? 2 : -2
  })
  return Math.min(100, Math.max(0, baseScore + delta))
}

export { DEFAULT_OTHER_SKILLS, EMPTY_SKILLS }
