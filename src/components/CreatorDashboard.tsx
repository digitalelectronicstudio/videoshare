'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CreatorAnalytics } from './CreatorAnalytics';
import { BarChart, TrendingUp, Eye, Heart, MessageCircle, Upload } from 'lucide-react';

interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
}

interface CreatorStats {
  totalVideos: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  viewTrend: number;
  viewTrendDirection: 'up' | 'down' | 'stable';
}

interface CreatorDashboardProps {
  user: User;
  onUploadClick?: () => void;
}

export function CreatorDashboard({ user, onUploadClick }: CreatorDashboardProps) {
  const [stats, setStats] = useState<CreatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    fetchCreatorStats();
  }, [user.id]);

  const fetchCreatorStats = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics?userId=${user.id}`);
      
      if (response.ok) {
        const data = await response.json();
        setStats({
          totalVideos: data.overview.totalVideos,
          totalViews: data.overview.totalViews,
          totalLikes: data.overview.totalLikes,
          totalComments: data.overview.totalComments,
          viewTrend: data.trends.viewTrend,
          viewTrendDirection: data.trends.viewTrendDirection,
        });
      }
    } catch (error) {
      console.error('Failed to fetch creator stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getTrendIcon = (direction: string) => {
    const iconClass = "w-4 h-4";
    switch (direction) {
      case 'up': return <TrendingUp className={`${iconClass} text-green-500`} />;
      case 'down': return <TrendingUp className={`${iconClass} text-red-500 rotate-180`} />;
      default: return <div className={`${iconClass} bg-gray-400 rounded-full`}></div>;
    }
  };

  const getTrendBadgeVariant = (direction: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (direction) {
      case 'up': return 'default';
      case 'down': return 'destructive';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <Card className="mb-6 border-2 border-dashed border-gray-200 dark:border-gray-800">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-40"></div>
                <div className="h-3 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-8 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="mb-6 border-2 border-dashed border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.displayName} className="w-12 h-12 rounded-full" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {user.displayName?.charAt(0) || user.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <Badge 
                  variant="secondary" 
                  className="absolute -bottom-1 -right-1 px-1 py-0 text-xs"
                >
                  Creator
                </Badge>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Welcome back, {user.displayName || user.username}! 👋</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stats && stats.totalVideos > 0 
                    ? `Track your content performance and grow your audience`
                    : `Ready to share your creativity with the world?`
                  }
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={onUploadClick} className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Upload Video
              </Button>
              {stats && stats.totalVideos > 0 && (
                <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <BarChart className="w-4 h-4" />
                      Analytics
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Creator Analytics Dashboard</DialogTitle>
                    </DialogHeader>
                    <CreatorAnalytics userId={user.id} isModal={true} onClose={() => setShowAnalytics(false)} />
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          {stats && stats.totalVideos > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border shadow-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Eye className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Views</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{formatNumber(stats.totalViews)}</p>
                {stats.viewTrendDirection !== 'stable' && (
                  <div className="flex items-center justify-center gap-1 mt-1">
                    {getTrendIcon(stats.viewTrendDirection)}
                    <span className="text-xs">
                      <Badge variant={getTrendBadgeVariant(stats.viewTrendDirection)} className="text-xs">
                        {Math.abs(stats.viewTrend)}%
                      </Badge>
                    </span>
                  </div>
                )}
              </div>

              <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border shadow-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Heart className="w-5 h-5 text-red-500" />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Likes</span>
                </div>
                <p className="text-2xl font-bold text-red-600">{formatNumber(stats.totalLikes)}</p>
              </div>

              <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border shadow-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Comments</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{formatNumber(stats.totalComments)}</p>
              </div>

              <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border shadow-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Upload className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Videos</span>
                </div>
                <p className="text-2xl font-bold text-purple-600">{stats.totalVideos}</p>
              </div>
            </div>
          ) : (
            /* First Video Encouragement */
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Start Your Creator Journey! 🚀</h4>
              <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                Upload your first video to begin tracking your analytics and building your audience. 
                Every great creator started with their first upload!
              </p>
              <div className="flex justify-center gap-4 text-sm text-gray-500">
                <span>📊 View Analytics</span>
                <span>💝 Track Engagement</span>
                <span>📈 Monitor Growth</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}