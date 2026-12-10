'use client';

import { useState, useEffect, useRef } from 'react';
import { Video, ChevronDown, ChevronUp, X, Play, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getVideoHistory, removeFromVideoHistory, clearVideoHistory, type VideoHistoryItem } from '@/lib/video-history';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export function RecentlyViewedWindow(): JSX.Element {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [recentVideos, setRecentVideos] = useState<VideoHistoryItem[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Load video history from localStorage
  useEffect(() => {
    const loadHistory = (): void => {
      const history = getVideoHistory();
      setRecentVideos(history);
    };

    // Load initial history
    loadHistory();

    // Listen for history updates
    const handleHistoryUpdate = (event: Event): void => {
      const customEvent = event as CustomEvent<VideoHistoryItem[]>;
      setRecentVideos(customEvent.detail);
    };

    window.addEventListener('videoHistoryUpdated', handleHistoryUpdate);

    // Refresh every 30 seconds to keep the "time ago" updated
    const refreshInterval = setInterval(loadHistory, 30000);

    return () => {
      window.removeEventListener('videoHistoryUpdated', handleHistoryUpdate);
      clearInterval(refreshInterval);
    };
  }, []);

  // Auto-scroll animation for videos
  useEffect(() => {
    if (!scrollContainerRef.current || isMinimized || recentVideos.length === 0) return;

    const container = scrollContainerRef.current;
    let scrollInterval: NodeJS.Timeout;

    const startAutoScroll = (): void => {
      scrollInterval = setInterval(() => {
        if (container.scrollTop >= container.scrollHeight - container.clientHeight) {
          // Reset to top with smooth animation
          container.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          // Scroll down smoothly
          container.scrollTo({ 
            top: container.scrollTop + 1, 
            behavior: 'auto' 
          });
        }
      }, 50);
    };

    // Start auto-scroll after 2 seconds
    const timeout = setTimeout(startAutoScroll, 2000);

    return () => {
      clearTimeout(timeout);
      clearInterval(scrollInterval);
    };
  }, [isMinimized, recentVideos]);

  const getTimeAgo = (date: Date): string => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 min ago';
    if (minutes < 60) return `${minutes} mins ago`;
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRemoveVideo = (videoId: string, event: React.MouseEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    removeFromVideoHistory(videoId);
  };

  const handleClearAll = (): void => {
    clearVideoHistory();
  };

  if (!isVisible) return <></>;

  return (
    <div 
      className={cn(
        "fixed bottom-4 right-4 z-[9998]",
        "bg-gradient-to-br from-background/95 to-card/95",
        "backdrop-blur-xl rounded-2xl shadow-2xl",
        "border border-border/50",
        "transition-all duration-500 ease-out",
        "w-80",
        isMinimized ? "h-16" : "h-96"
      )}
      style={{
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3), 0 0 20px rgba(var(--primary), 0.1)',
      }}
    >
      {/* Header */}
      <div 
        className={cn(
          "flex items-center justify-between p-4 border-b border-border/50",
          "cursor-pointer select-none",
          "hover:bg-accent/20 transition-colors rounded-t-2xl"
        )}
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <Video className="w-5 h-5 text-primary" />
            {recentVideos.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Recently Viewed</h3>
            <p className="text-xs text-muted-foreground">
              {recentVideos.length === 0 ? 'No videos yet' : `${recentVideos.length} ${recentVideos.length === 1 ? 'video' : 'videos'}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isMinimized && recentVideos.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-8 h-8 p-0 hover:bg-accent/20"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleClearAll} className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear all history
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="w-8 h-8 p-0 hover:bg-accent/20"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setIsMinimized(!isMinimized);
            }}
          >
            {isMinimized ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="w-8 h-8 p-0 hover:bg-destructive/20 hover:text-destructive"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setIsVisible(false);
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Videos List */}
      {!isMinimized && (
        <div 
          ref={scrollContainerRef}
          className="overflow-y-auto custom-scrollbar h-[calc(100%-5rem)] p-2"
          style={{
            scrollBehavior: 'smooth',
          }}
        >
          {recentVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <Video className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">
                No videos watched yet
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Start watching videos to see your history here
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentVideos.map((video: VideoHistoryItem, index: number) => (
                <Link
                  key={`${video.id}-${index}`}
                  href={`/watch/${video.id}`}
                  className={cn(
                    "group relative overflow-hidden rounded-xl p-3 block",
                    "bg-gradient-to-r from-card/50 to-card/30",
                    "border border-border/30",
                    "hover:border-primary/50 hover:shadow-lg",
                    "transition-all duration-300 ease-out",
                    "transform hover:scale-[1.02]",
                  )}
                  style={{
                    animation: `slideIn 0.5s ease-out ${index * 0.1}s both`,
                  }}
                >
                  {/* Background gradient effect */}
                  <div 
                    className={cn(
                      "absolute inset-0 opacity-0 group-hover:opacity-100",
                      "bg-gradient-to-r from-primary/5 to-transparent",
                      "transition-opacity duration-300"
                    )}
                  />

                  <div className="relative flex items-start gap-3">
                    {/* Thumbnail */}
                    <div className="relative flex-shrink-0">
                      {video.thumbnailUrl ? (
                        <div className="relative">
                          <img 
                            src={video.thumbnailUrl} 
                            alt={video.title}
                            className={cn(
                              "w-20 h-12 rounded-lg object-cover",
                              "shadow-md transition-transform duration-300",
                              "group-hover:scale-110"
                            )}
                          />
                          {video.duration && (
                            <div className="absolute bottom-1 right-1 bg-black/80 text-white px-1 py-0.5 rounded text-xs font-medium">
                              {formatDuration(video.duration)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className={cn(
                          "w-20 h-12 rounded-lg",
                          "bg-gradient-to-br from-primary/20 to-primary/5",
                          "flex items-center justify-center",
                          "group-hover:from-primary/30 group-hover:to-primary/10",
                          "transition-all duration-300"
                        )}>
                          <Video className="w-6 h-6 text-primary" />
                        </div>
                      )}
                      
                      {/* Play button overlay */}
                      <div
                        className={cn(
                          "absolute inset-0 flex items-center justify-center",
                          "bg-black/60 backdrop-blur-sm rounded-lg",
                          "opacity-0 group-hover:opacity-100",
                          "transition-opacity duration-200"
                        )}
                      >
                        <Play className="w-6 h-6 text-white ml-0.5" fill="currentColor" />
                      </div>
                    </div>

                    {/* Video Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className={cn(
                        "text-sm font-medium line-clamp-2 mb-1",
                        "text-foreground group-hover:text-primary",
                        "transition-colors duration-200"
                      )}>
                        {video.title}
                      </h4>
                      
                      <div className="flex items-center gap-2 mb-1">
                        <Avatar className="w-4 h-4">
                          <AvatarImage src={video.user.avatar} />
                          <AvatarFallback className="text-xs">
                            {video.user.displayName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-xs text-muted-foreground truncate">
                          {video.user.displayName}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-muted-foreground/70" />
                        <span className="text-xs text-muted-foreground/70">
                          {getTimeAgo(video.viewedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Remove button */}
                    <Button
                      size="sm"
                      variant="ghost"
                      className={cn(
                        "w-6 h-6 p-0 opacity-0 group-hover:opacity-100",
                        "hover:bg-destructive/20 hover:text-destructive",
                        "transition-opacity duration-200 flex-shrink-0"
                      )}
                      onClick={(e: React.MouseEvent) => handleRemoveVideo(video.id, e)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(var(--primary), 0.3);
          border-radius: 3px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(var(--primary), 0.5);
        }
      `}</style>
    </div>
  );
}
