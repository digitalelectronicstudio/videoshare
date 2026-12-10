'use client';

import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface YouTubeBadgeProps {
  videoUrl: string;
  variant?: 'default' | 'compact' | 'full';
  className?: string;
}

export function YouTubeBadge({ videoUrl, variant = 'default', className = '' }: YouTubeBadgeProps): JSX.Element | null {
  const { t } = useLanguage();
  
  // Check if the video URL is from YouTube
  const isYouTubeVideo = (url: string): boolean => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  // Don't render if not a YouTube video
  if (!isYouTubeVideo(videoUrl)) {
    return null;
  }

  // Different badge variants
  const variants = {
    default: {
      label: t('youtube.label'),
      className: 'bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 font-medium',
      showIcon: true,
    },
    compact: {
      label: 'YT',
      className: 'bg-red-600 hover:bg-red-700 text-white text-xs px-1.5 py-0.5 font-bold',
      showIcon: false,
    },
    full: {
      label: t('youtube.linkVideo'),
      className: 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-sm px-3 py-1.5 font-medium',
      showIcon: true,
    },
  };

  const config = variants[variant];

  return (
    <Badge 
      className={`${config.className} ${className} transition-all duration-200 cursor-default select-none inline-flex items-center gap-1`}
      title={t('youtube.originalVideo')}
    >
      {config.showIcon && <ExternalLink className="w-3 h-3" />}
      {config.label}
    </Badge>
  );
}