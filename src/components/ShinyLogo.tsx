'use client'

import React from 'react'
import { Video } from 'lucide-react'

interface ShinyLogoProps {
  variant?: 'header' | 'splash'
  className?: string
  children?: React.ReactNode
}

export function ShinyLogo({ variant = 'header', className = '', children }: ShinyLogoProps): JSX.Element {
  if (variant === 'splash') {
    return (
      <div className={`relative ${className}`}>
        {/* Sparkle Effects */}
        <div className="absolute -inset-4 opacity-75">
          <div className="sparkle sparkle-1"></div>
          <div className="sparkle sparkle-2"></div>
          <div className="sparkle sparkle-3"></div>
          <div className="sparkle sparkle-4"></div>
          <div className="sparkle sparkle-5"></div>
          <div className="sparkle sparkle-6"></div>
        </div>
        
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer rounded-lg blur-sm"></div>
        
        {/* Main Content with Shimmer */}
        <div className="shiny-text-wrapper relative">
          {children}
          {/* Shimmer Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-shine-sweep"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative group ${className}`}>
      {/* Background Glow */}
      <div className="absolute -inset-2 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 rounded-xl opacity-0 group-hover:opacity-20 blur-md transition-all duration-500 animate-pulse-glow"></div>
      
      {/* Sparkle Effects on Hover */}
      <div className="absolute -inset-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="mini-sparkle mini-sparkle-1"></div>
        <div className="mini-sparkle mini-sparkle-2"></div>
        <div className="mini-sparkle mini-sparkle-3"></div>
        <div className="mini-sparkle mini-sparkle-4"></div>
      </div>
      
      {/* Logo Container */}
      <div className="relative flex items-center space-x-2 group-hover:scale-105 transition-transform duration-300">
        {/* Icon with Shimmer */}
        <div className="relative flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-lg group-hover:shadow-blue-500/25 transition-all duration-300">
          <Video className="w-5 h-5 text-white group-hover:scale-110 transition-transform duration-300" />
          {/* Shimmer overlay on icon */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-lg opacity-0 group-hover:opacity-100 animate-shimmer-fast"></div>
        </div>
        
        {/* Text with Shimmer */}
        <div className="relative overflow-hidden">
          <span className="text-xl font-bold text-foreground group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:via-purple-600 group-hover:to-blue-600 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-500">
            VideoShare
          </span>
          {/* Text shimmer overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 animate-shimmer-text"></div>
        </div>
      </div>
      
      {/* Custom Animations */}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) }
          100% { transform: translateX(200%) }
        }
        
        @keyframes shimmer-fast {
          0% { transform: translateX(-100%) skewX(-20deg) }
          100% { transform: translateX(300%) skewX(-20deg) }
        }
        
        @keyframes shimmer-text {
          0% { transform: translateX(-100%) skewX(-10deg) }
          100% { transform: translateX(250%) skewX(-10deg) }
        }
        
        @keyframes shine-sweep {
          0% { transform: translateX(-200%) skewX(12deg) }
          100% { transform: translateX(400%) skewX(12deg) }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.1 }
          50% { opacity: 0.3 }
        }
        
        @keyframes sparkle-twinkle {
          0%, 100% { opacity: 0; transform: scale(0.8) rotate(0deg) }
          25% { opacity: 1; transform: scale(1.2) rotate(90deg) }
          50% { opacity: 0.7; transform: scale(1) rotate(180deg) }
          75% { opacity: 1; transform: scale(1.3) rotate(270deg) }
        }
        
        @keyframes mini-sparkle-dance {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg) }
          50% { opacity: 1; transform: scale(1) rotate(180deg) }
        }
        
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
        
        .animate-shimmer-fast {
          animation: shimmer-fast 1.5s ease-in-out infinite;
        }
        
        .animate-shimmer-text {
          animation: shimmer-text 2s ease-in-out infinite;
        }
        
        .animate-shine-sweep {
          animation: shine-sweep 2.5s ease-in-out infinite;
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        
        /* Sparkle Effects for Splash */
        .sparkle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: linear-gradient(45deg, #fff, #ffd700, #fff);
          border-radius: 50%;
          animation: sparkle-twinkle 3s ease-in-out infinite;
        }
        
        .sparkle-1 { top: 10%; left: 20%; animation-delay: 0s; }
        .sparkle-2 { top: 20%; right: 15%; animation-delay: 0.5s; }
        .sparkle-3 { bottom: 30%; left: 10%; animation-delay: 1s; }
        .sparkle-4 { bottom: 15%; right: 25%; animation-delay: 1.5s; }
        .sparkle-5 { top: 50%; left: 5%; animation-delay: 2s; }
        .sparkle-6 { top: 60%; right: 10%; animation-delay: 2.5s; }
        
        /* Mini Sparkles for Header */
        .mini-sparkle {
          position: absolute;
          width: 2px;
          height: 2px;
          background: linear-gradient(45deg, #3b82f6, #8b5cf6, #3b82f6);
          border-radius: 50%;
          animation: mini-sparkle-dance 2s ease-in-out infinite;
        }
        
        .mini-sparkle-1 { top: 5px; left: 10px; animation-delay: 0s; }
        .mini-sparkle-2 { top: 5px; right: 10px; animation-delay: 0.5s; }
        .mini-sparkle-3 { bottom: 5px; left: 15px; animation-delay: 1s; }
        .mini-sparkle-4 { bottom: 5px; right: 15px; animation-delay: 1.5s; }
        
        .shiny-text-wrapper {
          background: linear-gradient(45deg, 
            rgba(255,255,255,0.1) 0%,
            rgba(255,255,255,0.3) 25%,
            rgba(255,255,255,0.1) 50%,
            rgba(255,255,255,0.3) 75%,
            rgba(255,255,255,0.1) 100%
          );
          background-size: 200% 200%;
          animation: gradient-shift 3s ease infinite;
          border-radius: inherit;
        }
        
        @keyframes gradient-shift {
          0% { background-position: 0% 50% }
          50% { background-position: 100% 50% }
          100% { background-position: 0% 50% }
        }
      `}</style>
    </div>
  )
}