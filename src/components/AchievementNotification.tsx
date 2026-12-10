'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, X, Star } from 'lucide-react';

interface AchievementNotificationProps {
  achievements: string[];
  onClose: () => void;
}

export default function AchievementNotification({ achievements, onClose }: AchievementNotificationProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (achievements.length > 0) {
      setVisible(true);
      // Auto-hide after 8 seconds
      const timer = setTimeout(() => {
        handleClose();
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [achievements]);

  const handleClose = (): void => {
    setVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Wait for animation to complete
  };

  if (achievements.length === 0) return null;

  return (
    <div className={`
      fixed top-4 right-4 z-50 transition-all duration-300 transform
      ${visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
    `}>
      <Card className="w-80 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                <Trophy className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-yellow-800 mb-1">
                🎉 Achievement{achievements.length > 1 ? 's' : ''} Unlocked!
              </h3>
              
              <div className="space-y-1">
                {achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Star className="w-3 h-3 text-yellow-600" />
                    <span className="text-sm text-yellow-700 font-medium">
                      {achievement}
                    </span>
                  </div>
                ))}
              </div>
              
              {achievements.length > 1 && (
                <p className="text-xs text-yellow-600 mt-2">
                  +{achievements.length} achievements earned!
                </p>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="flex-shrink-0 h-6 w-6 p-0 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}