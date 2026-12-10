'use client'

import React, { useState, useEffect } from 'react'
import { Play, Video } from 'lucide-react'
import { ShinyLogo } from '@/components/ShinyLogo'

interface SplashScreenProps {
  onComplete: () => void
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [stage, setStage] = useState<'logo' | 'tagline' | 'complete'>('logo')

  useEffect(() => {
    const logoTimer = setTimeout(() => {
      setStage('tagline')
    }, 2500)

    const taglineTimer = setTimeout(() => {
      setStage('complete')
    }, 4500)

    const completeTimer = setTimeout(() => {
      onComplete()
    }, 6000)

    return () => {
      clearTimeout(logoTimer)
      clearTimeout(taglineTimer) 
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-red-500 via-red-600 to-red-700 dark:from-red-600 dark:via-red-700 dark:to-red-800">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,_theme(colors.white),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,_theme(colors.white),transparent_50%)]" />
      </div>

      {/* Main Content */}
      <div className="relative flex flex-col items-center justify-center space-y-8">
        {/* Logo Animation */}
        <div className="relative">
          {/* Outer Ring */}
          <div 
            className={`absolute inset-0 w-24 h-24 border-4 border-white/30 rounded-full transition-all duration-1000 ${
              stage !== 'logo' ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
            }`}
            style={{
              animation: stage === 'logo' ? 'pulse-ring 2s infinite' : 'none'
            }}
          />
          
          {/* Logo Container */}
          <div 
            className={`relative w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl transition-all duration-1000 ${
              stage !== 'logo' ? 'scale-110 rotate-12' : 'scale-100 rotate-0'
            }`}
          >
            {/* Play Button */}
            <div className="relative">
              <Play 
                className={`w-8 h-8 text-red-600 fill-current transition-all duration-500 ${
                  stage !== 'logo' ? 'scale-125' : 'scale-100'
                }`}
                style={{ marginLeft: '2px' }}
              />
            </div>
          </div>

          {/* Inner Glow */}
          <div 
            className={`absolute inset-2 bg-white/20 rounded-full transition-all duration-1000 ${
              stage !== 'logo' ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
            }`}
            style={{
              animation: stage === 'logo' ? 'glow-pulse 1.5s infinite alternate' : 'none'
            }}
          />
        </div>

        {/* App Name with Shiny Animation */}
        <div 
          className={`text-center transition-all duration-800 ${
            stage === 'logo' ? 'opacity-0 translate-y-4' : stage === 'tagline' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
        >
          <ShinyLogo variant="splash" className="mb-2">
            <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
              VideoShare
            </h1>
          </ShinyLogo>
          <p className="text-lg md:text-xl text-white/90 font-medium">
            by F Developer
          </p>
        </div>

        {/* Loading Animation */}
        <div 
          className={`flex space-x-1 transition-all duration-500 ${
            stage === 'complete' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-white rounded-full"
              style={{
                animation: `loading-dot 1.4s infinite ease-in-out both`,
                animationDelay: `${i * 0.16}s`
              }}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-64 h-1 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white rounded-full transition-all duration-5000 ease-out"
            style={{
              width: stage === 'logo' ? '30%' : stage === 'tagline' ? '70%' : '100%'
            }}
          />
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes pulse-ring {
          0% {
            transform: scale(0.8);
            opacity: 1;
          }
          100% {
            transform: scale(1.2);
            opacity: 0;
          }
        }

        @keyframes glow-pulse {
          0% {
            box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
          }
          100% {
            box-shadow: 0 0 40px rgba(255, 255, 255, 0.6);
          }
        }

        @keyframes loading-dot {
          0%, 80%, 100% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          40% {
            transform: scale(1.2);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}