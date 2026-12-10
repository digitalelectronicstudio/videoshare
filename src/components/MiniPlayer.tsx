'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Play, Pause, X, Maximize2 } from 'lucide-react';
import { useVideo } from '@/contexts/VideoContext';
import { useSound } from '@/contexts/SoundContext';
import { GradientThumbnail } from '@/components/GradientThumbnail';

export function MiniPlayer(): JSX.Element | null {
  const { 
    currentVideo, 
    showMiniPlayer, 
    setShowMiniPlayer, 
    updateVideoState,
    isOnWatchPage,
    setCurrentVideo,
    sendPlayCommand
  } = useVideo();
  const { playSelect, playSuccess } = useSound();
  const router = useRouter();
  const pathname = usePathname();

  const [isScrolledDown, setIsScrolledDown] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  // Track scroll position to show/hide mini player
  useEffect(() => {
    const handleScroll = (): void => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const isScrolled = scrollY > 200; // Show after scrolling 200px
      setIsScrolledDown(isScrolled);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Determine if mini player should be visible
  useEffect(() => {
    const isOnWatchPagePath = pathname?.startsWith('/watch/') || false;
    const shouldShow = currentVideo && 
                     showMiniPlayer && 
                     isScrolledDown && 
                     !isOnWatchPagePath && 
                     !isOnWatchPage;
    setIsVisible(shouldShow);
  }, [currentVideo, showMiniPlayer, isScrolledDown, isOnWatchPage, pathname]);

  const handlePlayPause = async (): Promise<void> => {
    if (!currentVideo) return;
    await playSelect();
    const newPlayState = !currentVideo.isPlaying;
    updateVideoState({ isPlaying: newPlayState });
    sendPlayCommand(newPlayState);
  };

  const handleClose = async (): Promise<void> => {
    await playSelect();
    setCurrentVideo(null);
    setShowMiniPlayer(false);
  };

  const handleGoToVideo = async (): Promise<void> => {
    if (!currentVideo) return;
    await playSuccess();
    router.push(`/watch/${currentVideo.id}`);
  };

  if (!isVisible || !currentVideo) {
    return null;
  }

  return (
    <div className={`
      fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999]
      bg-black/95 backdrop-blur-xl rounded-xl shadow-2xl
      transition-all duration-500 ease-out w-80 p-3
      ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'}
    `}>
      {/* Main content */}
      <div className="flex items-center gap-3">
        {/* Clickable Thumbnail */}
        <div 
          className="relative flex-shrink-0 cursor-pointer rounded-lg overflow-hidden group"
          onClick={handleGoToVideo}
        >
          {currentVideo.thumbnailUrl ? (
            <img 
              src={currentVideo.thumbnailUrl} 
              alt={currentVideo.title}
              className="w-16 h-12 object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <GradientThumbnail 
              title={currentVideo.title} 
              width={64} 
              height={48}
              showPlayButton={false}
            />
          )}
          
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center">
            <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          </div>
        </div>

        {/* Video info */}
        <div className="flex-1 min-w-0">
          <button
            onClick={handleGoToVideo}
            className="block w-full text-left group"
          >
            <h4 className="text-white font-medium text-sm truncate group-hover:text-red-400 transition-colors duration-200">
              {currentVideo.title}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <Avatar className="w-4 h-4">
                <AvatarImage src={currentVideo.user.avatar} />
                <AvatarFallback className="bg-red-500 text-white text-xs">
                  {currentVideo.user.displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <p className="text-gray-400 text-xs truncate">
                {currentVideo.user.displayName}
              </p>
            </div>
          </button>
        </div>

        {/* Simple Controls */}
        <div className="flex items-center gap-2">
          {/* Play/Pause */}
          <Button
            size="sm"
            variant="ghost"
            className="w-10 h-10 p-0 text-white hover:bg-white/20 rounded-full"
            onClick={handlePlayPause}
          >
            {currentVideo.isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </Button>

          {/* Watch Button */}
          <Button
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white text-xs px-4 h-8 font-medium"
            onClick={handleGoToVideo}
          >
            Watch
          </Button>

          {/* Close */}
          <Button
            size="sm"
            variant="ghost"
            className="w-8 h-8 p-0 text-white hover:bg-red-500/20 hover:text-red-400"
            onClick={handleClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}