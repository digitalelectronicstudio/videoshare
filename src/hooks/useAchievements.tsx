'use client';

import { useState, useCallback } from 'react';

interface UseAchievementsReturn {
  newAchievements: string[];
  checkAchievements: (userId: string) => Promise<void>;
  clearAchievements: () => void;
}

export function useAchievements(): UseAchievementsReturn {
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

  return {
    newAchievements,
    checkAchievements,
    clearAchievements
  };
}