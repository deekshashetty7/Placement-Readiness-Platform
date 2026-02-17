import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { runAnalysis } from '../lib/analysis'
import { saveAnalysis, generateId } from '../lib/storage'
import { Search } from 'lucide-react'

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const result = runAnalysis(company, role, jdText)
      const now = new Date().toISOString()
      const entry = {
        id: generateId(),
        createdAt: now,
        company: (company || '').trim(),
        role: (role || '').trim(),
        jdText: jdText.trim(),
        extractedSkills: result.extractedSkills,
        roundMapping: result.roundMapping,
        checklist: result.checklist,
        plan7Days: result.plan7Days,
        questions: result.questions,
        baseScore: result.baseScore,
        skillConfidenceMap: {},
        finalScore: result.baseScore,
        updatedAt: now,
        companyIntel: result.companyIntel,
      }
      saveAnalysis(entry)
      navigate(`/results?id=${entry.id}`)
    } finally {
      setLoading(false)
    }
  }

  const jdShort = jdText.trim().length > 0 && jdText.trim().length < 200

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Analyze Job Description</h1>
      <p className="text-gray-600 mb-6">
        Paste a job description to extract skills and get a personalized preparation plan.
      </p>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Job details</CardTitle>
            <CardDescription>Company and role help improve your readiness score</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                Company name
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Google, Microsoft"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Engineer, SDE"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="jdText" className="block text-sm font-medium text-gray-700 mb-1">
                Job description <span className="text-gray-400">(required)</span>
              </label>
              <textarea
                id="jdText"
                rows={12}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description here..."
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
                required
              />
              {jdShort && (
                <p className="mt-1.5 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-3 py-2">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !jdText.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
