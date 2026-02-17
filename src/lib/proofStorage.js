const SUBMISSION_KEY = 'prp_final_submission'
const STEPS_KEY = 'prp_proof_steps'

const DEFAULT_STEPS = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false }

const STEP_LABELS = {
  1: 'Landing + Get Started',
  2: 'Analyze page + JD validation',
  3: 'Skills extraction + Results',
  4: 'Round mapping + Company intel',
  5: 'Interactive skills + Live scoring',
  6: 'History persistence',
  7: 'Export (Copy + Download TXT)',
  8: 'Test checklist passed',
}

const URL_PATTERN = /^https?:\/\/[^\s/$.?#].[^\s]*$/i

export function isValidUrl(str) {
  if (!str || typeof str !== 'string') return false
  const trimmed = str.trim()
  if (!trimmed) return false
  try {
    new URL(trimmed)
    return URL_PATTERN.test(trimmed)
  } catch {
    return false
  }
}

export function getProofSteps() {
  try {
    const raw = localStorage.getItem(STEPS_KEY)
    if (!raw) return { ...DEFAULT_STEPS }
    const parsed = JSON.parse(raw)
    const merged = { ...DEFAULT_STEPS }
    for (let i = 1; i <= 8; i++) {
      if (typeof parsed[i] === 'boolean') merged[i] = parsed[i]
    }
    return merged
  } catch {
    return { ...DEFAULT_STEPS }
  }
}

export function saveProofSteps(steps) {
  try {
    localStorage.setItem(STEPS_KEY, JSON.stringify(steps))
  } catch (e) {
    console.warn('Proof steps save failed:', e)
  }
}

export function getSubmission() {
  try {
    const raw = localStorage.getItem(SUBMISSION_KEY)
    if (!raw) return { lovableLink: '', githubLink: '', deployedLink: '' }
    const parsed = JSON.parse(raw)
    return {
      lovableLink: typeof parsed.lovableLink === 'string' ? parsed.lovableLink : '',
      githubLink: typeof parsed.githubLink === 'string' ? parsed.githubLink : '',
      deployedLink: typeof parsed.deployedLink === 'string' ? parsed.deployedLink : '',
    }
  } catch {
    return { lovableLink: '', githubLink: '', deployedLink: '' }
  }
}

export function saveSubmission(links) {
  try {
    localStorage.setItem(SUBMISSION_KEY, JSON.stringify(links))
  } catch (e) {
    console.warn('Submission save failed:', e)
  }
}

export function areAllStepsCompleted(steps) {
  const s = steps ?? getProofSteps()
  return Object.keys(s).every((k) => s[k] === true)
}

export function areAllLinksProvided(submission) {
  const s = submission ?? getSubmission()
  return (
    isValidUrl(s.lovableLink) &&
    isValidUrl(s.githubLink) &&
    isValidUrl(s.deployedLink)
  )
}

export { STEP_LABELS }
