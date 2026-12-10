'use client'

import { Moon, Sun, Palette, Sparkles } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const gradientThemes = [
  {
    name: 'Midnight',
    value: 'midnight',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    icon: '🌙'
  },
  {
    name: 'Sunset',
    value: 'sunset',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    icon: '🌅'
  },
  {
    name: 'Ocean',
    value: 'ocean',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    icon: '🌊'
  },
  {
    name: 'Forest',
    value: 'forest',
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    icon: '🌲'
  },
  {
    name: 'Aurora',
    value: 'aurora',
    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    icon: '✨'
  },
  {
    name: 'Cherry',
    value: 'cherry',
    gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    icon: '🌸'
  },
  {
    name: 'Cosmic',
    value: 'cosmic',
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    icon: '🌌'
  },
  {
    name: 'Lavender',
    value: 'lavender',
    gradient: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
    icon: '💜'
  },
]

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="outline" size="sm" className="w-9 h-9 p-0">
        <Sun className="h-4 w-4" />
      </Button>
    )
  }

  const isGradientTheme = theme && !['light', 'dark', 'system'].includes(theme)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-9 h-9 p-0 transition-all duration-200 hover:scale-105 relative overflow-hidden group"
        >
          {isGradientTheme ? (
            <div className="relative z-10">
              <Sparkles className="h-4 w-4 text-white transition-transform duration-200 group-hover:rotate-12" />
              {/* Animated gradient background for button when gradient theme is active */}
              <div 
                className="absolute inset-0 -z-10 opacity-100 group-hover:opacity-80 transition-opacity"
                style={{ 
                  background: gradientThemes.find(t => t.value === theme)?.gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}
              />
            </div>
          ) : theme === 'dark' ? (
            <Moon className="h-4 w-4 transition-transform duration-200" />
          ) : (
            <Sun className="h-4 w-4 transition-transform duration-200" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px] max-h-[400px] overflow-y-auto">
        <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-2">
          <Palette className="h-3 w-3" />
          Classic Themes
        </DropdownMenuLabel>
        <DropdownMenuItem 
          onClick={() => setTheme('light')}
          className="cursor-pointer flex items-center gap-2"
        >
          <Sun className="h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setTheme('dark')}
          className="cursor-pointer flex items-center gap-2"
        >
          <Moon className="h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setTheme('system')}
          className="cursor-pointer flex items-center gap-2"
        >
          <div className="h-4 w-4 rounded-full bg-gradient-to-r from-gray-300 to-gray-700" />
          System
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-2">
          <Sparkles className="h-3 w-3" />
          Gradient Themes
        </DropdownMenuLabel>
        
        {gradientThemes.map((gradientTheme) => (
          <DropdownMenuItem 
            key={gradientTheme.value}
            onClick={() => setTheme(gradientTheme.value)}
            className="cursor-pointer flex items-center gap-2 group"
          >
            <div 
              className="h-5 w-5 rounded-md shadow-sm group-hover:scale-110 transition-transform" 
              style={{ background: gradientTheme.gradient }}
            />
            <span className="flex items-center gap-1">
              {gradientTheme.name}
              <span className="text-xs opacity-70">{gradientTheme.icon}</span>
            </span>
            {theme === gradientTheme.value && (
              <div className="ml-auto h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
