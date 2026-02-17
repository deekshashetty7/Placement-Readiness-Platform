/**
 * Company Intel + Round Mapping Engine
 * Heuristic-based, no external APIs. Demo mode.
 */

const ENTERPRISE_COMPANIES = [
  'amazon', 'microsoft', 'google', 'meta', 'apple', 'infosys', 'tcs', 'wipro',
  'accenture', 'capgemini', 'cognizant', 'hcl', 'tech mahindra', 'ibm', 'oracle',
  'sap', 'salesforce', 'adobe', 'netflix', 'uber', 'goldman sachs', 'jpmorgan',
  'morgan stanley', 'deloitte', 'kpmg', 'ey', 'pwc',
]

const MID_SIZE_KEYWORDS = ['labs', 'solutions', 'technologies', 'software']

function inferIndustry(companyName, jdText) {
  const text = `${companyName || ''} ${jdText || ''}`.toLowerCase()
  if (/\b(bank|finance|investment|capital)\b/.test(text)) return 'Banking & Financial Services'
  if (/\b(retail|ecommerce|e-commerce)\b/.test(text)) return 'Retail & E-commerce'
  if (/\b(health|pharma|medical|hospital)\b/.test(text)) return 'Healthcare'
  if (/\b(edu|education|learning)\b/.test(text)) return 'EdTech'
  return 'Technology Services'
}

function getCompanySize(companyName) {
  const name = (companyName || '').toLowerCase().trim()
  if (!name) return 'startup'

  const isEnterprise = ENTERPRISE_COMPANIES.some((c) => name.includes(c))
  if (isEnterprise) return 'enterprise'

  const isMidSize = MID_SIZE_KEYWORDS.some((kw) => name.includes(kw))
  if (isMidSize) return 'midsize'

  return 'startup'
}

export function getCompanyIntel(companyName, jdText) {
  if (!companyName?.trim()) return null

  const industry = inferIndustry(companyName, jdText)
  const size = getCompanySize(companyName)

  const sizeLabels = {
    startup: 'Startup (<200)',
    midsize: 'Mid-size (200–2000)',
    enterprise: 'Enterprise (2000+)',
  }

  const hiringFocus = {
    enterprise: 'Structured DSA rounds, core CS fundamentals, system design, and behavioral. Expect multiple technical rounds with emphasis on algorithms and scalability.',
    midsize: 'Balanced mix of coding, system design, and culture fit. Often includes take-home or practical assignments.',
    startup: 'Practical problem-solving, stack depth, and hands-on coding. Culture fit and ownership matter. Fewer formal rounds, more discussion-based.',
  }

  return {
    name: companyName.trim(),
    industry,
    size: sizeLabels[size],
    sizeKey: size,
    hiringFocus: hiringFocus[size],
  }
}

export function getRoundMapping(companySize, extractedSkills) {
  const byCat = extractedSkills?.byCategory ?? extractedSkills ?? {}
  const has = (cat) => {
    const key = cat === 'cloudDevOps' ? 'cloud' : cat
    const arr = byCat[key] ?? byCat[cat]
    return Array.isArray(arr) && arr.length > 0
  }
  const hasDSA = has('coreCS')
  const hasWeb = has('web')
  const hasData = has('data')
  const hasCloud = has('cloudDevOps')
  const hasSystemDesign = hasDSA || hasData || hasCloud

  if (companySize === 'enterprise') {
    const rounds = [
      {
        round: 1,
        title: 'Online Test (DSA + Aptitude)',
        whyMatters: 'Screens candidates at scale. Strong DSA and aptitude are essential to qualify.',
      },
      {
        round: 2,
        title: 'Technical (DSA + Core CS)',
        whyMatters: 'Validates problem-solving and fundamentals. Often 1–2 coding problems plus CS theory.',
      },
      {
        round: 3,
        title: 'Tech + Projects',
        whyMatters: 'Deep dive into your projects and technical decisions. Be ready to explain tradeoffs and scale.',
      },
      {
        round: 4,
        title: 'HR / Behavioral',
        whyMatters: 'Assesses culture fit and soft skills. STAR format and company research help.',
      },
    ]
    if (!hasDSA) {
      rounds[0].title = 'Online Test (Aptitude + Core CS)'
      rounds[1].title = 'Technical (Core CS + Coding)'
    }
    return rounds
  }

  if (companySize === 'midsize') {
    return [
      {
        round: 1,
        title: 'Technical Screen (Coding + Basics)',
        whyMatters: 'Quick assessment of coding ability and fundamentals. Expect 1–2 problems or a short discussion.',
      },
      {
        round: 2,
        title: hasSystemDesign ? 'System Discussion + Projects' : 'Technical Deep Dive + Projects',
        whyMatters: 'Evaluates how you think about systems and build products. Discuss your projects in depth.',
      },
      {
        round: 3,
        title: 'Culture Fit / HR',
        whyMatters: 'Ensures alignment with team and company values. Be authentic and prepared with questions.',
      },
    ]
  }

  // startup — React/Node/Web stack detected
  if (hasWeb) {
    return [
      {
        round: 1,
        title: 'Practical Coding',
        whyMatters: 'Focus on solving a real-world problem or building something small. Stack familiarity matters.',
      },
      {
        round: 2,
        title: 'System Discussion',
        whyMatters: 'How you approach architecture and tradeoffs. Be ready to discuss your projects and tech choices.',
      },
      {
        round: 3,
        title: 'Culture Fit',
        whyMatters: 'Startups value ownership and fit. Show enthusiasm and ask about the product and team.',
      },
    ]
  }

  return [
    {
      round: 1,
      title: 'Coding + Problem Solving',
      whyMatters: 'Tests your ability to think and code under constraints. Practical skills over theory.',
    },
    {
      round: 2,
      title: 'Technical + Projects',
      whyMatters: 'Discuss your work and how you learn. Be prepared to go deep on one or two projects.',
    },
    {
      round: 3,
      title: 'Culture Fit',
      whyMatters: 'Small teams care about collaboration and motivation. Be genuine and curious.',
    },
  ]
}
