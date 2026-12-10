'use client';

import { Badge } from '@/components/ui/badge';
import { HardDrive, Upload } from 'lucide-react';

interface FileUploadBadgeProps {
  isFileUpload: boolean;
  variant?: 'default' | 'compact';
  className?: string;
}

export function FileUploadBadge({ 
  isFileUpload, 
  variant = 'default',
  className = '' 
}: FileUploadBadgeProps): JSX.Element | null {
  if (!isFileUpload) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <Badge 
        variant="secondary" 
        className={`bg-blue-600/90 text-white text-xs px-2 py-1 font-medium tracking-wide backdrop-blur-sm ${className}`}
      >
        <HardDrive className="w-3 h-3 mr-1" />
        File
      </Badge>
    );
  }

  return (
    <Badge 
      variant="secondary" 
      className={`bg-blue-600 text-white text-sm px-3 py-1.5 font-medium tracking-wide ${className}`}
    >
      <Upload className="w-4 h-4 mr-2" />
      Uploaded File
    </Badge>
  );
}