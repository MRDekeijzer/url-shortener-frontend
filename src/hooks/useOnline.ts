import { useEffect, useState } from 'react'

interface OnlineState {
  isOnline: boolean
  lastChangedAt: number
}

const getInitialState = (): OnlineState => {
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine
  return {
    isOnline,
    lastChangedAt: Date.now(),
  }
}

const useOnline = (): OnlineState => {
  const [state, setState] = useState<OnlineState>(getInitialState)

  useEffect(() => {
    const handleChange = (): void => {
      setState({
        isOnline: navigator.onLine,
        lastChangedAt: Date.now(),
      })
    }

    window.addEventListener('online', handleChange)
    window.addEventListener('offline', handleChange)

    return (): void => {
      window.removeEventListener('online', handleChange)
      window.removeEventListener('offline', handleChange)
    }
  }, [])

  return state
}

export { useOnline }
