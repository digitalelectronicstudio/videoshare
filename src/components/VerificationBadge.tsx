'use client';

import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle, Shield, Crown, Star, Briefcase } from 'lucide-react';

interface VerificationBadgeProps {
  isVerified?: boolean;
  verificationTier?: string | null;
  className?: string;
  showTooltip?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function VerificationBadge({ 
  isVerified = false, 
  verificationTier = null, 
  className = '',
  showTooltip = true,
  size = 'sm'
}: VerificationBadgeProps): JSX.Element | null {
  
  if (!isVerified) return null;

  const getVerificationConfig = () => {
    switch (verificationTier?.toLowerCase()) {
      case 'developer':
        return {
          icon: Shield,
          color: 'bg-purple-600 hover:bg-purple-700',
          textColor: 'text-white',
          label: 'Verified Developer',
          description: 'Official VideoShare developer and platform creator'
        };
      case 'official':
        return {
          icon: CheckCircle,
          color: 'bg-blue-600 hover:bg-blue-700',
          textColor: 'text-white',
          label: 'Official Account',
          description: 'Verified official account'
        };
      case 'creator':
        return {
          icon: Star,
          color: 'bg-yellow-500 hover:bg-yellow-600',
          textColor: 'text-black',
          label: 'Verified Creator',
          description: 'Verified content creator with high engagement'
        };
      case 'partner':
        return {
          icon: Briefcase,
          color: 'bg-green-600 hover:bg-green-700',
          textColor: 'text-white',
          label: 'Partner Account',
          description: 'Official VideoShare partner'
        };
      default:
        return {
          icon: CheckCircle,
          color: 'bg-blue-600 hover:bg-blue-700',
          textColor: 'text-white',
          label: 'Verified Account',
          description: 'This account is verified'
        };
    }
  };

  const config = getVerificationConfig();
  const Icon = config.icon;

  const getSizeClasses = () => {
    switch (size) {
      case 'lg':
        return {
          badge: 'h-6 px-2 text-xs',
          icon: 'w-4 h-4'
        };
      case 'md':
        return {
          badge: 'h-5 px-1.5 text-xs',
          icon: 'w-3.5 h-3.5'
        };
      case 'sm':
      default:
        return {
          badge: 'h-4 px-1 text-[10px]',
          icon: 'w-3 h-3'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  const badgeContent = (
    <Badge 
      className={`
        ${config.color} ${config.textColor} 
        ${sizeClasses.badge}
        inline-flex items-center gap-1 font-medium border-0
        transition-all duration-200 hover:scale-105
        ${className}
      `}
    >
      <Icon className={`${sizeClasses.icon} flex-shrink-0`} />
      {size === 'lg' && <span className="hidden sm:inline">{config.label}</span>}
    </Badge>
  );

  if (!showTooltip) {
    return badgeContent;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badgeContent}
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{config.label}</p>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}