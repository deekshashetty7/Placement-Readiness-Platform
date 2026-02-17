import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStatus } from '../contexts/StatusContext'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import {
  getTestChecklist,
  saveTestChecklist,
  resetTestChecklist,
  getTestsPassedCount,
} from '../lib/testChecklistStorage'
import { CheckCircle2, RotateCcw, ChevronDown, Ship } from 'lucide-react'

const TESTS = [
  {
    id: 1,
    label: 'JD required validation works',
    hint: 'Try submitting Analyze form with empty JD. Form should not submit.',
  },
  {
    id: 2,
    label: 'Short JD warning shows for <200 chars',
    hint: 'Paste a JD with fewer than 200 characters. Warning should appear.',
  },
  {
    id: 3,
    label: 'Skills extraction groups correctly',
    hint: 'Analyze a JD with DSA, React, SQL. Skills should appear grouped by category.',
  },
  {
    id: 4,
    label: 'Round mapping changes based on company + skills',
    hint: 'Compare Enterprise (e.g. Amazon) vs Startup (e.g. TechFlow) with different stacks.',
  },
  {
    id: 5,
    label: 'Score calculation is deterministic',
    hint: 'Same inputs produce same baseScore. Refresh and verify.',
  },
  {
    id: 6,
    label: 'Skill toggles update score live',
    hint: 'On Results, toggle "I know this". Score should change immediately.',
  },
  {
    id: 7,
    label: 'Changes persist after refresh',
    hint: 'Toggle skills, refresh page. Toggles and score should remain.',
  },
  {
    id: 8,
    label: 'History saves and loads correctly',
    hint: 'Run analysis, go to History. Entry should appear. Click to open Results.',
  },
  {
    id: 9,
    label: 'Export buttons copy the correct content',
    hint: 'Click Copy 7-day plan, Copy checklist, Copy questions. Paste and verify content.',
  },
  {
    id: 10,
    label: 'No console errors on core pages',
    hint: 'Open DevTools console. Navigate Dashboard, Analyze, Results, History. Check for errors.',
  },
]

export default function TestChecklist() {
  const { refresh } = useStatus()
  const [checklist, setChecklist] = useState(getTestChecklist())
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    setChecklist(getTestChecklist())
  }, [])

  const handleToggle = (id) => {
    const next = { ...checklist, [id]: !checklist[id] }
    setChecklist(next)
    saveTestChecklist(next)
    refresh()
  }

  const handleReset = () => {
    setChecklist(resetTestChecklist())
    refresh()
  }

  const passed = getTestsPassedCount(checklist)
  const allPassed = passed === 10

  return (
    <div className="p-6 md:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Test Checklist</h1>
      <p className="text-gray-600 mb-6">
        Verify all tests pass before shipping. Checklist persists across sessions.
      </p>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle>Tests Passed: {passed} / 10</CardTitle>
          <CardDescription>
            {allPassed
              ? 'All tests passed. Ready to ship.'
              : 'Complete all tests to unlock Ship.'}
          </CardDescription>
          {!allPassed && (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-3 py-2 mt-2">
              Fix issues before shipping.
            </p>
          )}
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary border border-gray-200 rounded-lg hover:border-primary/30 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset checklist
          </button>
          {allPassed && (
            <Link
              to="/prp/08-ship"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Ship className="w-4 h-4" />
              Go to Ship
            </Link>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test items</CardTitle>
          <CardDescription>Check each item after verifying the behavior</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {TESTS.map((test) => (
              <li key={test.id} className="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(test.id)}
                    className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                      checklist[test.id]
                        ? 'bg-primary border-primary text-white'
                        : 'border-gray-300 hover:border-primary/50'
                    }`}
                    aria-label={`${checklist[test.id] ? 'Uncheck' : 'Check'} ${test.label}`}
                  >
                    {checklist[test.id] && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <label
                      className="block text-gray-900 cursor-pointer font-medium"
                      onClick={() => handleToggle(test.id)}
                    >
                      {test.label}
                    </label>
                    {test.hint && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === test.id ? null : test.id)}
                        className="mt-1 flex items-center gap-1 text-sm text-gray-500 hover:text-primary"
                      >
                        How to test
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${expandedId === test.id ? 'rotate-180' : ''}`}
                        />
                      </button>
                    )}
                    {expandedId === test.id && test.hint && (
                      <p className="mt-1.5 text-sm text-gray-600 bg-gray-50 rounded-md px-3 py-2">
                        {test.hint}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
