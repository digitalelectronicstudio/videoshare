'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Star, Users, Heart, Video, Eye, Target, Home } from 'lucide-react';
import Link from 'next/link';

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

export default function AchievementsPage() {
  const [achievementData, setAchievementData] = useState<AchievementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Get current user from localStorage
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      setUserId(user.id);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      fetchAchievements();
    }
  }, [userId]);

  const fetchAchievements = async (): Promise<void> => {
    if (!userId) return;
    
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

  const getCategoryName = (category: string): string => {
    const names: Record<string, string> = {
      upload: 'Upload Milestones',
      views: 'View Milestones',
      subscribers: 'Subscriber Milestones',
      engagement: 'Engagement Milestones'
    };
    return names[category] || category;
  };

  if (!userId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Achievements</h1>
          <p className="text-muted-foreground mb-6">Please sign in to view your achievements.</p>
          <Link href="/">
            <Button>
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Trophy className="w-8 h-8 text-yellow-500" />
                Achievement System
              </h1>
              <p className="text-muted-foreground mt-2">
                Track your progress and unlock rewards as you create amazing content!
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : achievementData && (
          <div className="space-y-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="text-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Points</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
                    <Star className="w-6 h-6 text-yellow-500" />
                    {achievementData.totalPoints}
                  </div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {achievementData.unlockedCount}/{achievementData.totalCount}
                  </div>
                  <Progress 
                    value={(achievementData.unlockedCount / achievementData.totalCount) * 100} 
                    className="mt-2 h-2"
                  />
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Videos Created</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600 flex items-center justify-center gap-2">
                    <Video className="w-6 h-6" />
                    {achievementData.stats.videoCount}
                  </div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600 flex items-center justify-center gap-2">
                    <Users className="w-6 h-6" />
                    {achievementData.stats.subscriberCount}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Achievement Categories */}
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unlocked">Unlocked</TabsTrigger>
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="views">Views</TabsTrigger>
                <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
                <TabsTrigger value="engagement">Engagement</TabsTrigger>
              </TabsList>

              <TabsContent value={activeCategory} className="mt-8">
                <div className="space-y-4">
                  {getFilteredAchievements().map((achievement) => (
                    <Card 
                      key={achievement.id} 
                      className={`transition-all duration-200 hover:shadow-md ${
                        achievement.unlocked 
                          ? `${rarityBorders[achievement.rarity]} border-2 shadow-sm` 
                          : 'opacity-75 border border-dashed'
                      }`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-6">
                          {/* Achievement Icon */}
                          <div className={`
                            flex items-center justify-center w-16 h-16 rounded-full text-3xl
                            ${achievement.unlocked ? 'bg-background' : 'bg-muted'}
                            ${achievement.unlocked ? rarityBorders[achievement.rarity] : 'border'}
                            border-2 flex-shrink-0
                          `}>
                            {achievement.icon}
                          </div>

                          {/* Achievement Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0 flex-1">
                                <h3 className={`text-xl font-semibold mb-2 ${achievement.unlocked ? '' : 'text-muted-foreground'}`}>
                                  {achievement.title}
                                </h3>
                                <p className="text-muted-foreground mb-3">
                                  {achievement.description}
                                </p>
                                <div className="flex items-center gap-4 text-sm">
                                  <span className="flex items-center gap-1">
                                    {categoryIcons[achievement.category]}
                                    {getCategoryName(achievement.category)}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="flex flex-col items-end gap-3 flex-shrink-0">
                                {/* Rarity Badge */}
                                <Badge className={`${rarityColors[achievement.rarity]} text-white capitalize`}>
                                  {achievement.rarity}
                                </Badge>
                                
                                {/* Points */}
                                <div className="flex items-center gap-2 text-lg font-medium">
                                  <Star className="w-5 h-5 text-yellow-500" />
                                  <span>{achievement.points} pts</span>
                                </div>
                              </div>
                            </div>

                            {/* Progress Bar or Unlock Date */}
                            <div className="mt-4">
                              {achievement.unlocked ? (
                                <div className="flex items-center gap-2 text-green-600 font-medium">
                                  <Trophy className="w-5 h-5" />
                                  <span>Unlocked on {formatDate(achievement.unlockedAt!)}</span>
                                </div>
                              ) : (
                                <div className="space-y-3">
                                  <div className="flex justify-between text-sm font-medium">
                                    <span>Progress: {achievement.currentStat} / {achievement.threshold}</span>
                                    <span>{achievement.progress}%</span>
                                  </div>
                                  <Progress value={achievement.progress} className="h-3" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {getFilteredAchievements().length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Target className="w-16 h-16 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No achievements found</h3>
                      <p>No achievements found in this category. Keep creating content to unlock more achievements!</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}