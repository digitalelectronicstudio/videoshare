'use client';

import { useState, useCallback } from 'react';
import { useSound } from '@/contexts/SoundContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { Play, Eye, ThumbsUp, MessageCircle, Clock, MoreVertical, Trash2 } from 'lucide-react';
import { GradientThumbnail } from './GradientThumbnail';
import { YouTubeBadge } from './YouTubeBadge';
import { FileUploadBadge } from './FileUploadBadge';
import { VerificationBadge } from './VerificationBadge';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    description?: string;
    videoUrl: string;
    thumbnailUrl?: string;
    duration?: number;
    viewCount: number;
    likeCount: number;
    createdAt: string;
    isFileUpload?: boolean;
    user: {
      id: string;
      username: string;
      displayName: string;
      avatar?: string;
      isVerified?: boolean;
      verificationTier?: string;
    };
    _count: {
      comments: number;
    };
  };
  onPlay?: (videoId: string) => void;
  showChannelInfo?: boolean;
  currentUserId?: string | null;
  onVideoDeleted?: (videoId: string) => void;
}

export function VideoCard({ video, onPlay, showChannelInfo = true, currentUserId, onVideoDeleted }: VideoCardProps): JSX.Element {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  
  const { playVideoHover, playSelect, playButtonHover } = useSound();
  const router = useRouter();
  const isCreator = currentUserId === video.user.id;

  // Memoized sound handlers to prevent unnecessary re-renders
  const handleHoverEnter = useCallback(async (): Promise<void> => {
    setIsHovered(true);
    // Play PlayStation-style hover sound
    await playVideoHover();
  }, [playVideoHover]);

  const handleHoverLeave = useCallback((): void => {
    setIsHovered(false);
  }, []);

  const handlePlayClick = useCallback(async (): Promise<void> => {
    // Play PlayStation-style select sound
    await playSelect();
    if (onPlay) {
      onPlay(video.id);
    }
  }, [playSelect, onPlay, video.id]);

  const handleButtonHover = useCallback(async (): Promise<void> => {
    await playButtonHover();
  }, [playButtonHover]);

  const handleDelete = async (): Promise<void> => {
    if (!currentUserId) {
      toast.error('You must be logged in to delete videos');
      return;
    }

    setIsDeleting(true);
    
    // Show loading toast
    const loadingToast = toast.loading('Deleting video...');
    
    try {
      console.log('Attempting to delete video:', video.id, 'for user:', currentUserId);
      
      const response = await fetch(`/api/videos/${video.id}?userId=${currentUserId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Delete response status:', response.status);
      
      if (response.ok) {
        const responseData = await response.json();
        console.log('Delete successful:', responseData);
        
        setShowDeleteDialog(false);
        if (onVideoDeleted) {
          onVideoDeleted(video.id);
        }
        
        // Dismiss loading and show success
        toast.dismiss(loadingToast);
        toast.success('🗑️ Video deleted successfully!', {
          description: `"${video.title}" has been permanently removed.`,
        });
      } else {
        const errorData = await response.json();
        console.error('Delete failed:', errorData);
        
        // Dismiss loading and show error
        toast.dismiss(loadingToast);
        toast.error('Failed to delete video', {
          description: errorData.error || 'An unexpected error occurred',
        });
      }
    } catch (error) {
      console.error('Error deleting video:', error);
      
      // Dismiss loading and show error
      toast.dismiss(loadingToast);
      toast.error('Failed to delete video', {
        description: 'Please check your connection and try again.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePlay = (): void => {
    handlePlayClick();
  };

  // Handle video card click navigation
  const handleCardClick = useCallback((e: React.MouseEvent): void => {
    // Don't navigate if clicking on interactive elements
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button') || target.closest('a') || target.closest('[role="menuitem"]');
    
    if (!isInteractive) {
      console.log('Navigating to video:', video.id);
      router.push(`/watch/${video.id}`);
    }
  }, [router, video.id]);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViewCount = (count: number): string => {
    if (count < 1000) return count.toString();
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
    return `${(count / 1000000).toFixed(1)}M`;
  };

  return (
    <Card 
      className={`video-container theme-transition overflow-hidden cursor-pointer transform transition-all duration-300 ease-out
        ${isHovered 
          ? 'shadow-2xl shadow-primary/20 scale-[1.02] -translate-y-1' 
          : 'shadow-md hover:shadow-lg'
        }`}
      onMouseEnter={handleHoverEnter}
      onMouseLeave={handleHoverLeave}
      onClick={handleCardClick}
    >
      <div className="relative">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted flex items-center justify-center overflow-hidden rounded-t-lg">
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className={`w-full h-full object-cover transition-transform duration-300 ease-out
                ${isHovered ? 'scale-110' : 'scale-100'}
              `}
            />
          ) : (
            <div className={`w-full h-full transition-transform duration-300 ease-out
              ${isHovered ? 'scale-110' : 'scale-100'}
            `}>
              <GradientThumbnail 
                title={video.title}
                className="w-full h-full"
              />
            </div>
          )}
          
          {/* Hover overlay with gradient */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent
            transition-opacity duration-300 ease-out
            ${isHovered ? 'opacity-100' : 'opacity-0'}
          `} />
          
          {/* Options menu for creator */}
          {isCreator && (
            <div className={`absolute top-2 right-2 transition-all duration-200 ease-out z-10
              ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-0'}
            `}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-8 h-8 p-0 bg-black/75 text-white hover:bg-black/90 transition-all duration-200 hover:scale-110 shadow-lg"
                    onMouseEnter={handleButtonHover}
                    onClick={(e) => {
                      console.log('Three-dot menu clicked', { isCreator, currentUserId, videoUserId: video.user.id });
                      e.stopPropagation();
                    }}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="z-50">
                  <DropdownMenuItem
                    onClick={(e) => {
                      console.log('Delete menu item clicked');
                      e.stopPropagation();
                      setShowDeleteDialog(true);
                    }}
                    className="text-red-600 hover:text-red-700 focus:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Video
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
          
          {/* Play overlay with enhanced animations */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out
            ${isHovered 
              ? 'opacity-100 backdrop-blur-sm' 
              : 'opacity-0 pointer-events-none'
            }
          `}>
            <Button
              size="lg"
              className={`rounded-full bg-white/90 text-red-600 hover:bg-white hover:text-red-700 shadow-lg backdrop-blur-md border border-white/20
                transition-all duration-300 ease-out transform
                ${isHovered 
                  ? 'scale-100 opacity-100' 
                  : 'scale-75 opacity-0'
                }
              `}
              onClick={(e) => {
                e.stopPropagation();
                handlePlay();
              }}
              onMouseEnter={handleButtonHover}
            >
              <Play className="w-8 h-8 ml-1 transition-transform duration-200 hover:scale-110" fill="currentColor" />
            </Button>
          </div>

          {/* Source badges and Duration badge */}
          <div className="absolute bottom-2 right-2 flex gap-2">
            <FileUploadBadge isFileUpload={video.isFileUpload || false} variant="compact" />
            <YouTubeBadge videoUrl={video.videoUrl} variant="compact" />
            {video.duration && (
              <Badge 
                variant="secondary" 
                className={`bg-black/75 text-white transition-all duration-200 ease-out
                  ${isHovered ? 'bg-black/90 scale-105' : 'bg-black/75'}
                `}
              >
                <Clock className="w-3 h-3 mr-1" />
                {formatDuration(video.duration)}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <CardContent className={`p-4 transition-all duration-300 ease-out
        ${isHovered ? 'pb-5' : 'pb-4'}
      `}>
        {/* Video title with enhanced hover animation */}
        <Link href={`/watch/${video.id}`}>
          <h3 className={`font-semibold text-lg text-foreground line-clamp-2 cursor-pointer transition-all duration-300 ease-out
            ${isHovered 
              ? 'text-primary transform translate-x-1' 
              : 'hover:text-primary'
            }
          `}>
            {video.title}
          </h3>
        </Link>

        {/* User info with enhanced animations */}
        {showChannelInfo && (
          <div className={`flex items-center gap-3 mt-3 mb-3 transition-all duration-300 ease-out
            ${isHovered ? 'transform translate-x-1' : ''}
          `}>
            <Link href={`/user/${video.user.username}`}>
              <Avatar className={`w-8 h-8 cursor-pointer transition-all duration-300 ease-out
                ${isHovered ? 'scale-110 ring-2 ring-primary/20' : 'hover:scale-105'}
              `}>
                <AvatarImage src={video.user.avatar} />
                <AvatarFallback className="bg-muted text-muted-foreground">
                  {video.user.displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1">
              <Link href={`/user/${video.user.username}`}>
                <div className="flex items-center gap-1">
                  <p className={`font-medium text-sm text-foreground cursor-pointer transition-all duration-300 ease-out
                    ${isHovered 
                      ? 'text-primary' 
                      : 'hover:text-primary'
                    }
                  `}>
                    {video.user.displayName}
                  </p>
                  <VerificationBadge 
                    isVerified={video.user.isVerified}
                    verificationTier={video.user.verificationTier}
                    size="sm"
                  />
                </div>
              </Link>
              <p className={`text-xs text-muted-foreground transition-opacity duration-300
                ${isHovered ? 'opacity-80' : 'opacity-100'}
              `}>
                @{video.user.username}
              </p>
            </div>
          </div>
        )}

        {/* Video stats with staggered animations */}
        <div className={`flex items-center gap-4 text-sm text-muted-foreground transition-all duration-300 ease-out
          ${isHovered ? 'transform translate-x-1' : ''}
        `}>
          <div className={`flex items-center gap-1 transition-all duration-200 ease-out
            ${isHovered ? 'text-foreground scale-105' : ''}
          `} style={{ transitionDelay: isHovered ? '50ms' : '0ms' }}>
            <Eye className={`w-4 h-4 transition-transform duration-200
              ${isHovered ? 'scale-110' : ''}
            `} />
            <span>{formatViewCount(video.viewCount)} views</span>
          </div>
          <div className={`flex items-center gap-1 transition-all duration-200 ease-out
            ${isHovered ? 'text-foreground scale-105' : ''}
          `} style={{ transitionDelay: isHovered ? '100ms' : '0ms' }}>
            <ThumbsUp className={`w-4 h-4 transition-transform duration-200
              ${isHovered ? 'scale-110' : ''}
            `} />
            <span>{formatViewCount(video.likeCount)}</span>
          </div>
          <div className={`flex items-center gap-1 transition-all duration-200 ease-out
            ${isHovered ? 'text-foreground scale-105' : ''}
          `} style={{ transitionDelay: isHovered ? '150ms' : '0ms' }}>
            <MessageCircle className={`w-4 h-4 transition-transform duration-200
              ${isHovered ? 'scale-110' : ''}
            `} />
            <span>{video._count.comments}</span>
          </div>
          <span className={`text-xs transition-all duration-200 ease-out
            ${isHovered ? 'opacity-90 scale-105' : ''}
          `} style={{ transitionDelay: isHovered ? '200ms' : '0ms' }}>
            {formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}
          </span>
        </div>

        {/* Description preview with fade animation */}
        {video.description && (
          <p className={`text-sm text-muted-foreground mt-2 line-clamp-2 transition-all duration-300 ease-out
            ${isHovered 
              ? 'opacity-90 transform translate-x-1' 
              : 'opacity-100'
            }
          `}>
            {video.description}
          </p>
        )}
      </CardContent>

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Video</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{video.title}"? This action cannot be undone.
              All comments, likes, and views will also be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete Video'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}