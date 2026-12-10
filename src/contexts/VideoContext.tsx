'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

interface VideoState {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  user: {
    displayName: string;
    username: string;
    avatar?: string;
  };
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
}

interface VideoContextType {
  currentVideo: VideoState | null;
  setCurrentVideo: (video: VideoState | null) => void;
  updateVideoState: (updates: Partial<VideoState>) => void;
  showMiniPlayer: boolean;
  setShowMiniPlayer: (show: boolean) => void;
  isOnWatchPage: boolean;
  setIsOnWatchPage: (isOn: boolean) => void;
  // Commands to control the main video player from MiniPlayer
  seekToTime: number | null;
  playCommand: boolean | null;
  volumeCommand: number | null;
  muteCommand: boolean | null;
  // Command functions
  sendSeekCommand: (time: number) => void;
  sendPlayCommand: (play: boolean) => void;
  sendVolumeCommand: (volume: number) => void;
  sendMuteCommand: (mute: boolean) => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export function VideoProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [currentVideo, setCurrentVideoState] = useState<VideoState | null>(null);
  const [showMiniPlayer, setShowMiniPlayer] = useState<boolean>(false);
  const [isOnWatchPage, setIsOnWatchPage] = useState<boolean>(false);
  
  // Command states for controlling the main video player
  const [seekToTime, setSeekToTime] = useState<number | null>(null);
  const [playCommand, setPlayCommand] = useState<boolean | null>(null);
  const [volumeCommand, setVolumeCommand] = useState<number | null>(null);
  const [muteCommand, setMuteCommand] = useState<boolean | null>(null);

  const setCurrentVideo = (video: VideoState | null): void => {
    setCurrentVideoState(video);
    if (!video) {
      setShowMiniPlayer(false);
    }
  };

  const updateVideoState = (updates: Partial<VideoState>): void => {
    if (currentVideo) {
      setCurrentVideoState({
        ...currentVideo,
        ...updates,
      });
    }
  };

  // Command functions for MiniPlayer to control main video player
  const sendSeekCommand = (time: number): void => {
    setSeekToTime(time);
    // Clear the command after a short delay
    setTimeout(() => setSeekToTime(null), 100);
  };

  const sendPlayCommand = (play: boolean): void => {
    setPlayCommand(play);
    // Clear the command after a short delay
    setTimeout(() => setPlayCommand(null), 100);
  };

  const sendVolumeCommand = (volume: number): void => {
    setVolumeCommand(volume);
    // Clear the command after a short delay
    setTimeout(() => setVolumeCommand(null), 100);
  };

  const sendMuteCommand = (mute: boolean): void => {
    setMuteCommand(mute);
    // Clear the command after a short delay
    setTimeout(() => setMuteCommand(null), 100);
  };

  return (
    <VideoContext.Provider
      value={{
        currentVideo,
        setCurrentVideo,
        updateVideoState,
        showMiniPlayer,
        setShowMiniPlayer,
        isOnWatchPage,
        setIsOnWatchPage,
        seekToTime,
        playCommand,
        volumeCommand,
        muteCommand,
        sendSeekCommand,
        sendPlayCommand,
        sendVolumeCommand,
        sendMuteCommand,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
}

export function useVideo(): VideoContextType {
  const context = useContext(VideoContext);
  if (context === undefined) {
    throw new Error('useVideo must be used within a VideoProvider');
  }
  return context;
}