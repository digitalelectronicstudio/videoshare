'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { VideoTimeline } from '@/components/VideoTimeline';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Settings,
  SkipBack,
  SkipForward,
  ExternalLink
} from 'lucide-react';

interface TimelineMarker {
  time: number;
  label: string;
  type: 'chapter' | 'highlight' | 'bookmark';
  color?: string;
}

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  autoPlay?: boolean;
  onViewRecorded?: () => void;
  onVideoStart?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onVolumeChange?: (volume: number, isMuted: boolean) => void;
  seekTo?: number;
  playCommand?: boolean;
  volumeCommand?: number;
  muteCommand?: boolean;
  markers?: TimelineMarker[];
  showThumbnails?: boolean;
}

export function VideoPlayer({ 
  videoUrl, 
  title, 
  autoPlay = false,
  onViewRecorded,
  onVideoStart,
  onTimeUpdate,
  onPlayStateChange,
  onVolumeChange,
  seekTo,
  playCommand,
  volumeCommand,
  muteCommand,
  markers = [],
  showThumbnails = false
}: VideoPlayerProps): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hasRecordedView, setHasRecordedView] = useState<boolean>(false);
  const [videoType, setVideoType] = useState<'youtube' | 'direct' | 'uploaded'>('direct');

  // Detect video type and get proper URLs
  const getVideoInfo = (url: string): { type: 'youtube' | 'direct' | 'uploaded'; embedUrl?: string; directUrl?: string } => {
    // YouTube URL patterns
    const youtubePatterns = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/v\/([a-zA-Z0-9_-]+)/
    ];

    // Check if it's a YouTube URL
    for (const pattern of youtubePatterns) {
      const match = url.match(pattern);
      if (match) {
        const videoId = match[1];
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`
        };
      }
    }

    // Check if it's an uploaded file (starts with /uploads/videos/)
    if (url.startsWith('/uploads/videos/')) {
      // Extract filename and use our video serving API
      const filename = url.split('/').pop();
      return {
        type: 'uploaded',
        directUrl: `/api/videos/serve/${filename}`
      };
    }

    // Check if it's a blob URL (temporary file upload preview)
    if (url.startsWith('blob:')) {
      // For blob URLs, use them directly (these are temporary previews)
      return {
        type: 'direct',
        directUrl: url
      };
    }

    // Direct video file URL (external URLs)
    return {
      type: 'direct',
      directUrl: url
    };
  };

  useEffect(() => {
    const videoInfo = getVideoInfo(videoUrl);
    setVideoType(videoInfo.type);
  }, [videoUrl]);

  // Handle external seek commands from MiniPlayer
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube' || seekTo === undefined) return;
    
    video.currentTime = seekTo;
    setCurrentTime(seekTo);
  }, [seekTo, videoType]);

  // Handle external play/pause commands from MiniPlayer
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube' || playCommand === undefined) return;
    
    if (playCommand && video.paused) {
      video.play();
    } else if (!playCommand && !video.paused) {
      video.pause();
    }
  }, [playCommand, videoType]);

  // Handle external volume commands from MiniPlayer
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube' || volumeCommand === undefined) return;
    
    video.volume = volumeCommand;
    setVolume(volumeCommand);
    setIsMuted(volumeCommand === 0);
  }, [volumeCommand, videoType]);

  // Handle external mute commands from MiniPlayer
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube' || muteCommand === undefined) return;
    
    if (muteCommand) {
      video.volume = 0;
      setIsMuted(true);
    } else {
      video.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    }
  }, [muteCommand, volume, videoType]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;

    const updateTime = (): void => {
      const newCurrentTime = video.currentTime;
      const newDuration = video.duration;
      setCurrentTime(newCurrentTime);
      
      // Send real-time updates to MiniPlayer
      if (onTimeUpdate) {
        onTimeUpdate(newCurrentTime, newDuration);
      }
    };

    const updateDuration = (): void => {
      const newDuration = video.duration;
      setDuration(newDuration);
      
      // Send duration to MiniPlayer
      if (onTimeUpdate) {
        onTimeUpdate(video.currentTime, newDuration);
      }
    };

    const handlePlay = (): void => {
      setIsPlaying(true);
      // Trigger Mini Player setup when video starts
      if (onVideoStart) {
        onVideoStart();
      }
      // Update MiniPlayer play state
      if (onPlayStateChange) {
        onPlayStateChange(true);
      }
    };

    const handlePause = (): void => {
      setIsPlaying(false);
      // Update MiniPlayer play state
      if (onPlayStateChange) {
        onPlayStateChange(false);
      }
    };

    const handleEnded = (): void => {
      setIsPlaying(false);
      // Update MiniPlayer play state
      if (onPlayStateChange) {
        onPlayStateChange(false);
      }
    };

    const handleVolumeChange = (): void => {
      const newVolume = video.volume;
      const newMuted = video.muted;
      setVolume(newVolume);
      setIsMuted(newMuted);
      
      // Send volume updates to MiniPlayer
      if (onVolumeChange) {
        onVolumeChange(newVolume, newMuted);
      }
    };

    // Record view after 30 seconds or 25% of video, whichever comes first
    const handleTimeUpdate = (): void => {
      if (!hasRecordedView && onViewRecorded) {
        const watchThreshold = Math.min(30, video.duration * 0.25);
        if (video.currentTime >= watchThreshold) {
          setHasRecordedView(true);
          onViewRecorded();
        }
      }
    };

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('volumechange', handleVolumeChange);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('volumechange', handleVolumeChange);
    };
  }, [hasRecordedView, onViewRecorded, onTimeUpdate, onPlayStateChange, onVolumeChange, onVideoStart, videoType]);

  // YouTube view tracking and Mini Player setup
  useEffect(() => {
    if (videoType === 'youtube') {
      // Trigger Mini Player setup for YouTube videos immediately
      if (onVideoStart) {
        onVideoStart();
      }
      
      // Set default duration for YouTube videos (will be updated by iframe API if available)
      if (onTimeUpdate) {
        onTimeUpdate(0, 600); // Default 10 minutes for YouTube videos
      }
      
      if (!hasRecordedView && onViewRecorded) {
        // Record view for YouTube videos after 10 seconds
        const timer = setTimeout(() => {
          setHasRecordedView(true);
          onViewRecorded();
        }, 10000);
        
        return () => clearTimeout(timer);
      }
    }
  }, [videoType, hasRecordedView, onViewRecorded, onVideoStart, onTimeUpdate]);

  const togglePlay = (): void => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
  };

  const handleSeek = (value: number[] | number): void => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;
    
    const time = Array.isArray(value) ? value[0] : value;
    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (value: number[]): void => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;

    const newVolume = value[0];
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = (): void => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;

    if (isMuted) {
      video.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const skipTime = (seconds: number): void => {
    const video = videoRef.current;
    if (!video || videoType === 'youtube') return;

    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds));
  };

  const toggleFullscreen = (): void => {
    const element = videoType === 'youtube' ? iframeRef.current : videoRef.current;
    if (!element) return;

    if (!document.fullscreenElement) {
      element.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  let hideControlsTimeout: NodeJS.Timeout;

  const handleMouseMove = (): void => {
    setShowControls(true);
    clearTimeout(hideControlsTimeout);
    hideControlsTimeout = setTimeout(() => {
      if (isPlaying && videoType !== 'youtube') {
        setShowControls(false);
      }
    }, 3000);
  };

  const videoInfo = getVideoInfo(videoUrl);

  // Render YouTube video
  if (videoType === 'youtube' && videoInfo.embedUrl) {
    return (
      <div className="relative w-full bg-black rounded-lg overflow-hidden">
        <iframe
          ref={iframeRef}
          src={videoInfo.embedUrl}
          className="w-full aspect-video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={title}
        />
        
        {/* YouTube overlay info */}
        <div className="absolute top-4 right-4 z-10">
          <Button
            variant="secondary"
            size="sm"
            className="bg-black/75 text-white hover:bg-black/90 backdrop-blur-sm"
            onClick={() => window.open(videoUrl, '_blank')}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            YouTube
          </Button>
        </div>
      </div>
    );
  }

  // Render direct video or demo video
  const playbackUrl = videoInfo.directUrl || videoUrl;

  return (
    <div 
      className="relative w-full bg-black rounded-lg overflow-hidden group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && videoType !== 'youtube' && setShowControls(false)}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={playbackUrl}
        className="w-full aspect-video"
        autoPlay={autoPlay}
        onClick={togglePlay}
        crossOrigin="anonymous"
      />

      {/* Uploaded Video Notice */}
      {videoType === 'uploaded' && (
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-green-600/90 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
            Uploaded Video
          </div>
        </div>
      )}

      {/* Controls Overlay */}
      <div className={`
        absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent
        transition-opacity duration-300
        ${showControls ? 'opacity-100' : 'opacity-0'}
      `}>
        {/* Center Play Button */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Button
              size="lg"
              variant="ghost"
              className="w-20 h-20 rounded-full bg-white/20 hover:bg-white/30 text-white"
              onClick={togglePlay}
            >
              <Play className="w-8 h-8 ml-1" fill="currentColor" />
            </Button>
          </div>
        )}

        {/* Advanced Timeline Controls */}
        <div className="absolute bottom-0 left-0 right-0">
          <VideoTimeline
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            volume={volume}
            isMuted={isMuted}
            onSeek={handleSeek}
            onPlayPause={togglePlay}
            onVolumeChange={(vol) => handleVolumeChange([vol])}
            onMute={toggleMute}
            onSkip={skipTime}
            onFullscreen={toggleFullscreen}
            markers={markers}
            showThumbnails={showThumbnails}
          />
        </div>
      </div>
    </div>
  );
}