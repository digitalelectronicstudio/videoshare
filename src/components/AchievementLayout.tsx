'use client';

import { useEffect, useState } from 'react';
import AchievementNotification from '@/components/AchievementNotification';
import { useAchievements } from '@/contexts/AchievementContext';

interface AchievementLayoutProps {
  children: React.ReactNode;
}

export default function AchievementLayout({ children }: AchievementLayoutProps) {
  const { newAchievements, clearAchievements } = useAchievements();

  return (
    <>
      {children}
      <AchievementNotification 
        achievements={newAchievements} 
        onClose={clearAchievements}
      />
    </>
  );
}