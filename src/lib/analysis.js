import { SKILL_CATEGORIES } from './skillKeywords'
import { getCompanyIntel, getRoundMapping } from './companyIntel'
import { DEFAULT_OTHER_SKILLS } from './schema'

/**
 * Extract skills from JD text (case-insensitive heuristic)
 */
export function extractSkills(jdText) {
  const text = (jdText || '').toLowerCase()
  const extracted = {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloudDevOps: [],
    testing: [],
  }
  const allSkills = []

  for (const [key, config] of Object.entries(SKILL_CATEGORIES)) {
    for (const kw of config.keywords) {
      const pattern = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      if (pattern.test(text)) {
        const label = kw.trim()
        if (!extracted[key].includes(label)) {
          extracted[key].push(label)
          allSkills.push({ category: config.label, skill: label })
        }
      }
    }
  }

  const hasAny = Object.values(extracted).some((arr) => arr.length > 0)
  if (!hasAny) {
    return {
      byCategory: { other: [...DEFAULT_OTHER_SKILLS] },
      allSkills: DEFAULT_OTHER_SKILLS.map((s) => ({ category: 'other', skill: s })),
      isGeneralFresher: true,
    }
  }
  extracted.other = extracted.other || []
  return {
    byCategory: extracted,
    allSkills,
    isGeneralFresher: false,
  }
}

/**
 * Round-wise preparation checklist (5-8 items per round based on skills)
 */
export function generateChecklist(extracted) {
  const { byCategory } = extracted
  const has = (cat) => (byCategory[cat]?.length ?? 0) > 0

  const round1 = [
    'Revise quantitative aptitude (percentages, ratios, time-speed-distance)',
    'Practice logical reasoning (sequences, syllogisms)',
    'Brush up verbal ability and comprehension',
    'Review basic CS fundamentals',
    'Prepare for situational judgment questions',
    ...(has('coreCS') ? ['Revise OS, DBMS, Networks basics'] : []),
    ...(has('languages') ? ['Review syntax of primary language'] : []),
  ].slice(0, 8)

  const round2 = [
    'Practice arrays, strings, and two-pointer problems',
    'Revise trees, graphs, and recursion',
    'Solve 5-10 medium DSA problems',
    ...(has('coreCS') ? ['Revise DBMS: normalization, indexing, transactions'] : []),
    ...(has('coreCS') ? ['Revise OS: processes, threads, memory management'] : []),
    ...(has('languages') ? ['Practice time complexity analysis in your language'] : []),
    'Review common patterns: sliding window, DFS/BFS',
    ...(has('data') ? ['Practice SQL joins and subqueries'] : []),
  ].slice(0, 8)

  const round3 = [
    'Prepare 2-3 project descriptions (STAR format)',
    'Align resume bullets with JD requirements',
    ...(has('web') ? ['Be ready to explain React/Vue component lifecycle'] : []),
    ...(has('web') ? ['Explain REST vs GraphQL if in JD'] : []),
    ...(has('data') ? ['Explain database design choices for your projects'] : []),
    ...(has('cloudDevOps') ? ['Explain deployment and CI/CD in your projects'] : []),
    ...(has('testing') ? ['Discuss testing strategy in projects'] : []),
    'Review system design basics (if applicable)',
  ].slice(0, 8)

  const round4 = [
    'Prepare "Tell me about yourself" (2 min)',
    'List 3-5 strengths with examples',
    'Prepare weakness with mitigation',
    'Research company values and culture',
    'Prepare questions to ask interviewer',
    'Practice behavioral (conflict, failure, leadership)',
    'Review salary expectations (if applicable)',
    'Prepare "Why this company?" answer',
  ].slice(0, 8)

  return [
    { roundTitle: 'Round 1: Aptitude / Basics', items: round1 },
    { roundTitle: 'Round 2: DSA + Core CS', items: round2 },
    { roundTitle: 'Round 3: Tech interview (projects + stack)', items: round3 },
    { roundTitle: 'Round 4: Managerial / HR', items: round4 },
  ]
}

/**
 * 7-day preparation plan (template-based, adapted to skills)
 */
export function generatePlan(extracted) {
  const hasOther = (extracted.byCategory?.other?.length ?? 0) > 0
  const { byCategory } = extracted
  const has = (cat) => (byCategory[cat]?.length ?? 0) > 0

  return [
    {
      day: 1,
      focus: 'Basics + Core CS',
      tasks: [
        'Aptitude: quantitative and logical reasoning',
        ...(has('coreCS') ? ['Revise DBMS: ACID, normalization, indexes'] : (hasOther ? ['Focus on communication and problem-solving basics'] : ['Revise basic CS concepts'])),
        ...(has('coreCS') ? ['Revise OS: processes, scheduling'] : []),
      ],
    },
    {
      day: 2,
      focus: 'Core CS continued',
      tasks: [
        ...(has('coreCS') ? ['Revise Networks: TCP/IP, HTTP'] : ['Revise OOP principles']),
        ...(has('languages') ? ['Review primary language syntax and idioms'] : []),
        'Practice 2-3 aptitude mock tests',
      ],
    },
    {
      day: 3,
      focus: 'DSA + Coding',
      tasks: [
        'Arrays, strings, hash maps',
        'Trees: traversal, BST, recursion',
        'Solve 5 easy + 3 medium problems',
      ],
    },
    {
      day: 4,
      focus: 'DSA + Coding continued',
      tasks: [
        'Graphs: BFS, DFS, shortest path',
        'Dynamic programming basics',
        ...(has('data') ? ['Practice SQL: joins, aggregates, window functions'] : []),
        'Solve 5 medium problems',
      ],
    },
    {
      day: 5,
      focus: 'Project + Resume alignment',
      tasks: [
        'Document 2-3 projects with STAR',
        'Align resume bullets with JD skills',
        ...(has('web') ? ['Revise React/Node if in stack - hooks, state'] : []),
        ...(has('cloudDevOps') ? ['Document deployment and infra details'] : []),
      ],
    },
    {
      day: 6,
      focus: 'Mock interview questions',
      tasks: [
        ...(has('coreCS') ? ['Practice DSA explainers (complexity, tradeoffs)'] : []),
        ...(has('web') ? ['Practice frontend system design (if applicable)'] : []),
        ...(has('data') ? ['Practice SQL and schema design questions'] : []),
        'Record yourself answering "Tell me about yourself"',
      ],
    },
    {
      day: 7,
      focus: 'Revision + Weak areas',
      tasks: [
        'Revise topics you struggled with',
        'Quick DSA pattern recap',
        'Final company research',
        'Rest and stay confident',
      ],
    },
  ]
}

/**
 * 10 likely interview questions based on detected skills
 */
export function generateQuestions(extracted) {
  const { byCategory } = extracted
  const has = (cat) => byCategory[cat]?.length > 0
  const questions = []

  if (byCategory.coreCS?.length || byCategory.other?.length || extracted.isGeneralFresher) {
    questions.push('How would you optimize search in sorted data?')
    questions.push('Explain time complexity of common sorting algorithms.')
    questions.push('Difference between process and thread?')
  }
  if (has('data') || byCategory.data?.some((s) => /sql|mysql|postgres/i.test(s))) {
    questions.push('Explain indexing and when it helps query performance.')
    questions.push('What is normalization? Explain 3NF with an example.')
  }
  if (has('web') || byCategory.web?.some((s) => /react/i.test(s))) {
    questions.push('Explain state management options in React.')
    questions.push('Virtual DOM and reconciliation - how does it work?')
  }
  if (has('web') || byCategory.web?.some((s) => /node|express/i.test(s))) {
    questions.push('Explain event loop in Node.js.')
  }
  if (has('languages')) {
    questions.push('Explain OOP pillars with examples in your primary language.')
  }
  if (has('cloudDevOps')) {
    questions.push('Explain Docker vs Kubernetes. When would you use each?')
  }
  if (has('testing')) {
    questions.push('How do you approach unit testing vs integration testing?')
  }
  if (extracted.isGeneralFresher || questions.length < 10) {
    const fallback = [
      'Describe a challenging project and how you overcame obstacles.',
      'How do you stay updated with technology?',
      'Explain a technical concept to a non-technical person.',
      'What is your approach to debugging a production issue?',
      'How do you handle disagreement with a team member?',
    ]
    for (const q of fallback) {
      if (questions.length >= 10) break
      if (!questions.includes(q)) questions.push(q)
    }
  }

  return questions.slice(0, 10)
}

/**
 * Readiness score: start 35, +5 per category (max 30), +10 company, +10 role, +10 JD length > 800
 */
export function calculateReadinessScore(company, role, jdText, extracted) {
  let score = 35
  const categoryCount = Object.values(extracted.byCategory).filter((arr) => arr.length > 0).length
  score += Math.min(categoryCount * 5, 30)
  if (company?.trim()) score += 10
  if (role?.trim()) score += 10
  if ((jdText || '').length > 800) score += 10
  return Math.min(score, 100)
}

/**
 * Full analysis pipeline
 */
export function runAnalysis(company, role, jdText) {
  const extracted = extractSkills(jdText)
  const checklist = generateChecklist(extracted)
  const plan = generatePlan(extracted)
  const questions = generateQuestions(extracted)
  const baseScore = calculateReadinessScore(company, role, jdText, extracted)
  const companyIntel = getCompanyIntel(company, jdText)
  const rawRoundMapping = companyIntel ? getRoundMapping(companyIntel.sizeKey, extracted) : []
  const roundMapping = rawRoundMapping.map((r) => ({
    roundTitle: r.title ?? `Round ${r.round}`,
    focusAreas: r.focusAreas ?? [],
    whyItMatters: r.whyMatters ?? '',
  }))

  const es = extracted.byCategory || {}
  const extractedSkills = {
    coreCS: es.coreCS ?? [],
    languages: es.languages ?? [],
    web: es.web ?? [],
    data: es.data ?? [],
    cloud: es.cloudDevOps ?? es.cloud ?? [],
    testing: es.testing ?? [],
    other: es.other ?? [],
  }

  return {
    extractedSkills,
    checklist,
    plan7Days: plan,
    questions,
    baseScore,
    companyIntel,
    roundMapping,
  }
}
