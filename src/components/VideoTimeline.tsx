'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Settings,
  SkipBack,
  SkipForward,
  Bookmark,
  Clock
} from 'lucide-react';

interface TimelineMarker {
  time: number;
  label: string;
  type: 'chapter' | 'highlight' | 'bookmark';
  color?: string;
}

interface VideoTimelineProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  onSeek: (time: number) => void;
  onPlayPause: () => void;
  onVolumeChange: (volume: number) => void;
  onMute: () => void;
  onSkip: (seconds: number) => void;
  onFullscreen: () => void;
  markers?: TimelineMarker[];
  showThumbnails?: boolean;
}

export function VideoTimeline({
  currentTime,
  duration,
  isPlaying,
  volume,
  isMuted,
  onSeek,
  onPlayPause,
  onVolumeChange,
  onMute,
  onSkip,
  onFullscreen,
  markers = [],
  showThumbnails = false
}: VideoTimelineProps): JSX.Element {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<number>(0);
  const [showVolumeSlider, setShowVolumeSlider] = useState<boolean>(false);

  const formatTime = (time: number): string => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTimeFromPosition = useCallback((clientX: number): number => {
    if (!timelineRef.current) return 0;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return position * duration;
  }, [duration]);

  const handleTimelineClick = (e: React.MouseEvent): void => {
    const time = getTimeFromPosition(e.clientX);
    onSeek(time);
  };

  const handleMouseMove = (e: React.MouseEvent): void => {
    if (!timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const time = position * duration;
    
    setHoverTime(time);
    setHoverPosition(e.clientX - rect.left);
  };

  const handleMouseLeave = (): void => {
    setHoverTime(null);
  };

  const handleMouseDown = (e: React.MouseEvent): void => {
    setIsDragging(true);
    handleTimelineClick(e);
  };

  const handleMouseUp = (): void => {
    setIsDragging(false);
  };

  const handleMouseMoveWhileDragging = useCallback((e: MouseEvent): void => {
    if (!isDragging) return;
    const time = getTimeFromPosition(e.clientX);
    onSeek(time);
  }, [isDragging, getTimeFromPosition, onSeek]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMoveWhileDragging);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMoveWhileDragging);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMoveWhileDragging]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const buffered = Math.min(100, progress + 10); // Simulate buffering ahead

  const getMarkerColor = (type: string): string => {
    switch (type) {
      case 'chapter': return 'bg-yellow-400';
      case 'highlight': return 'bg-red-400';
      case 'bookmark': return 'bg-blue-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="bg-black/90 backdrop-blur-sm text-white p-4 space-y-3">
      {/* Timeline Container */}
      <div className="relative">
        {/* Timeline Track */}
        <div
          ref={timelineRef}
          className="relative h-2 bg-gray-600 rounded-full cursor-pointer group"
          onClick={handleTimelineClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onMouseDown={handleMouseDown}
        >
          {/* Buffered Progress */}
          <div
            className="absolute top-0 left-0 h-full bg-gray-400 rounded-full transition-all duration-200"
            style={{ width: `${buffered}%` }}
          />
          
          {/* Current Progress */}
          <div
            className="absolute top-0 left-0 h-full bg-red-500 rounded-full transition-all duration-200"
            style={{ width: `${progress}%` }}
          />

          {/* Timeline Markers */}
          {markers.map((marker, index) => {
            const markerPosition = (marker.time / duration) * 100;
            return (
              <div
                key={index}
                className={`absolute top-0 w-1 h-full ${getMarkerColor(marker.type)} rounded-full transition-all duration-200 hover:w-2 hover:h-3 hover:-top-0.5 group`}
                style={{ left: `${markerPosition}%` }}
                title={`${marker.label} - ${formatTime(marker.time)}`}
              >
                {/* Marker Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {marker.label}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-2 border-transparent border-t-black"></div>
                </div>
              </div>
            );
          })}

          {/* Scrubber Handle */}
          <div
            className="absolute top-1/2 transform -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full shadow-lg transition-all duration-200 group-hover:scale-125"
            style={{ left: `${progress}%`, marginLeft: '-8px' }}
          />

          {/* Hover Preview */}
          {hoverTime !== null && (
            <div
              className="absolute bottom-full mb-2 px-2 py-1 bg-black text-white text-xs rounded whitespace-nowrap pointer-events-none transform -translate-x-1/2"
              style={{ left: `${hoverPosition}px` }}
            >
              {formatTime(hoverTime)}
              {showThumbnails && (
                <div className="w-32 h-18 bg-gray-800 rounded mt-1 flex items-center justify-center text-xs">
                  Preview Frame
                </div>
              )}
            </div>
          )}
        </div>

        {/* Timeline Info */}
        <div className="flex justify-between items-center text-xs text-gray-300 mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-between">
        {/* Left Controls */}
        <div className="flex items-center gap-3">
          {/* Play/Pause */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
            onClick={onPlayPause}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>

          {/* Skip Controls */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
            onClick={() => onSkip(-10)}
          >
            <SkipBack className="w-4 h-4" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
            onClick={() => onSkip(10)}
          >
            <SkipForward className="w-4 h-4" />
          </Button>

          {/* Volume Controls */}
          <div 
            className="flex items-center gap-2 relative"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/20 p-2"
              onClick={onMute}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>

            {/* Volume Slider */}
            <div className={`transition-all duration-200 overflow-hidden ${showVolumeSlider ? 'w-20' : 'w-0'}`}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${(isMuted ? 0 : volume) * 100}%, #4b5563 ${(isMuted ? 0 : volume) * 100}%, #4b5563 100%)`
                }}
              />
            </div>
          </div>

          {/* Time Display */}
          <div className="flex items-center gap-1 text-sm">
            <Clock className="w-4 h-4" />
            <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Playback Speed */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 px-3 py-1 text-sm"
          >
            1x
          </Button>

          {/* Settings */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
          >
            <Settings className="w-4 h-4" />
          </Button>

          {/* Add Bookmark */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
            title="Add bookmark"
          >
            <Bookmark className="w-4 h-4" />
          </Button>

          {/* Fullscreen */}
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 p-2"
            onClick={onFullscreen}
          >
            <Maximize className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Chapter Information */}
      {markers.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-gray-300 border-t border-gray-700 pt-2">
          <span className="font-medium">Chapters:</span>
          <div className="flex gap-2 flex-wrap">
            {markers.filter(m => m.type === 'chapter').map((chapter, index) => (
              <button
                key={index}
                onClick={() => onSeek(chapter.time)}
                className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs transition-colors"
              >
                {chapter.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}