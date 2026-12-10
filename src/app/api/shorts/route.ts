import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const algorithm = searchParams.get('algorithm') || 'trending'; // trending, following, discovery
    const limit = parseInt(searchParams.get('limit') || '20');

    // Base query: only get videos marked as shorts OR videos <= 60 seconds
    let whereClause: any = {
      OR: [
        { isShort: true },
        {
          AND: [
            { duration: { lte: 60 } },
            { duration: { not: null } },
          ],
        },
      ],
    };

    // Filter by user if provided
    if (userId) {
      whereClause.userId = userId;
    }

    console.log('[Shorts API] Fetching with whereClause:', JSON.stringify(whereClause, null, 2));
    console.log('[Shorts API] Algorithm:', algorithm);

    // Determine order based on algorithm
    let orderBy: any;
    switch (algorithm) {
      case 'trending':
        // Trending: high engagement + recent
        orderBy = [
          { viewCount: 'desc' },
          { likeCount: 'desc' },
          { createdAt: 'desc' },
        ];
        break;
      case 'following':
        // Following: only from subscribed creators, sorted by recent
        if (userId) {
          const subscriptions = await prisma.subscription.findMany({
            where: { subscriberId: userId },
            select: { userId: true },
          });
          const followingIds = subscriptions.map((sub) => sub.userId);
          whereClause.userId = { in: followingIds };
        }
        orderBy = { createdAt: 'desc' };
        break;
      case 'discovery':
        // Discovery: mix of new and underrated content
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { createdAt: 'desc' };
    }

    const shorts = await prisma.video.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            isVerified: true,
            verificationTier: true,
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
            views: true,
          },
        },
      },
      orderBy,
      take: limit,
    });

    console.log('[Shorts API] ✅ Found', shorts.length, 'shorts');
    if (shorts.length > 0) {
      console.log('[Shorts API] First short:', {
        id: shorts[0].id,
        title: shorts[0].title,
        videoUrl: shorts[0].videoUrl,
        isShort: shorts[0].isShort,
        duration: shorts[0].duration,
      });
    }

    // Check if user has liked/saved each short (if userId provided)
    let enrichedShorts = shorts;
    if (userId) {
      const likes = await prisma.like.findMany({
        where: {
          userId: userId,
          videoId: { in: shorts.map((s) => s.id) },
        },
        select: { videoId: true },
      });
      const likedIds = new Set(likes.map((like) => like.videoId));

      const subscriptions = await prisma.subscription.findMany({
        where: {
          subscriberId: userId,
          userId: { in: shorts.map((s) => s.user.id) },
        },
        select: { userId: true },
      });
      const followingIds = new Set(subscriptions.map((sub) => sub.userId));

      enrichedShorts = shorts.map((short) => ({
        ...short,
        isLiked: likedIds.has(short.id),
        isSaved: false, // TODO: Implement saved shorts
        isFollowing: followingIds.has(short.user.id),
      }));
    }

    return NextResponse.json(enrichedShorts);
  } catch (error: any) {
    console.error('Shorts fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shorts' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Create a new short
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { title, description, videoUrl, userId, duration, musicCredit, isShort } = body;

    // Validate that it's a short (< 60 seconds)
    if (duration && duration > 60) {
      return NextResponse.json(
        { error: 'Shorts must be 60 seconds or less' },
        { status: 400 }
      );
    }

    const short = await prisma.video.create({
      data: {
        title,
        description,
        videoUrl,
        userId,
        duration: duration || null,
        thumbnailUrl: null, // Shorts typically don't need thumbnails
        isShort: isShort !== undefined ? isShort : true, // Default to true for shorts API
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            isVerified: true,
            verificationTier: true,
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    return NextResponse.json(short);
  } catch (error: any) {
    console.error('Short creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create short' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
