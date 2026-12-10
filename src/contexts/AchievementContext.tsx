'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface AchievementContextType {
  newAchievements: string[];
  checkAchievements: (userId: string) => Promise<void>;
  clearAchievements: () => void;
}

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

interface AchievementProviderProps {
  children: ReactNode;
}

export function AchievementProvider({ children }: AchievementProviderProps) {
  const [newAchievements, setNewAchievements] = useState<string[]>([]);

  const checkAchievements = useCallback(async (userId: string): Promise<void> => {
    try {
      const response = await fetch('/api/achievements/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.newAchievements && data.newAchievements.length > 0) {
          setNewAchievements(data.newAchievements);
        }
      }
    } catch (error) {
      console.error('Failed to check achievements:', error);
    }
  }, []);

  const clearAchievements = useCallback((): void => {
    setNewAchievements([]);
  }, []);

  return (
    <AchievementContext.Provider value={{
      newAchievements,
      checkAchievements,
      clearAchievements
    }}>
      {children}
    </AchievementContext.Provider>
  );
}

export function useAchievements(): AchievementContextType {
  const context = useContext(AchievementContext);
  if (context === undefined) {
    throw new Error('useAchievements must be used within an AchievementProvider');
  }
  return context;
}