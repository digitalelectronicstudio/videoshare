import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get creator monetization stats
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID required' },
        { status: 400 }
      );
    }

    // Get all shorts by this creator
    const shorts = await prisma.video.findMany({
      where: {
        userId: userId,
        duration: { lte: 60 }, // Only shorts
      },
      select: {
        id: true,
        viewCount: true,
        likeCount: true,
        _count: {
          select: {
            comments: true,
            views: true,
          },
        },
      },
    });

    // Calculate engagement metrics
    const totalViews = shorts.reduce((sum, short) => sum + short.viewCount, 0);
    const totalLikes = shorts.reduce((sum, short) => sum + short.likeCount, 0);
    const totalComments = shorts.reduce(
      (sum, short) => sum + short._count.comments,
      0
    );
    const totalShorts = shorts.length;

    // Calculate estimated earnings (simplified algorithm)
    // Real algorithm would be much more complex
    const viewsRevenue = totalViews * 0.002; // $0.002 per view
    const engagementBonus =
      (totalLikes * 0.01 + totalComments * 0.05) * 0.1;
    const totalEarnings = viewsRevenue + engagementBonus;

    // Get performance data for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentViews = await prisma.view.count({
      where: {
        video: {
          userId: userId,
          duration: { lte: 60 },
        },
        createdAt: { gte: thirtyDaysAgo },
      },
    });

    const stats = {
      totalShorts,
      totalViews,
      totalLikes,
      totalComments,
      estimatedEarnings: totalEarnings.toFixed(2),
      avgViewsPerShort: totalShorts > 0 ? Math.round(totalViews / totalShorts) : 0,
      engagementRate:
        totalViews > 0
          ? (((totalLikes + totalComments) / totalViews) * 100).toFixed(2)
          : '0',
      last30DaysViews: recentViews,
      revenueBreakdown: {
        viewsRevenue: viewsRevenue.toFixed(2),
        engagementBonus: engagementBonus.toFixed(2),
      },
    };

    return NextResponse.json(stats);
  } catch (error: any) {
    console.error('Monetization stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch monetization stats' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Process tip/donation
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { fromUserId, toUserId, shortId, amount, message } = body;

    // Validate amount
    if (!amount || amount < 0.5) {
      return NextResponse.json(
        { error: 'Minimum tip amount is $0.50' },
        { status: 400 }
      );
    }

    // In a real implementation, you would:
    // 1. Process payment through Stripe/PayPal
    // 2. Store transaction in database
    // 3. Update creator balance
    // 4. Send notification to creator

    // For now, just return success
    const transaction = {
      id: `tip_${Date.now()}`,
      fromUserId,
      toUserId,
      shortId,
      amount,
      message,
      status: 'completed',
      createdAt: new Date(),
    };

    return NextResponse.json({
      success: true,
      transaction,
      message: 'Tip sent successfully!',
    });
  } catch (error: any) {
    console.error('Tip processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process tip' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
