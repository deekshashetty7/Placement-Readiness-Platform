import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { getAnalyses, getCorruptedCount } from '../lib/storage'
import { computeFinalScore } from '../lib/schema'
import { History as HistoryIcon, FileText } from 'lucide-react'

function formatDate(iso) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

function getDisplayScore(entry) {
  return entry?.finalScore ?? computeFinalScore(
    entry?.baseScore ?? 35,
    entry?.skillConfidenceMap ?? {},
    entry?.extractedSkills
  )
}

export default function History() {
  const navigate = useNavigate()
  const [entries, setEntries] = useState([])
  const [corruptedCount, setCorruptedCount] = useState(0)

  useEffect(() => {
    const list = getAnalyses()
    setEntries(list)
    setCorruptedCount(getCorruptedCount())
  }, [])

  const handleSelect = (entry) => {
    navigate(`/results?id=${entry.id}`)
  }

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Analysis history</h1>
      <p className="text-gray-600 mb-6">
        Past job description analyses. Click to view full results.
      </p>

      {corruptedCount > 0 && (
        <p className="mb-4 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-3 py-2">
          One saved entry couldn&apos;t be loaded. Create a new analysis.
        </p>
      )}

      {entries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <HistoryIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No analyses yet</p>
            <button
              onClick={() => navigate('/analyze')}
              className="text-primary font-medium hover:underline"
            >
              Analyze your first job description
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Card
              key={entry.id}
              className="cursor-pointer hover:border-primary/30 transition-colors"
              onClick={() => handleSelect(entry)}
            >
              <CardContent className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {entry.company || 'Unknown company'} — {entry.role || 'No role'}
                    </p>
                    <p className="text-sm text-gray-500">{formatDate(entry.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-semibold text-primary">{getDisplayScore(entry)}</span>
                  <span className="text-sm text-gray-500">/ 100</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
