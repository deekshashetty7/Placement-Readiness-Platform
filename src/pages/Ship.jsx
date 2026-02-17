import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { areAllTestsPassed } from '../lib/testChecklistStorage'
import { Lock, Ship as ShipIcon, CheckCircle2 } from 'lucide-react'

export default function Ship() {
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    setUnlocked(areAllTestsPassed())
  }, [])

  const handleCheckAgain = () => {
    setUnlocked(areAllTestsPassed())
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Ship</h1>
      <p className="text-gray-600 mb-6">
        Complete the test checklist to unlock shipping.
      </p>

      {unlocked ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="w-6 h-6" />
              Ready to ship
            </CardTitle>
            <CardDescription>
              All 10 tests passed. You can proceed with deployment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                <ShipIcon className="w-7 h-7 text-primary" />
              </div>
              <p className="text-gray-700">
                Build verified. Follow your deployment process to ship the Placement Readiness Platform.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <Lock className="w-6 h-6" />
              Ship locked
            </CardTitle>
            <CardDescription>
              Complete all 10 tests on the Test Checklist to unlock this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link
              to="/prp/07-test"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
            >
              Go to Test Checklist
            </Link>
            <button
              onClick={handleCheckAgain}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
            >
              Check again
            </button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
