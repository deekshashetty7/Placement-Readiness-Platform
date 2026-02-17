import { areAllTestsPassed } from './testChecklistStorage'
import { areAllStepsCompleted, areAllLinksProvided } from './proofStorage'

export function isShipped() {
  return (
    areAllTestsPassed() &&
    areAllStepsCompleted() &&
    areAllLinksProvided()
  )
}
