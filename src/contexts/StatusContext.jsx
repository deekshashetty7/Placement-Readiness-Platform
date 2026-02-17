import { createContext, useContext, useState, useCallback } from 'react'
import { isShipped } from '../lib/shippedStatus'

const StatusContext = createContext(null)

export function StatusProvider({ children }) {
  const [, setKey] = useState(0)
  const refresh = useCallback(() => setKey((k) => k + 1), [])
  const shipped = isShipped()

  return (
    <StatusContext.Provider value={{ isShipped: shipped, refresh }}>
      {children}
    </StatusContext.Provider>
  )
}

export function useStatus() {
  const ctx = useContext(StatusContext)
  return ctx ?? { isShipped: false, refresh: () => {} }
}
