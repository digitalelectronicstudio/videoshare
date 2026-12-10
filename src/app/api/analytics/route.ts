import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user's videos with analytics
    const videos = await prisma.video.findMany({
      where: { userId },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            views: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get daily view data for trend analysis
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const viewsData = await prisma.view.findMany({
      where: {
        video: {
          userId: userId,
        },
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      include: {
        video: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate analytics
    const totalVideos = videos.length;
    const totalViews = videos.reduce((sum, video) => sum + video.viewCount, 0);
    const totalLikes = videos.reduce((sum, video) => sum + video.likeCount, 0);
    const totalComments = videos.reduce((sum, video) => sum + video._count.comments, 0);

    // Calculate view trends (last 7 days vs previous 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const recentViews = viewsData.filter(view => 
      view.createdAt >= sevenDaysAgo
    ).length;

    const previousViews = viewsData.filter(view => 
      view.createdAt >= fourteenDaysAgo && view.createdAt < sevenDaysAgo
    ).length;

    const viewTrend = previousViews > 0 
      ? ((recentViews - previousViews) / previousViews) * 100 
      : recentViews > 0 ? 100 : 0;

    // Get top performing video
    const topVideo = videos.reduce((top, current) => 
      current.viewCount > (top?.viewCount || 0) ? current : top, 
      videos[0] || null
    );

    // Calculate daily view breakdown for charts
    const dailyViews = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayViews = viewsData.filter(view => 
        view.createdAt.toISOString().split('T')[0] === dateStr
      ).length;
      
      dailyViews.push({
        date: dateStr,
        views: dayViews,
      });
    }

    const analytics = {
      overview: {
        totalVideos,
        totalViews,
        totalLikes,
        totalComments,
        averageViewsPerVideo: totalVideos > 0 ? Math.round(totalViews / totalVideos) : 0,
      },
      trends: {
        viewTrend: Math.round(viewTrend * 100) / 100,
        viewTrendDirection: viewTrend > 0 ? 'up' : viewTrend < 0 ? 'down' : 'stable',
        recentViews,
        previousViews,
      },
      topVideo: topVideo ? {
        id: topVideo.id,
        title: topVideo.title,
        views: topVideo.viewCount,
        likes: topVideo.likeCount,
        comments: topVideo._count.comments,
      } : null,
      recentVideos: videos.slice(0, 5).map(video => ({
        id: video.id,
        title: video.title,
        views: video.viewCount,
        likes: video.likeCount,
        comments: video._count.comments,
        createdAt: video.createdAt,
      })),
      chartData: dailyViews,
    };

    return NextResponse.json(analytics);
  } catch (error: any) {
    console.error('Analytics fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}