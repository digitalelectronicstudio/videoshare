'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Star, Users, Heart, Video, Eye, Target } from 'lucide-react';

interface Achievement {
  id: string;
  key: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  threshold: number;
  points: number;
  rarity: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress: number;
  currentStat: number;
}

interface UserStats {
  videoCount: number;
  totalViews: number;
  subscriberCount: number;
  totalLikes: number;
}

interface AchievementData {
  achievements: Achievement[];
  stats: UserStats;
  totalPoints: number;
  unlockedCount: number;
  totalCount: number;
}

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

const categoryIcons: Record<string, JSX.Element> = {
  upload: <Video className="w-5 h-5" />,
  views: <Eye className="w-5 h-5" />,
  subscribers: <Users className="w-5 h-5" />,
  engagement: <Heart className="w-5 h-5" />
};

const rarityColors: Record<string, string> = {
  common: 'bg-gray-500',
  rare: 'bg-blue-500',
  epic: 'bg-purple-500',
  legendary: 'bg-yellow-500'
};

const rarityBorders: Record<string, string> = {
  common: 'border-gray-300',
  rare: 'border-blue-300',
  epic: 'border-purple-300',
  legendary: 'border-yellow-300'
};

export default function AchievementModal({ isOpen, onClose, userId }: AchievementModalProps) {
  const [achievementData, setAchievementData] = useState<AchievementData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    if (isOpen && userId) {
      fetchAchievements();
    }
  }, [isOpen, userId]);

  const fetchAchievements = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await fetch(`/api/achievements?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setAchievementData(data);
      }
    } catch (error) {
      console.error('Failed to fetch achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAchievements = (): Achievement[] => {
    if (!achievementData) return [];
    if (activeCategory === 'all') return achievementData.achievements;
    if (activeCategory === 'unlocked') return achievementData.achievements.filter(a => a.unlocked);
    return achievementData.achievements.filter(a => a.category === activeCategory);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!achievementData && !loading) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Achievement System
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : achievementData && (
          <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{achievementData.totalPoints}</div>
                  <div className="text-sm text-muted-foreground">Total Points</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {achievementData.unlockedCount}/{achievementData.totalCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Unlocked</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{achievementData.stats.videoCount}</div>
                  <div className="text-sm text-muted-foreground">Videos</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">{achievementData.stats.subscriberCount}</div>
                  <div className="text-sm text-muted-foreground">Subscribers</div>
                </CardContent>
              </Card>
            </div>

            {/* Category Tabs */}
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unlocked">Unlocked</TabsTrigger>
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="views">Views</TabsTrigger>
                <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
                <TabsTrigger value="engagement">Engagement</TabsTrigger>
              </TabsList>

              <TabsContent value={activeCategory} className="mt-6">
                <div className="max-h-96 overflow-y-auto space-y-3">
                  {getFilteredAchievements().map((achievement) => (
                    <Card 
                      key={achievement.id} 
                      className={`transition-all duration-200 ${
                        achievement.unlocked 
                          ? `${rarityBorders[achievement.rarity]} border-2 shadow-md` 
                          : 'opacity-75 border border-dashed'
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Achievement Icon */}
                          <div className={`
                            flex items-center justify-center w-12 h-12 rounded-full text-2xl
                            ${achievement.unlocked ? 'bg-background' : 'bg-muted'}
                            ${achievement.unlocked ? rarityBorders[achievement.rarity] : 'border'}
                            border-2
                          `}>
                            {achievement.icon}
                          </div>

                          {/* Achievement Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className={`font-semibold ${achievement.unlocked ? '' : 'text-muted-foreground'}`}>
                                  {achievement.title}
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {achievement.description}
                                </p>
                              </div>
                              
                              <div className="flex flex-col items-end gap-2">
                                {/* Rarity Badge */}
                                <Badge className={`${rarityColors[achievement.rarity]} text-white capitalize`}>
                                  {achievement.rarity}
                                </Badge>
                                
                                {/* Points */}
                                <div className="flex items-center gap-1 text-sm">
                                  <Star className="w-3 h-3 text-yellow-500" />
                                  <span>{achievement.points} pts</span>
                                </div>
                              </div>
                            </div>

                            {/* Progress Bar or Unlock Date */}
                            <div className="mt-3">
                              {achievement.unlocked ? (
                                <div className="flex items-center gap-2 text-sm text-green-600">
                                  <Trophy className="w-4 h-4" />
                                  <span>Unlocked on {formatDate(achievement.unlockedAt!)}</span>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span>{achievement.currentStat} / {achievement.threshold}</span>
                                    <span>{achievement.progress}%</span>
                                  </div>
                                  <Progress value={achievement.progress} className="h-2" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {getFilteredAchievements().length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Target className="w-12 h-12 mx-auto mb-4" />
                      <p>No achievements found in this category.</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}