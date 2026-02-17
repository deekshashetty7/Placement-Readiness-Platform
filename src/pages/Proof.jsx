import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import {
  getProofSteps,
  saveProofSteps,
  getSubmission,
  saveSubmission,
  isValidUrl,
  STEP_LABELS,
  areAllStepsCompleted,
  areAllLinksProvided,
} from '../lib/proofStorage'
import { areAllTestsPassed } from '../lib/testChecklistStorage'
import { useStatus } from '../contexts/StatusContext'
import { CheckCircle2, Copy } from 'lucide-react'

function buildFinalSubmissionText(links) {
  return `------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${links.lovableLink || '(not provided)'}
GitHub Repository: ${links.githubLink || '(not provided)'}
Live Deployment: ${links.deployedLink || '(not provided)'}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------`
}

export default function Proof() {
  const { refresh } = useStatus()
  const [steps, setSteps] = useState(getProofSteps())
  const [links, setLinks] = useState(getSubmission())
  const [errors, setErrors] = useState({ lovable: '', github: '', deployed: '' })

  useEffect(() => {
    setSteps(getProofSteps())
    setLinks(getSubmission())
  }, [])

  const handleStepToggle = (id) => {
    const next = { ...steps, [id]: !steps[id] }
    setSteps(next)
    saveProofSteps(next)
    refresh()
  }

  const handleLinkChange = (field, value) => {
    setLinks((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validateAndSave = () => {
    const e = {
      lovable: !links.lovableLink.trim() ? 'Required' : (!isValidUrl(links.lovableLink) ? 'Invalid URL' : ''),
      github: !links.githubLink.trim() ? 'Required' : (!isValidUrl(links.githubLink) ? 'Invalid URL' : ''),
      deployed: !links.deployedLink.trim() ? 'Required' : (!isValidUrl(links.deployedLink) ? 'Invalid URL' : ''),
    }
    setErrors(e)
    saveSubmission(links)
    refresh()
  }

  const handleCopySubmission = async () => {
    const text = buildFinalSubmissionText(links)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // fallback ignored
    }
  }

  const allStepsDone = areAllStepsCompleted(steps)
  const allLinksValid = areAllLinksProvided(links)
  const allTestsDone = areAllTestsPassed()
  const isShippedStatus = allStepsDone && allLinksValid && allTestsDone

  return (
    <div className="p-6 md:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Build Proof</h1>
      <p className="text-gray-600 mb-6">
        Complete steps, provide links, and pass tests to reach Shipped status.
      </p>

      {isShippedStatus && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="py-6">
            <p className="text-lg font-medium text-gray-900 mb-2">You built a real product.</p>
            <p className="text-gray-700 mb-1">Not a tutorial. Not a clone.</p>
            <p className="text-gray-700 mb-1">A structured tool that solves a real problem.</p>
            <p className="text-gray-900 font-medium">This is your proof of work.</p>
          </CardContent>
        </Card>
      )}

      {/* Step Completion Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Step completion overview</CardTitle>
          <CardDescription>Mark each step when complete</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((id) => (
              <li key={id} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleStepToggle(id)}
                  className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                    steps[id] ? 'bg-primary border-primary text-white' : 'border-gray-300 hover:border-primary/50'
                  }`}
                >
                  {steps[id] && <CheckCircle2 className="w-4 h-4" />}
                </button>
                <span className={steps[id] ? 'text-gray-900' : 'text-gray-500'}>
                  {STEP_LABELS[id]} — {steps[id] ? 'Completed' : 'Pending'}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Artifact Inputs */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Artifact inputs (required for Ship status)</CardTitle>
          <CardDescription>URL validation required</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="lovable" className="block text-sm font-medium text-gray-700 mb-1">
              Lovable project link
            </label>
            <input
              id="lovable"
              type="url"
              value={links.lovableLink}
              onChange={(e) => handleLinkChange('lovableLink', e.target.value)}
              onBlur={validateAndSave}
              placeholder="https://..."
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                errors.lovable ? 'border-red-300' : 'border-gray-200'
              }`}
            />
            {errors.lovable && <p className="mt-1 text-sm text-red-600">{errors.lovable}</p>}
          </div>
          <div>
            <label htmlFor="github" className="block text-sm font-medium text-gray-700 mb-1">
              GitHub repository link
            </label>
            <input
              id="github"
              type="url"
              value={links.githubLink}
              onChange={(e) => handleLinkChange('githubLink', e.target.value)}
              onBlur={validateAndSave}
              placeholder="https://github.com/..."
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                errors.github ? 'border-red-300' : 'border-gray-200'
              }`}
            />
            {errors.github && <p className="mt-1 text-sm text-red-600">{errors.github}</p>}
          </div>
          <div>
            <label htmlFor="deployed" className="block text-sm font-medium text-gray-700 mb-1">
              Deployed URL
            </label>
            <input
              id="deployed"
              type="url"
              value={links.deployedLink}
              onChange={(e) => handleLinkChange('deployedLink', e.target.value)}
              onBlur={validateAndSave}
              placeholder="https://..."
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                errors.deployed ? 'border-red-300' : 'border-gray-200'
              }`}
            />
            {errors.deployed && <p className="mt-1 text-sm text-red-600">{errors.deployed}</p>}
          </div>
          <button
            type="button"
            onClick={validateAndSave}
            className="text-sm font-medium text-primary hover:text-primary-hover"
          >
            Save links
          </button>
        </CardContent>
      </Card>

      {/* Copy Final Submission */}
      <Card>
        <CardHeader>
          <CardTitle>Final submission export</CardTitle>
          <CardDescription>Copy formatted submission text</CardDescription>
        </CardHeader>
        <CardContent>
          <button
            onClick={handleCopySubmission}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy final submission
          </button>
        </CardContent>
      </Card>
    </div>
  )
}
