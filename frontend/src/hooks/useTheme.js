import { useEffect } from 'react'
import useStoredState, { readStored } from './useStoredState'
import { STORAGE_KEYS } from '@/constants/storageKeys'

const KEY = STORAGE_KEYS.theme
const systemTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

// Called before the first render so the page never flashes the wrong theme.
export const applyInitialTheme = () => { document.documentElement.dataset.bsTheme = readStored(KEY, systemTheme()) }

export default function useTheme() {
  const [theme, setTheme] = useStoredState(KEY, document.documentElement.dataset.bsTheme ?? systemTheme())
  useEffect(() => { document.documentElement.dataset.bsTheme = theme }, [theme])
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}
