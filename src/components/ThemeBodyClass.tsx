'use client'

import { useTheme } from 'next-themes'
import { useEffect } from 'react'

export function ThemeBodyClass() {
  const { theme } = useTheme()

  useEffect(() => {
    // Remove all theme classes from body
    const themeClasses = [
      'light', 'dark', 'midnight', 'sunset', 'ocean', 
      'forest', 'aurora', 'cherry', 'cosmic', 'lavender'
    ]
    
    themeClasses.forEach(cls => {
      document.body.classList.remove(cls)
    })

    // Add current theme class to body for gradient overlays
    if (theme && theme !== 'system') {
      document.body.classList.add(theme)
    }
  }, [theme])

  return null
}
