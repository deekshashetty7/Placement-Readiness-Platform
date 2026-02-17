import { useEffect, useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { getAnalyses, getAnalysisById, updateAnalysis } from '../lib/storage'
import { getCompanyIntel, getRoundMapping } from '../lib/companyIntel'
import { computeFinalScore, normalizeToSchema } from '../lib/schema'
import { CheckCircle2, Calendar, HelpCircle, ListTodo, Copy, Download, ChevronRight, Building2, GitBranch } from 'lucide-react'

function CircularProgress({ value }) {
  const size = 120
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - value / 100)

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="text-primary transition-all duration-500 ease-in-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-gray-900">{Math.round(value)}</span>
        <span className="text-xs text-gray-500">Readiness</span>
      </div>
    </div>
  )
}

function getDisplayScore(entry) {
  return entry?.finalScore ?? computeFinalScore(
    entry?.baseScore ?? 35,
    entry?.skillConfidenceMap ?? {},
    entry?.extractedSkills
  )
}

function formatExportText(entry, liveScore) {
  const { company, role, plan, checklist, questions, companyIntel, roundMapping } = entry
  const intel = companyIntel ?? (company?.trim() ? getCompanyIntel(company, entry.jdText) : null)
  const mapping = roundMapping ?? (intel ? getRoundMapping(intel.sizeKey, { byCategory: entry.extractedSkills }) : null)

  const lines = []
  lines.push(`${company || 'Company'} — ${role || 'Role'}`)
  lines.push(`Readiness Score: ${liveScore ?? entry.finalScore ?? entry.baseScore ?? 0}/100`)
  lines.push('')

  if (intel) {
    lines.push('=== COMPANY INTEL ===')
    lines.push(`Company: ${intel.name}`)
    lines.push(`Industry: ${intel.industry}`)
    lines.push(`Size: ${intel.size}`)
    lines.push(`Hiring Focus: ${intel.hiringFocus}`)
    lines.push('')
  }
  if (mapping?.length) {
    lines.push('=== ROUND MAPPING ===')
    mapping.forEach((r, i) => {
      lines.push(`Round ${i + 1}: ${r.roundTitle ?? r.title}`)
      lines.push(`  ${r.whyItMatters ?? r.whyMatters ?? ''}`)
    })
    lines.push('')
  }

  lines.push('=== ROUND-WISE CHECKLIST ===')
  checklist?.forEach((r) => {
    lines.push(r.roundTitle ?? r.round)
    r.items?.forEach((i) => lines.push(`  • ${i}`))
    lines.push('')
  })
  const planData = entry?.plan7Days ?? entry?.plan ?? []
  lines.push('=== 7-DAY PLAN ===')
  planData.forEach((d) => {
    lines.push(`Day ${d.day}: ${d.focus}`)
    d.tasks?.forEach((t) => lines.push(`  • ${t}`))
    lines.push('')
  })
  lines.push('=== 10 LIKELY QUESTIONS ===')
  questions?.forEach((q, i) => lines.push(`${i + 1}. ${q}`))
  return lines.join('\n')
}

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const [entry, setEntry] = useState(null)

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('id')
    const stateEntry = location.state?.entry

    if (id) {
      const found = getAnalysisById(id)
      if (found) {
        setEntry(found)
        return
      }
    }
    if (stateEntry) {
      setEntry(normalizeToSchema(stateEntry))
      return
    }
    const list = getAnalyses()
    if (list.length > 0) setEntry(list[0])
  }, [location.state, location.search])

  const persistEntry = useCallback((updated) => {
    setEntry(updated)
    if (updated?.id) updateAnalysis(updated)
  }, [])

  const handleSkillToggle = useCallback(
    (skill) => {
      if (!entry) return
      const map = { ...(entry.skillConfidenceMap || {}) }
      const next = map[skill] === 'know' ? 'practice' : 'know'
      map[skill] = next
      const now = new Date().toISOString()
      const finalScore = computeFinalScore(entry.baseScore ?? 35, map, entry.extractedSkills)
      const updated = { ...entry, skillConfidenceMap: map, finalScore, updatedAt: now }
      persistEntry(updated)
    },
    [entry, persistEntry]
  )

  const getSkillConfidence = useCallback(
    (skill) => entry?.skillConfidenceMap?.[skill] ?? 'practice',
    [entry]
  )

  const copyToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  }, [])

  const handleCopyPlan = useCallback(() => {
    const planData = entry?.plan7Days ?? entry?.plan
    if (!planData?.length) return
    const text = planData
      .map((d) => `Day ${d.day}: ${d.focus}\n${(d.tasks ?? []).map((t) => `  • ${t}`).join('\n')}`)
      .join('\n\n')
    copyToClipboard(text)
  }, [entry, copyToClipboard])

  const handleCopyChecklist = useCallback(() => {
    if (!entry?.checklist?.length) return
    const text = entry.checklist
      .map((r) => `${r.roundTitle ?? r.round}\n${(r.items ?? []).map((i) => `  • ${i}`).join('\n')}`)
      .join('\n\n')
    copyToClipboard(text)
  }, [entry, copyToClipboard])

  const handleCopyQuestions = useCallback(() => {
    if (!entry?.questions) return
    const text = entry.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
    copyToClipboard(text)
  }, [entry, copyToClipboard])

  const handleDownloadTxt = useCallback(() => {
    if (!entry) return
    const text = formatExportText(entry, getDisplayScore(entry))
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-prep-${entry.company || 'analysis'}-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [entry])

  if (!entry) {
    return (
      <div className="p-6 md:p-8">
        <p className="text-gray-600">No analysis found. Run an analysis first.</p>
        <button
          onClick={() => navigate('/analyze')}
          className="mt-4 text-primary font-medium hover:underline"
        >
          Analyze a job description
        </button>
      </div>
    )
  }

  const { company, role, extractedSkills, checklist, plan7Days, questions } = entry
  const companyIntel = entry.companyIntel ?? (company?.trim() ? getCompanyIntel(company, entry.jdText) : null)
  const roundMapping = entry.roundMapping?.length ? entry.roundMapping : (companyIntel ? getRoundMapping(companyIntel.sizeKey, { byCategory: extractedSkills }).map((r) => ({ roundTitle: r.title ?? `Round ${r.round}`, focusAreas: r.focusAreas ?? [], whyItMatters: r.whyMatters ?? '' })) : [])
  const CATEGORY_LABELS = { coreCS: 'Core CS', languages: 'Languages', web: 'Web', data: 'Data', cloud: 'Cloud/DevOps', testing: 'Testing', other: 'Other' }
  const categories = Object.entries(extractedSkills || {}).filter(([k, v]) => Array.isArray(v) && v.length > 0)
  const allSkills = categories.flatMap(([, skills]) => skills)

  const liveScore = getDisplayScore(entry)
  const weakSkills = allSkills.filter((s) => getSkillConfidence(s) === 'practice').slice(0, 3)

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analysis Results</h1>
          <p className="text-gray-500 text-sm mt-1">
            {company && `${company}${role ? ` • ${role}` : ''}`}
            {!company && !role && 'General analysis'}
          </p>
        </div>
        <button
          onClick={() => navigate('/history')}
          className="text-sm font-medium text-primary hover:text-primary-hover"
        >
          View history
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Readiness Score */}
        <Card>
          <CardHeader>
            <CardTitle>Readiness Score</CardTitle>
            <CardDescription>Live score based on skill self-assessment</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <CircularProgress value={liveScore} />
          </CardContent>
        </Card>

        {/* Company Intel */}
        {companyIntel && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Company Intel
              </CardTitle>
              <CardDescription>Heuristic-based profile for preparation context</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Company</p>
                  <p className="font-medium text-gray-900">{companyIntel.name}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Industry</p>
                  <p className="text-gray-900">{companyIntel.industry}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">Estimated size</p>
                  <p className="text-gray-900">{companyIntel.size}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">Typical Hiring Focus</p>
                <p className="text-sm text-gray-700">{companyIntel.hiringFocus}</p>
              </div>
              <p className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                Demo Mode: Company intel generated heuristically.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Round Mapping */}
        {roundMapping && roundMapping.length > 0 && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-5 h-5" />
                Round mapping
              </CardTitle>
              <CardDescription>Expected interview flow based on company and skills</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {/* Vertical timeline line */}
                <div className="absolute left-4 top-2 bottom-2 w-px bg-gray-200" />
                <div className="space-y-0">
                  {roundMapping.map((r, i) => (
                    <div key={i} className="relative flex gap-4 pb-6 last:pb-0">
                      <div className="relative z-10 flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary text-sm">
                        {i + 1}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <h4 className="font-medium text-gray-900">{r.roundTitle ?? r.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{r.whyItMatters ?? r.whyMatters}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Skills Extracted */}
        <Card>
          <CardHeader>
            <CardTitle>Key skills extracted</CardTitle>
            <CardDescription>Click a tag to toggle: I know this / Need practice</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categories.length > 0 ? (
                categories.map(([key, skills]) => (
                  <div key={key}>
                    <span className="text-xs font-medium text-gray-500 uppercase">{CATEGORY_LABELS[key] ?? key}</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {skills.map((s) => {
                        const conf = getSkillConfidence(s)
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleSkillToggle(s)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-sm transition-colors ${
                              conf === 'know'
                                ? 'bg-primary/20 text-primary border border-primary/30'
                                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {s}
                            <span className="text-xs opacity-75">
                              {conf === 'know' ? 'I know' : 'Need practice'}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <span className="text-sm text-gray-500">General fresher stack</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Round-wise Checklist */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ListTodo className="w-5 h-5" />
                Round-wise preparation checklist
              </CardTitle>
              <CardDescription>Items to cover before each round</CardDescription>
            </div>
            <button
              onClick={handleCopyChecklist}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary border border-gray-200 rounded-lg hover:border-primary/30 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy checklist
            </button>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {checklist?.map((r, i) => (
                <div key={i} className="space-y-2">
                  <h4 className="font-medium text-gray-900">{r.roundTitle ?? r.round}</h4>
                  <ul className="space-y-1.5">
                    {r.items?.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 7-day Plan */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                7-day preparation plan
              </CardTitle>
              <CardDescription>Adapted to detected skills</CardDescription>
            </div>
            <button
              onClick={handleCopyPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary border border-gray-200 rounded-lg hover:border-primary/30 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy 7-day plan
            </button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(plan7Days ?? plan ?? []).map((d) => (
                <div key={d.day} className="flex gap-4 p-4 rounded-lg bg-gray-50">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                    {d.day}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{d.focus}</h4>
                    <ul className="mt-1 text-sm text-gray-600 list-disc list-inside space-y-0.5">
                      {d.tasks?.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 10 Likely Questions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                10 likely interview questions
              </CardTitle>
              <CardDescription>Based on skills in the JD</CardDescription>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCopyQuestions}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary border border-gray-200 rounded-lg hover:border-primary/30 transition-colors"
              >
                <Copy className="w-4 h-4" />
                Copy questions
              </button>
              <button
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary border border-gray-200 rounded-lg hover:border-primary/30 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download as TXT
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              {questions?.map((q, i) => (
                <li key={i} className="pl-1">{q}</li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Action Next */}
        <Card className="lg:col-span-2 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Action next</CardTitle>
            <CardDescription>Focus on these areas first</CardDescription>
          </CardHeader>
          <CardContent>
            {weakSkills.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Top 3 skills to practice:{' '}
                  <span className="font-medium text-gray-900">{weakSkills.join(', ')}</span>
                </p>
                <p className="text-sm text-gray-700">Start Day 1 plan now.</p>
                <button
                  onClick={() => navigate('/practice')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Go to Practice
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  {allSkills.length > 0
                    ? 'All skills marked as known. Review the checklist and start Day 1 when ready.'
                    : 'Start Day 1 plan now.'}
                </p>
                <button
                  onClick={() => navigate('/practice')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Go to Practice
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
