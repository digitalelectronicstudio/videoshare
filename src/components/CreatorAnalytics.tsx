'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent, 
  ChartLegend, 
  ChartLegendContent 
} from '@/components/ui/chart';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import { Eye, Heart, MessageCircle, Video, TrendingUp, TrendingDown, Minus, Calendar, BarChart3, PieChart as PieChartIcon, Activity } from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalVideos: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    averageViewsPerVideo: number;
  };
  trends: {
    viewTrend: number;
    viewTrendDirection: 'up' | 'down' | 'stable';
    recentViews: number;
    previousViews: number;
  };
  topVideo: {
    id: string;
    title: string;
    views: number;
    likes: number;
    comments: number;
  } | null;
  recentVideos: Array<{
    id: string;
    title: string;
    views: number;
    likes: number;
    comments: number;
    createdAt: string;
  }>;
  chartData: Array<{
    date: string;
    views: number;
  }>;
}

interface CreatorAnalyticsProps {
  userId: string;
  isModal?: boolean;
  onClose?: () => void;
}

export function CreatorAnalytics({ userId, isModal = false, onClose }: CreatorAnalyticsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [userId]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics?userId=${userId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      
      const data = await response.json();
      setAnalytics(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics');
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
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrendColor = (direction: string): string => {
    switch (direction) {
      case 'up': return 'text-green-600 bg-green-50 border-green-200';
      case 'down': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Enhanced chart data processing
  const processChartData = () => {
    if (!analytics) return { lineData: [], weeklyData: [], engagementData: [], topVideosData: [] };

    // Line chart data - daily views
    const lineData = analytics.chartData.map(item => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      views: item.views,
      formattedViews: formatNumber(item.views)
    }));

    // Weekly aggregated data
    const weeklyData = [];
    for (let i = 0; i < analytics.chartData.length; i += 7) {
      const weekData = analytics.chartData.slice(i, i + 7);
      const weekViews = weekData.reduce((sum, day) => sum + day.views, 0);
      const startDate = new Date(weekData[0]?.date || new Date());
      const endDate = new Date(weekData[weekData.length - 1]?.date || new Date());
      
      weeklyData.push({
        week: `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        views: weekViews,
        formattedViews: formatNumber(weekViews)
      });
    }

    // Engagement breakdown pie chart
    const engagementData = [
      { name: 'Views', value: analytics.overview.totalViews, color: '#3b82f6' },
      { name: 'Likes', value: analytics.overview.totalLikes, color: '#ef4444' },
      { name: 'Comments', value: analytics.overview.totalComments, color: '#8b5cf6' }
    ];

    // Top videos bar chart
    const topVideosData = analytics.recentVideos.slice(0, 5).map(video => ({
      title: video.title.length > 20 ? video.title.substring(0, 20) + '...' : video.title,
      views: video.views,
      likes: video.likes,
      comments: video.comments,
      formattedViews: formatNumber(video.views)
    }));

    return { lineData, weeklyData, engagementData, topVideosData };
  };

  const chartConfig = {
    views: {
      label: "Views",
      color: "hsl(var(--chart-1))",
    },
    likes: {
      label: "Likes", 
      color: "hsl(var(--chart-2))",
    },
    comments: {
      label: "Comments",
      color: "hsl(var(--chart-3))",
    },
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <h3 className="text-lg font-semibold">📊 Creator Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center text-red-600">
          <p>Error loading analytics: {error}</p>
          <Button onClick={fetchAnalytics} variant="outline" className="mt-2">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-6 text-center text-gray-600">
        <Video className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <p>Upload your first video to see analytics!</p>
      </div>
    );
  }

  const { lineData, weeklyData, engagementData, topVideosData } = processChartData();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          📊 Creator Analytics
          <Badge variant="secondary" className="ml-2">
            Last 30 Days
          </Badge>
        </h3>
        {isModal && onClose && (
          <Button onClick={onClose} variant="ghost" size="sm">
            ×
          </Button>
        )}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Videos</p>
                <p className="text-2xl font-bold">{analytics.overview.totalVideos}</p>
              </div>
              <Video className="w-8 h-8 text-blue-500" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Views</p>
                <p className="text-2xl font-bold">{formatNumber(analytics.overview.totalViews)}</p>
              </div>
              <Eye className="w-8 h-8 text-green-500" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold">{formatNumber(analytics.overview.totalLikes)}</p>
              </div>
              <Heart className="w-8 h-8 text-red-500" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Comments</p>
                <p className="text-2xl font-bold">{formatNumber(analytics.overview.totalComments)}</p>
              </div>
              <MessageCircle className="w-8 h-8 text-purple-500" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent pointer-events-none" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="engagement" className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4" />
            Engagement
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Daily Views Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                📈 Daily Views Trend (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="h-[300px]"
              >
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => formatNumber(value)}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="views" 
                    stroke="var(--color-views)" 
                    strokeWidth={3}
                    dot={{ fill: "var(--color-views)", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "var(--color-views)", strokeWidth: 2 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Trends Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">📈 View Trends (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Recent Views</p>
                  <p className="text-xl font-semibold">{analytics.trends.recentViews}</p>
                </div>
                <div className="text-right">
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-sm ${getTrendColor(analytics.trends.viewTrendDirection)}`}>
                    {getTrendIcon(analytics.trends.viewTrendDirection)}
                    {Math.abs(analytics.trends.viewTrend)}%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">vs previous week</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>This week: {analytics.trends.recentViews}</span>
                  <span>Last week: {analytics.trends.previousViews}</span>
                </div>
                <Progress 
                  value={analytics.trends.recentViews > 0 ? Math.min((analytics.trends.recentViews / Math.max(analytics.trends.recentViews, analytics.trends.previousViews)) * 100, 100) : 0} 
                  className="h-2" 
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {/* Weekly Views Area Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                📊 Weekly Views Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="h-[300px]"
              >
                <AreaChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="week" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => formatNumber(value)}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="views" 
                    stroke="var(--color-views)" 
                    strokeWidth={2}
                    fill="var(--color-views)"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Top Videos Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                🏆 Top 5 Videos Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="h-[300px]"
              >
                <BarChart data={topVideosData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    type="number"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => formatNumber(value)}
                  />
                  <YAxis 
                    type="category"
                    dataKey="title" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={120}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                  />
                  <Bar 
                    dataKey="views" 
                    fill="var(--color-views)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          {/* Engagement Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                🎯 Engagement Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="h-[300px]"
              >
                <PieChart>
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                  />
                  <Pie
                    data={engagementData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {engagementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartLegend 
                    content={<ChartLegendContent />}
                  />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Engagement Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">💡 Engagement Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Average Views per Video</p>
                  <p className="text-lg font-semibold text-blue-600">{formatNumber(analytics.overview.averageViewsPerVideo)}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Engagement Rate</p>
                  <p className="text-lg font-semibold text-green-600">
                    {analytics.overview.totalViews > 0 
                      ? `${((analytics.overview.totalLikes / analytics.overview.totalViews) * 100).toFixed(1)}%`
                      : '0%'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Top Video & Recent Videos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performing Video */}
            {analytics.topVideo && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">🏆 Top Performing Video</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h4 className="font-medium truncate">{analytics.topVideo.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {formatNumber(analytics.topVideo.views)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {formatNumber(analytics.topVideo.likes)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {analytics.topVideo.comments}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recent Videos Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">📹 Recent Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {analytics.recentVideos.slice(0, 3).map((video) => (
                    <div key={video.id} className="flex justify-between items-center">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{video.title}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(video.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {formatNumber(video.views)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {video.likes}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}