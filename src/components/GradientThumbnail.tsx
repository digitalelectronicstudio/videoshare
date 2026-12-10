'use client';

import { useMemo } from 'react';
import { generateAutoStyledThumbnail } from '@/utils/thumbnail';

interface GradientThumbnailProps {
  title: string;
  className?: string;
  width?: number;
  height?: number;
  style?: 'modern' | 'vibrant' | 'cosmic' | 'sunset' | 'ocean' | 'forest' | 'neon' | 'pastel';
}

export function GradientThumbnail({ 
  title, 
  className = '', 
  width = 480, 
  height = 270,
  style
}: GradientThumbnailProps): JSX.Element {
  const thumbnailDataUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    
    try {
      if (style) {
        // Use specific style if provided
        const { generateEnhancedGradientThumbnail } = require('@/utils/enhanced-thumbnail');
        return generateEnhancedGradientThumbnail(title, { width, height, style });
      } else {
        // Use auto-styled thumbnail
        return generateAutoStyledThumbnail(title, { width, height });
      }
    } catch (error) {
      console.error('Error generating gradient thumbnail:', error);
      return '';
    }
  }, [title, width, height, style]);

  if (!thumbnailDataUrl) {
    return (
      <div className={`w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center ${className}`}>
        <div className="text-white text-center p-4">
          <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-white/20 flex items-center justify-center">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
          <h3 className="font-semibold text-sm line-clamp-2">{title}</h3>
        </div>
      </div>
    );
  }

  return (
    <img
      src={thumbnailDataUrl}
      alt={title}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}