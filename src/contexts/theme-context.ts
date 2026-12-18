import { createContext } from 'react'

export type Theme = 'dark' | 'light'

export interface ThemeValue {
  theme: Theme
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeValue>({
  theme: 'dark',
  toggleTheme: () => {},
})
