// src/stores/theme.store.ts
import { create } from 'zustand'

interface ThemeStore {
  isDark: boolean
  toggleTheme: () => void
  setTheme: (isDark: boolean) => void
}

export const useThemeStore = create<ThemeStore>((set) => ({
  isDark: false,
  toggleTheme: () =>
    set((state) => {
      const next = !state.isDark
      if (typeof window !== 'undefined') {
        if (next) {
          document.documentElement.classList.add('dark')
          localStorage.setItem('devcollab-theme', 'dark')
        } else {
          document.documentElement.classList.remove('dark')
          localStorage.setItem('devcollab-theme', 'light')
        }
      }
      return { isDark: next }
    }),
  setTheme: (isDark: boolean) => {
    if (typeof window !== 'undefined') {
      if (isDark) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
    set({ isDark })
  },
}))
