'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { soundManager, SoundSettings, initSoundManager } from '@/utils/sound-manager';

interface SoundContextType {
  settings: SoundSettings;
  updateSettings: (newSettings: Partial<SoundSettings>) => void;
  playHover: () => Promise<void>;
  playSelect: () => Promise<void>;
  playNavigate: () => Promise<void>;
  playSuccess: () => Promise<void>;
  playError: () => Promise<void>;
  playVideoHover: (index?: number) => Promise<void>;
  playButtonHover: () => Promise<void>;
  playMenuMove: () => Promise<void>;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

interface SoundProviderProps {
  children: ReactNode;
}

export function SoundProvider({ children }: SoundProviderProps): JSX.Element {
  const [settings, setSettings] = useState<SoundSettings>({
    enabled: true,
    volume: 0.3,
    uiSounds: true,
  });

  useEffect(() => {
    // Initialize sound manager and load settings
    const initSound = async (): Promise<void> => {
      try {
        const currentSettings = soundManager.getSettings();
        setSettings(currentSettings);
        
        // Initialize sound manager for user interactions
        initSoundManager();
      } catch (error) {
        console.warn('Failed to initialize sound system:', error);
      }
    };

    initSound();

    // Cleanup on unmount
    return () => {
      // Note: We don't destroy the sound manager here as it might be used elsewhere
      // The singleton pattern handles cleanup when needed
    };
  }, []);

  const updateSettings = (newSettings: Partial<SoundSettings>): void => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    soundManager.updateSettings(newSettings);
  };

  // Wrapped sound methods with error handling
  const playHover = async (): Promise<void> => {
    try {
      await soundManager.playHover();
    } catch (error) {
      console.warn('Failed to play hover sound:', error);
    }
  };

  const playSelect = async (): Promise<void> => {
    try {
      await soundManager.playSelect();
    } catch (error) {
      console.warn('Failed to play select sound:', error);
    }
  };

  const playNavigate = async (): Promise<void> => {
    try {
      await soundManager.playNavigate();
    } catch (error) {
      console.warn('Failed to play navigate sound:', error);
    }
  };

  const playSuccess = async (): Promise<void> => {
    try {
      await soundManager.playSuccess();
    } catch (error) {
      console.warn('Failed to play success sound:', error);
    }
  };

  const playError = async (): Promise<void> => {
    try {
      await soundManager.playError();
    } catch (error) {
      console.warn('Failed to play error sound:', error);
    }
  };

  const playVideoHover = async (index = 0): Promise<void> => {
    try {
      await soundManager.playVideoHover(index);
    } catch (error) {
      console.warn('Failed to play video hover sound:', error);
    }
  };

  const playButtonHover = async (): Promise<void> => {
    try {
      await soundManager.playButtonHover();
    } catch (error) {
      console.warn('Failed to play button hover sound:', error);
    }
  };

  const playMenuMove = async (): Promise<void> => {
    try {
      await soundManager.playMenuMove();
    } catch (error) {
      console.warn('Failed to play menu move sound:', error);
    }
  };

  const contextValue: SoundContextType = {
    settings,
    updateSettings,
    playHover,
    playSelect,
    playNavigate,
    playSuccess,
    playError,
    playVideoHover,
    playButtonHover,
    playMenuMove,
  };

  return (
    <SoundContext.Provider value={contextValue}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundContextType {
  const context = useContext(SoundContext);
  if (context === undefined) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
}

// Hook with fallback for optional sound usage
export function useSoundOptional(): SoundContextType | null {
  const context = useContext(SoundContext);
  return context || null;
}