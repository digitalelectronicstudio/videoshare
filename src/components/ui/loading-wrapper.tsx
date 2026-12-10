'use client'

import React, { useState, useEffect } from 'react'
import { SplashScreen } from './splash-screen'
import { PageLoader } from './page-loader'

interface LoadingWrapperProps {
  children: React.ReactNode
}

export function LoadingWrapper({ children }: LoadingWrapperProps) {
  const [showSplash, setShowSplash] = useState(true)
  const [showPageLoader, setShowPageLoader] = useState(false)
  const [isAppReady, setIsAppReady] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    // Mark as client-side to avoid SSR issues
    setIsClient(true)
    
    // Check if this is the first visit (only on client-side)
    if (typeof window !== 'undefined') {
      const hasVisitedBefore = localStorage.getItem('videoshare_visited')
      
      if (hasVisitedBefore) {
        // Skip splash screen for returning users
        setShowSplash(false)
        setIsAppReady(true)
      }
    }
  }, [])

  const handleSplashComplete = () => {
    setShowSplash(false)
    setShowPageLoader(true)
    
    // Mark as visited (only on client-side)
    if (typeof window !== 'undefined') {
      localStorage.setItem('videoshare_visited', 'true')
    }
    
    // Simulate app initialization
    setTimeout(() => {
      setShowPageLoader(false)
      setIsAppReady(true)
    }, 2000)
  }

  const handlePageLoaderComplete = () => {
    setShowPageLoader(false)
    setIsAppReady(true)
  }

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />
  }

  if (showPageLoader) {
    return <PageLoader onComplete={handlePageLoaderComplete} />
  }

  if (!isAppReady) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return <>{children}</>
}