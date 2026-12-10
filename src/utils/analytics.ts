// Analytics utility functions for creator dashboard

export interface VideoAnalytics {
  videoId: string;
  title: string;
  views: number;
  likes: number;
  comments: number;
  createdAt: string;
  viewsGrowth?: number;
  likesGrowth?: number;
}

export interface CreatorMetrics {
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalVideos: number;
  averageViews: number;
  engagementRate: number;
  viewTrend: number;
  growthDirection: 'up' | 'down' | 'stable';
}

/**
 * Calculate view growth percentage between two periods
 */
export function calculateGrowth(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Determine growth direction based on percentage
 */
export function getGrowthDirection(growthPercentage: number): 'up' | 'down' | 'stable' {
  if (growthPercentage > 2) return 'up';
  if (growthPercentage < -2) return 'down';
  return 'stable';
}

/**
 * Format numbers with appropriate suffixes (K, M, B)
 */
export function formatViewCount(count: number): string {
  if (count >= 1000000000) {
    return (count / 1000000000).toFixed(1) + 'B';
  }
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  }
  return count.toString();
}

/**
 * Calculate engagement rate (likes / views * 100)
 */
export function calculateEngagementRate(likes: number, views: number): number {
  if (views === 0) return 0;
  return (likes / views) * 100;
}

/**
 * Get time period labels for analytics charts
 */
export function getTimePeriodLabels(days: number): string[] {
  const labels: string[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  }
  
  return labels;
}

/**
 * Process view data for analytics charts
 */
export function processViewData(viewsData: Array<{ date: string; views: number }>) {
  return viewsData.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    views: item.views,
  }));
}

/**
 * Calculate video performance score based on views, likes, and comments
 */
export function calculatePerformanceScore(video: VideoAnalytics): number {
  const viewScore = Math.min(video.views / 1000, 50); // Max 50 points for views
  const likeScore = Math.min(video.likes / 50, 30); // Max 30 points for likes  
  const commentScore = Math.min(video.comments / 10, 20); // Max 20 points for comments
  
  return Math.round(viewScore + likeScore + commentScore);
}

/**
 * Get performance level based on score
 */
export function getPerformanceLevel(score: number): {
  level: string;
  color: string;
  description: string;
} {
  if (score >= 80) {
    return {
      level: 'Excellent',
      color: 'text-green-600',
      description: 'Outstanding performance! Your content is highly engaging.',
    };
  } else if (score >= 60) {
    return {
      level: 'Good',
      color: 'text-blue-600',
      description: 'Good performance! Your content is resonating well.',
    };
  } else if (score >= 40) {
    return {
      level: 'Average',
      color: 'text-yellow-600',
      description: 'Average performance. Consider optimizing your content.',
    };
  } else {
    return {
      level: 'Needs Improvement',
      color: 'text-red-600',
      description: 'Room for improvement. Focus on engaging content.',
    };
  }
}

/**
 * Generate analytics insights for creators
 */
export function generateInsights(metrics: CreatorMetrics): string[] {
  const insights: string[] = [];
  
  if (metrics.totalVideos === 0) {
    insights.push("🚀 Upload your first video to start tracking analytics!");
    return insights;
  }
  
  if (metrics.viewTrend > 10) {
    insights.push("📈 Your views are trending up! Keep creating consistent content.");
  } else if (metrics.viewTrend < -10) {
    insights.push("📉 Views are declining. Try experimenting with new content types.");
  }
  
  if (metrics.engagementRate > 5) {
    insights.push("💝 Great engagement rate! Your audience loves your content.");
  } else if (metrics.engagementRate < 2) {
    insights.push("💡 Try adding calls-to-action to boost engagement.");
  }
  
  if (metrics.averageViews > 1000) {
    insights.push("🎯 You're reaching a good audience size! Consider monetization options.");
  }
  
  if (metrics.totalVideos >= 10) {
    insights.push("🏆 Consistent creator! You're building a solid content library.");
  }
  
  return insights;
}