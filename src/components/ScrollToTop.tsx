'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronUp, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'
import { useSound } from '@/contexts/SoundContext'

interface ScrollToTopProps {
  showAfter?: number
  scrollDuration?: number
}

export function ScrollToTop({ 
  showAfter = 400, 
  scrollDuration = 600 
}: ScrollToTopProps): JSX.Element {
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const [isScrolling, setIsScrolling] = useState<boolean>(false)
  const [isLightspeedActive, setIsLightspeedActive] = useState<boolean>(false)
  const { t } = useLanguage()
  const { playSound } = useSound()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const toggleVisibility = (): void => {
      const scrolled = window.pageYOffset || document.documentElement.scrollTop
      setIsVisible(scrolled > showAfter)
    }

    const handleScroll = (): void => {
      toggleVisibility()
    }

    // Check initial position
    toggleVisibility()
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [showAfter])

  const scrollToTop = (): void => {
    if (isScrolling) return

    // Trigger lightspeed effect
    setIsLightspeedActive(true)

    // Play lightspeed sound effect
    try {
      playSound('select')
    } catch (error) {
      // Sound not available, continue silently
    }

    setIsScrolling(true)
    
    const startPosition = window.pageYOffset || document.documentElement.scrollTop
    const startTime = performance.now()
    const lightspeedDuration = 800 // Lightspeed effect duration
    const totalDuration = scrollDuration + lightspeedDuration

    const easeInOutCubic = (t: number): number => {
      return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
    }

    const animateScrollWithLightspeed = (currentTime: number): void => {
      const timeElapsed = currentTime - startTime
      
      // First phase: Lightspeed effect (800ms)
      if (timeElapsed < lightspeedDuration) {
        // During lightspeed, keep position stable for dramatic effect
        return requestAnimationFrame(animateScrollWithLightspeed)
      }
      
      // Second phase: Actual scroll with hyperspace effect
      const scrollStartTime = timeElapsed - lightspeedDuration
      const scrollProgress = Math.min(scrollStartTime / scrollDuration, 1)
      const ease = easeInOutCubic(scrollProgress)
      
      // Ultra-fast scroll for hyperspace effect
      window.scrollTo(0, startPosition * (1 - ease))

      if (scrollProgress < 1) {
        requestAnimationFrame(animateScrollWithLightspeed)
      } else {
        setIsLightspeedActive(false)
        setIsScrolling(false)
        // Play completion sound
        try {
          setTimeout(() => playSound('success'), 100)
        } catch (error) {
          // Sound not available, continue silently
        }
      }
    }

    // Create lightspeed streaks immediately
    createLightspeedStreaks()

    requestAnimationFrame(animateScrollWithLightspeed)
  }

  const createLightspeedStreaks = (): void => {
    // Create temporary lightspeed overlay
    const overlay = document.createElement('div')
    overlay.className = 'lightspeed-overlay'
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: radial-gradient(circle at center, transparent 0%, rgba(0, 0, 0, 0.3) 70%);
      z-index: 10000;
      pointer-events: none;
      overflow: hidden;
    `

    // Create multiple light streaks
    for (let i = 0; i < 15; i++) {
      const streak = document.createElement('div')
      const angle = (i * 360) / 15
      const distance = Math.random() * 200 + 100
      
      streak.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        width: 300px;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.8), rgba(147, 197, 253, 1), rgba(59, 130, 246, 0.8), transparent);
        transform: translate(-50%, -50%) rotate(${angle}deg) translateX(${distance}px);
        animation: lightspeed-streak 0.8s ease-out forwards;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
      `
      overlay.appendChild(streak)
    }

    // Create central burst effect
    const burst = document.createElement('div')
    burst.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      width: 20px;
      height: 20px;
      background: radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(59, 130, 246, 0.8) 30%, transparent 70%);
      transform: translate(-50%, -50%);
      border-radius: 50%;
      animation: lightspeed-burst 0.8s ease-out forwards;
      box-shadow: 0 0 50px rgba(59, 130, 246, 0.8), 0 0 100px rgba(255, 255, 255, 0.5);
    `
    overlay.appendChild(burst)

    document.body.appendChild(overlay)

    // Remove overlay after animation
    setTimeout(() => {
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay)
      }
    }, 800)
  }

  return (
    <div 
      className={`
        fixed bottom-6 right-6 z-[9999]
        transition-all duration-300 ease-out
        ${isVisible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-8 pointer-events-none'}
      `}
    >
      <Button
        ref={buttonRef}
        onClick={scrollToTop}
        disabled={isScrolling}
        size="lg"
        className={`
          group relative overflow-hidden
          w-14 h-14 rounded-full p-0
          transition-all duration-300 ease-out
          hover:scale-110 active:scale-95
          ${isLightspeedActive 
            ? 'bg-gradient-to-r from-blue-400 via-white to-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.8)] border-2 border-blue-300 scale-125 animate-pulse' 
            : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl hover:shadow-red-500/25 border-2 border-red-400/20'
          }
          ${isScrolling && !isLightspeedActive ? 'animate-pulse' : ''}
        `}
        aria-label={t('scrollToTop')}
        title={isLightspeedActive ? 'Engaging Lightspeed...' : t('scrollToTop')}
      >
        {/* Lightspeed energy rings */}
        {isLightspeedActive && (
          <>
            <div className="absolute inset-0 rounded-full border-2 border-white/50 animate-ping" />
            <div className="absolute inset-0 rounded-full border-2 border-blue-300/70 animate-pulse" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-spin" />
          </>
        )}
        
        {/* Background shimmer effect */}
        <div className={`
          absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 
          transition-transform duration-700 ease-out
          ${isLightspeedActive 
            ? 'translate-x-[200%] opacity-100 animate-pulse' 
            : 'translate-x-[-100%] group-hover:translate-x-[200%]'
          }
        `} />
        
        {/* Main icon - changes during lightspeed */}
        {isLightspeedActive ? (
          <Zap 
            className="w-6 h-6 text-blue-900 relative z-10 animate-pulse transform rotate-12" 
          />
        ) : (
          <ChevronUp 
            className={`
              w-6 h-6 text-white relative z-10
              transition-all duration-300
              ${isScrolling ? 'animate-bounce' : 'group-hover:-translate-y-0.5'}
            `} 
          />
        )}
        
        {/* Hover glow effect */}
        <div className={`
          absolute inset-0 rounded-full transition-transform duration-500 ease-out
          ${isLightspeedActive 
            ? 'bg-blue-400/50 scale-200 animate-pulse' 
            : 'bg-red-400/30 scale-0 group-hover:scale-150'
          }
        `} />
        
        {/* Lightspeed particle effects */}
        {isLightspeedActive && (
          <>
            <div className="absolute top-1/2 left-1/2 w-1 h-8 bg-white/80 transform -translate-x-1/2 -translate-y-1/2 rotate-45 animate-pulse" />
            <div className="absolute top-1/2 left-1/2 w-1 h-8 bg-white/80 transform -translate-x-1/2 -translate-y-1/2 -rotate-45 animate-pulse" />
            <div className="absolute top-1/2 left-1/2 w-8 h-1 bg-white/80 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            <div className="absolute top-1/2 left-1/2 w-8 h-1 bg-white/80 transform -translate-x-1/2 -translate-y-1/2 rotate-90 animate-pulse" />
          </>
        )}
      </Button>
      
      {/* Mobile-friendly larger hit area */}
      <div className="absolute inset-0 w-16 h-16 -top-1 -left-1 rounded-full pointer-events-none" />
    </div>
  )
}

// Scroll progress indicator
export function ScrollProgress(): JSX.Element {
  const [scrollProgress, setScrollProgress] = useState<number>(0)
  
  useEffect(() => {
    const updateScrollProgress = (): void => {
      const scrollPx = document.documentElement.scrollTop || window.pageYOffset
      const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scrolled = winHeightPx > 0 ? (scrollPx / winHeightPx) * 100 : 0
      setScrollProgress(scrolled)
    }

    // Check initial position
    updateScrollProgress()

    window.addEventListener('scroll', updateScrollProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollProgress)
  }, [])

  return (
    <div className="fixed top-0 left-0 w-full h-1 bg-gray-200/30 dark:bg-gray-800/30 z-50">
      <div 
        className="h-full bg-gradient-to-r from-red-500 via-red-600 to-red-500 transition-all duration-150 ease-out shadow-sm"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  )
}