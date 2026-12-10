'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import {
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  DollarSign,
  Award,
  PlayCircle,
  BarChart3,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface MonetizationStats {
  totalShorts: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  estimatedEarnings: string;
  avgViewsPerShort: number;
  engagementRate: string;
  last30DaysViews: number;
  revenueBreakdown: {
    viewsRevenue: string;
    engagementBonus: string;
  };
}

interface ShortsCreatorDashboardProps {
  userId: string;
}

export function ShortsCreatorDashboard({
  userId,
}: ShortsCreatorDashboardProps): JSX.Element {
  const [stats, setStats] = useState<MonetizationStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchStats();
  }, [userId]);

  const fetchStats = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/shorts/monetization?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      toast.error('Failed to load monetization stats');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="h-20 bg-muted" />
            <CardContent className="h-24 bg-muted/50" />
          </Card>
        ))}
      </div>
    );
  }

  const earningsGoal = 1000; // $1000 monthly goal
  const earningsProgress =
    (parseFloat(stats.estimatedEarnings) / earningsGoal) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Shorts Analytics</h2>
          <p className="text-muted-foreground">
            Track your short-form content performance
          </p>
        </div>
        <Button className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600">
          <PlayCircle className="w-4 h-4 mr-2" />
          Create Short
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Shorts */}
        <Card className="gradient-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Shorts</CardTitle>
            <PlayCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalShorts}</div>
            <p className="text-xs text-muted-foreground">
              Across your channel
            </p>
          </CardContent>
        </Card>

        {/* Total Views */}
        <Card className="gradient-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalViews.toLocaleString()}
            </div>
            <p className="text-xs text-green-600 flex items-center gap-1">
              <ArrowUp className="w-3 h-3" />
              {stats.last30DaysViews.toLocaleString()} last 30 days
            </p>
          </CardContent>
        </Card>

        {/* Engagement Rate */}
        <Card className="gradient-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Engagement Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.engagementRate}%</div>
            <p className="text-xs text-muted-foreground">
              Likes + Comments / Views
            </p>
          </CardContent>
        </Card>

        {/* Estimated Earnings */}
        <Card className="gradient-border bg-gradient-to-br from-green-500/10 to-emerald-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Estimated Earnings
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${stats.estimatedEarnings}
            </div>
            <p className="text-xs text-muted-foreground">All time revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Earnings Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Views Revenue</span>
                <span className="text-sm font-bold">
                  ${stats.revenueBreakdown.viewsRevenue}
                </span>
              </div>
              <Progress
                value={
                  (parseFloat(stats.revenueBreakdown.viewsRevenue) /
                    parseFloat(stats.estimatedEarnings)) *
                  100
                }
                className="h-2"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Engagement Bonus</span>
                <span className="text-sm font-bold">
                  ${stats.revenueBreakdown.engagementBonus}
                </span>
              </div>
              <Progress
                value={
                  (parseFloat(stats.revenueBreakdown.engagementBonus) /
                    parseFloat(stats.estimatedEarnings)) *
                  100
                }
                className="h-2"
              />
            </div>
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Monthly Goal</span>
                <span className="text-sm text-muted-foreground">
                  ${stats.estimatedEarnings} / $1,000
                </span>
              </div>
              <Progress value={earningsProgress} className="h-3 mt-2" />
            </div>
          </CardContent>
        </Card>

        {/* Engagement Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Total Likes</p>
                  <p className="text-xs text-muted-foreground">
                    Avg {Math.round(stats.totalLikes / stats.totalShorts)} per
                    short
                  </p>
                </div>
              </div>
              <span className="text-2xl font-bold">
                {stats.totalLikes.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Total Comments</p>
                  <p className="text-xs text-muted-foreground">
                    Avg {Math.round(stats.totalComments / stats.totalShorts)} per
                    short
                  </p>
                </div>
              </div>
              <span className="text-2xl font-bold">
                {stats.totalComments.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Avg Views</p>
                  <p className="text-xs text-muted-foreground">Per short</p>
                </div>
              </div>
              <span className="text-2xl font-bold">
                {stats.avgViewsPerShort.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tips for Better Performance */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Tips for Better Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-0.5">•</span>
              <span>
                Post consistently - aim for 2-3 shorts per week for best results
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-0.5">•</span>
              <span>
                Hook viewers in the first 3 seconds to improve watch time
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-0.5">•</span>
              <span>
                Use trending music and hashtags to increase discoverability
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-0.5">•</span>
              <span>
                Engage with comments to boost your engagement rate
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 mt-0.5">•</span>
              <span>
                Keep shorts between 15-30 seconds for optimal performance
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
