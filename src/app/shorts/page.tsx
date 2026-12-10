'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VerificationBadge } from '@/components/VerificationBadge';
import { toast } from 'sonner';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreVertical,
  Volume2,
  VolumeX,
  ChevronLeft,
  Music2,
  TrendingUp,
  Users,
  PlayCircle,
  PauseCircle,
} from 'lucide-react';

interface Short {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: number | null;
  viewCount: number;
  likeCount: number;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar: string | null;
    isVerified?: boolean;
    verificationTier?: string | null;
  };
  _count: {
    comments: number;
    likes: number;
  };
  isLiked?: boolean;
  isSaved?: boolean;
  isFollowing?: boolean;
  musicCredit?: string;
}

export default function ShortsPage(): JSX.Element {
  const router = useRouter();
  const [shorts, setShorts] = useState<Short[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [touchStart, setTouchStart] = useState<number>(0);
  const [touchEnd, setTouchEnd] = useState<number>(0);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<{ [key: number]: HTMLVideoElement | null }>({});

  // Load current user
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  // Fetch shorts after user is loaded
  useEffect(() => {
    fetchShorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchShorts = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const userId = currentUser?.id || '';
      const url = userId ? `/api/shorts?userId=${userId}` : '/api/shorts';
      console.log('[Shorts] Fetching from:', url);
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        console.log('[Shorts] ✅ Fetched', data.length, 'shorts');
        console.log('[Shorts] First short:', data[0]);
        if (data.length > 0) {
          console.log('[Shorts] Video URLs:', data.map((s: Short) => s.videoUrl));
        }
        setShorts(data);
      } else {
        console.error('[Shorts] ❌ Failed to fetch:', response.status);
        const errorData = await response.json().catch(() => ({}));
        console.error('[Shorts] Error data:', errorData);
        toast.error('Failed to load shorts');
      }
    } catch (error) {
      console.error('[Shorts] ❌ Fetch error:', error);
      toast.error('Failed to load shorts');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle video playback
  useEffect(() => {
    const currentVideo = videoRefs.current[currentIndex];
    if (currentVideo) {
      currentVideo.muted = isMuted;
      if (isPlaying) {
        currentVideo.play().catch(() => {
          // Auto-play prevented, user needs to interact
        });
      } else {
        currentVideo.pause();
      }
    }

    // Pause other videos
    Object.keys(videoRefs.current).forEach((key) => {
      const index = parseInt(key);
      if (index !== currentIndex && videoRefs.current[index]) {
        videoRefs.current[index]!.pause();
      }
    });
  }, [currentIndex, isPlaying, isMuted]);

  // Preload adjacent videos
  useEffect(() => {
    [currentIndex - 1, currentIndex + 1, currentIndex + 2].forEach((index) => {
      if (index >= 0 && index < shorts.length && videoRefs.current[index]) {
        videoRefs.current[index]!.load();
      }
    });
  }, [currentIndex, shorts.length]);

  // Touch handlers for swipe navigation
  const handleTouchStart = (e: React.TouchEvent): void => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent): void => {
    setTouchEnd(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = (): void => {
    if (touchStart - touchEnd > 150) {
      // Swipe up - next short
      navigateToNext();
    }

    if (touchStart - touchEnd < -150) {
      // Swipe down - previous short
      navigateToPrevious();
    }
  };

  const navigateToNext = (): void => {
    if (currentIndex < shorts.length - 1) {
      setCurrentIndex(currentIndex + 1);
      trackView(shorts[currentIndex + 1].id);
    }
  };

  const navigateToPrevious = (): void => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const trackView = async (videoId: string): Promise<void> => {
    if (!currentUser) return;
    try {
      await fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId, userId: currentUser.id }),
      });
    } catch (error) {
      // Silent fail
    }
  };

  const handleLike = async (shortId: string): Promise<void> => {
    if (!currentUser) {
      toast.error('Please sign in to like shorts');
      return;
    }

    try {
      const short = shorts[currentIndex];
      const response = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: shortId,
          userId: currentUser.id,
          isLike: !short.isLiked,
        }),
      });

      if (response.ok) {
        setShorts((prev) =>
          prev.map((s) =>
            s.id === shortId
              ? {
                  ...s,
                  isLiked: !s.isLiked,
                  likeCount: s.isLiked ? s.likeCount - 1 : s.likeCount + 1,
                }
              : s
          )
        );
      }
    } catch (error) {
      toast.error('Failed to like short');
    }
  };

  const handleFollow = async (userId: string): Promise<void> => {
    if (!currentUser) {
      toast.error('Please sign in to follow creators');
      return;
    }

    try {
      const short = shorts[currentIndex];
      const response = await fetch('/api/subscriptions', {
        method: short.isFollowing ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriberId: currentUser.id,
          userId: userId,
        }),
      });

      if (response.ok) {
        setShorts((prev) =>
          prev.map((s) =>
            s.user.id === userId
              ? { ...s, isFollowing: !s.isFollowing }
              : s
          )
        );
        toast.success(short.isFollowing ? 'Unfollowed' : 'Following!');
      }
    } catch (error) {
      toast.error('Failed to follow creator');
    }
  };

  const handleShare = async (short: Short): Promise<void> => {
    const shareData = {
      title: short.title,
      text: `Check out this short by @${short.user.username}`,
      url: `${window.location.origin}/shorts/${short.id}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Shared successfully!');
      } catch (error) {
        // User cancelled share
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareData.url);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleSave = (shortId: string): void => {
    if (!currentUser) {
      toast.error('Please sign in to save shorts');
      return;
    }

    setShorts((prev) =>
      prev.map((s) =>
        s.id === shortId ? { ...s, isSaved: !s.isSaved } : s
      )
    );
    toast.success(shorts[currentIndex].isSaved ? 'Removed from saved' : 'Saved!');
  };

  const togglePlayPause = (): void => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = (): void => {
    setIsMuted(!isMuted);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <PlayCircle className="w-16 h-16 mx-auto mb-4 animate-pulse" />
          <p className="text-lg">Loading Shorts...</p>
        </div>
      </div>
    );
  }

  if (shorts.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-white text-center max-w-md px-6">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h2 className="text-2xl font-bold mb-2">No Shorts Yet</h2>
          <p className="text-gray-400 mb-6">
            Be the first to create short-form content!
          </p>
          <Button onClick={() => router.push('/')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const currentShort = shorts[currentIndex];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Back Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 left-4 z-50 text-white bg-black/50 hover:bg-black/70 backdrop-blur-sm"
        onClick={() => router.back()}
      >
        <ChevronLeft className="w-6 h-6" />
      </Button>

      {/* Shorts Logo */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 text-white font-bold text-lg bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
          <PlayCircle className="w-5 h-5 fill-white" />
          <span>Shorts</span>
        </div>
      </div>

      {/* Video Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {shorts.map((short, index) => (
          <div
            key={short.id}
            className={`absolute inset-0 transition-transform duration-300 ${
              index === currentIndex
                ? 'translate-y-0 opacity-100'
                : index < currentIndex
                ? '-translate-y-full opacity-0'
                : 'translate-y-full opacity-0'
            }`}
            style={{ pointerEvents: index === currentIndex ? 'auto' : 'none' }}
          >
            <video
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={short.videoUrl}
              className="w-full h-full object-cover"
              loop
              playsInline
              onClick={togglePlayPause}
              onError={(e) => {
                console.error('[Shorts] ❌ Video load error for:', short.videoUrl);
                console.error('[Shorts] Error details:', e);
              }}
              onLoadedData={() => {
                console.log('[Shorts] ✅ Video loaded:', short.videoUrl);
              }}
            />

            {/* Play/Pause Overlay */}
            {!isPlaying && index === currentIndex && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black/50 rounded-full p-6 backdrop-blur-sm">
                  <PauseCircle className="w-16 h-16 text-white" />
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Right Side Engagement Buttons */}
        <div className="absolute right-4 bottom-24 z-40 flex flex-col items-center gap-6">
          {/* Creator Avatar + Follow */}
          <div className="relative">
            <Avatar
              className="w-12 h-12 border-2 border-white cursor-pointer"
              onClick={() => router.push(`/user/${currentShort.user.username}`)}
            >
              <AvatarImage src={currentShort.user.avatar || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                {currentShort.user.displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            {!currentShort.isFollowing && (
              <Button
                size="icon"
                className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 p-0"
                onClick={() => handleFollow(currentShort.user.id)}
              >
                <span className="text-white text-lg font-bold">+</span>
              </Button>
            )}
          </div>

          {/* Like Button */}
          <button
            className="flex flex-col items-center gap-1 text-white"
            onClick={() => handleLike(currentShort.id)}
          >
            <div className="relative">
              <Heart
                className={`w-8 h-8 ${
                  currentShort.isLiked ? 'fill-red-500 text-red-500' : ''
                }`}
              />
              {currentShort.isLiked && (
                <div className="absolute inset-0 animate-ping">
                  <Heart className="w-8 h-8 fill-red-500 text-red-500 opacity-75" />
                </div>
              )}
            </div>
            <span className="text-xs font-semibold">
              {currentShort.likeCount > 999
                ? `${(currentShort.likeCount / 1000).toFixed(1)}K`
                : currentShort.likeCount}
            </span>
          </button>

          {/* Comment Button */}
          <button
            className="flex flex-col items-center gap-1 text-white"
            onClick={() => router.push(`/shorts/${currentShort.id}#comments`)}
          >
            <MessageCircle className="w-8 h-8" />
            <span className="text-xs font-semibold">
              {currentShort._count.comments > 999
                ? `${(currentShort._count.comments / 1000).toFixed(1)}K`
                : currentShort._count.comments}
            </span>
          </button>

          {/* Share Button */}
          <button
            className="flex flex-col items-center gap-1 text-white"
            onClick={() => handleShare(currentShort)}
          >
            <Share2 className="w-8 h-8" />
            <span className="text-xs font-semibold">Share</span>
          </button>

          {/* Save Button */}
          <button
            className="flex flex-col items-center gap-1 text-white"
            onClick={() => handleSave(currentShort.id)}
          >
            <Bookmark
              className={`w-8 h-8 ${
                currentShort.isSaved ? 'fill-white' : ''
              }`}
            />
            <span className="text-xs font-semibold">Save</span>
          </button>

          {/* More Options */}
          <button className="flex flex-col items-center gap-1 text-white">
            <MoreVertical className="w-8 h-8" />
          </button>
        </div>

        {/* Bottom Information Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-30 p-4 pb-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          {/* Creator Info */}
          <div className="flex items-center gap-2 mb-3">
            <span
              className="font-semibold text-white cursor-pointer hover:underline"
              onClick={() => router.push(`/user/${currentShort.user.username}`)}
            >
              @{currentShort.user.username}
            </span>
            <VerificationBadge
              isVerified={currentShort.user.isVerified}
              verificationTier={currentShort.user.verificationTier}
              size="sm"
            />
            {!currentShort.isFollowing && (
              <Button
                size="sm"
                variant="outline"
                className="ml-2 h-7 text-xs bg-white/20 hover:bg-white/30 text-white border-white/30"
                onClick={() => handleFollow(currentShort.user.id)}
              >
                Follow
              </Button>
            )}
          </div>

          {/* Caption */}
          <p className="text-white text-sm mb-2 line-clamp-2">
            {currentShort.description || currentShort.title}
          </p>

          {/* Music Credit */}
          {currentShort.musicCredit && (
            <div className="flex items-center gap-2 text-white text-xs">
              <Music2 className="w-4 h-4" />
              <span className="truncate">{currentShort.musicCredit}</span>
            </div>
          )}
        </div>

        {/* Mute Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-20 right-4 z-50 text-white bg-black/50 hover:bg-black/70 backdrop-blur-sm"
          onClick={toggleMute}
        >
          {isMuted ? (
            <VolumeX className="w-6 h-6" />
          ) : (
            <Volume2 className="w-6 h-6" />
          )}
        </Button>

        {/* Progress Indicators */}
        <div className="absolute top-4 right-20 z-50 text-white text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
          {currentIndex + 1} / {shorts.length}
        </div>
      </div>
    </div>
  );
}
