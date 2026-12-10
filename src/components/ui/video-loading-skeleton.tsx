'use client'

import React from 'react'

interface VideoLoadingSkeletonProps {
  count?: number
  showChannelInfo?: boolean
}

export function VideoLoadingSkeleton({ count = 8, showChannelInfo = true }: VideoLoadingSkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="bg-card rounded-lg shadow-md overflow-hidden animate-pulse">
          {/* Thumbnail Skeleton */}
          <div className="relative">
            <div className="w-full h-48 bg-muted" />
            {/* Play Icon Skeleton */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-muted-foreground/20 rounded-full" />
            </div>
            {/* Duration Skeleton */}
            <div className="absolute bottom-2 right-2 bg-muted-foreground/20 rounded px-1">
              <div className="w-8 h-4 bg-muted" />
            </div>
          </div>

          {/* Content Skeleton */}
          <div className="p-4 space-y-3">
            {/* Title Skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-3/4" />
            </div>

            {/* Channel Info Skeleton */}
            {showChannelInfo && (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-muted rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-1/3" />
                </div>
              </div>
            )}

            {/* Stats Skeleton */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4">
                <div className="h-3 bg-muted rounded w-12" />
                <div className="h-3 bg-muted rounded w-12" />
              </div>
              <div className="h-3 bg-muted rounded w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

interface VideoCardSkeletonProps {
  showChannelInfo?: boolean
}

export function VideoCardSkeleton({ showChannelInfo = true }: VideoCardSkeletonProps) {
  return (
    <div className="bg-card rounded-lg shadow-md overflow-hidden animate-pulse">
      {/* Thumbnail Skeleton */}
      <div className="relative">
        <div className="w-full h-48 bg-muted" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-muted-foreground/20 rounded-full" />
        </div>
        <div className="absolute bottom-2 right-2 bg-muted-foreground/20 rounded px-1">
          <div className="w-8 h-4 bg-muted" />
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-3/4" />
        </div>

        {showChannelInfo && (
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-muted rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="h-3 bg-muted rounded w-1/2" />
              <div className="h-3 bg-muted rounded w-1/3" />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="h-3 bg-muted rounded w-12" />
            <div className="h-3 bg-muted rounded w-12" />
          </div>
          <div className="h-3 bg-muted rounded w-16" />
        </div>
      </div>
    </div>
  )
}

interface PageContentSkeletonProps {
  title?: string
  showStats?: boolean
}

export function PageContentSkeleton({ title, showStats = false }: PageContentSkeletonProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Skeleton */}
        <div className="mb-8 space-y-4">
          {title ? (
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          ) : (
            <div className="h-8 bg-muted rounded w-48 animate-pulse" />
          )}
          
          {showStats && (
            <div className="flex space-x-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="text-center animate-pulse">
                  <div className="h-6 bg-muted rounded w-16 mb-1" />
                  <div className="h-4 bg-muted rounded w-12" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Skeleton */}
        <VideoLoadingSkeleton count={12} />
      </div>
    </div>
  )
}