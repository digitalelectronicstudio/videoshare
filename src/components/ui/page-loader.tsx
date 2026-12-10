'use client'

import React, { useState, useEffect } from 'react'
import { Play, Video, Users, Search, Settings, TrendingUp } from 'lucide-react'

interface PageLoaderProps {
  onComplete: () => void
}

export function PageLoader({ onComplete }: PageLoaderProps) {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)

  const loadingSteps = [
    { icon: Video, text: 'Loading videos...', duration: 500 },
    { icon: Users, text: 'Setting up profiles...', duration: 500 },
    { icon: Search, text: 'Preparing search...', duration: 500 },
    { icon: TrendingUp, text: 'Loading trending...', duration: 500 },
    { icon: Settings, text: 'Finalizing setup...', duration: 500 }
  ]

  useEffect(() => {
    let progressInterval: NodeJS.Timeout
    let stepInterval: NodeJS.Timeout

    // Progress animation
    progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          setTimeout(() => onComplete(), 800)
          return 100
        }
        return prev + 1
      })
    }, 50)

    // Step animation
    stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= loadingSteps.length - 1) {
          clearInterval(stepInterval)
          return loadingSteps.length - 1
        }
        return prev + 1
      })
    }, 500)

    return () => {
      clearInterval(progressInterval)
      clearInterval(stepInterval)
    }
  }, [onComplete, loadingSteps.length])

  const CurrentIcon = loadingSteps[currentStep]?.icon || Video

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
      <div className="flex flex-col items-center justify-center space-y-8 p-8">
        {/* Animated Icon */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <CurrentIcon className="w-8 h-8 text-primary animate-pulse" />
          </div>
          
          {/* Rotating Ring */}
          <div className="absolute inset-0 w-16 h-16 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          
          {/* Outer Glow */}
          <div className="absolute inset-0 w-16 h-16 rounded-full bg-primary/5 animate-ping" />
        </div>

        {/* Loading Text */}
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-foreground">
            {loadingSteps[currentStep]?.text || 'Loading...'}
          </h2>
          <p className="text-sm text-muted-foreground">
            Please wait while we prepare your experience
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-80 space-y-2">
          <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Loading...</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Loading Steps */}
        <div className="flex space-x-2">
          {loadingSteps.map((step, index) => {
            const StepIcon = step.icon
            return (
              <div
                key={index}
                className={`p-2 rounded-full transition-all duration-300 ${
                  index <= currentStep
                    ? 'bg-primary text-primary-foreground scale-110'
                    : 'bg-secondary text-muted-foreground scale-100'
                }`}
              >
                <StepIcon className="w-4 h-4" />
              </div>
            )
          })}
        </div>

        {/* Loading Animation */}
        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-primary rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 0.1}s`,
                animationDuration: '0.6s'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}