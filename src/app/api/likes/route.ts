import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const LikeSchema = z.object({
  userId: z.string(),
  videoId: z.string(),
  isLike: z.boolean(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = LikeSchema.parse(body);

    // Use upsert to handle like/dislike toggle
    const like = await prisma.like.upsert({
      where: {
        userId_videoId: {
          userId: validatedData.userId,
          videoId: validatedData.videoId,
        },
      },
      update: {
        isLike: validatedData.isLike,
      },
      create: validatedData,
    });

    // Update video like/dislike counts
    const video = await prisma.video.findUnique({
      where: { id: validatedData.videoId },
      include: { likes: true },
    });

    if (video) {
      const likeCount = video.likes.filter((l: any) => l.isLike).length;
      const dislikeCount = video.likes.filter((l: any) => !l.isLike).length;

      await prisma.video.update({
        where: { id: validatedData.videoId },
        data: {
          likeCount,
          dislikeCount,
        },
      });
    }

    return NextResponse.json(like);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to process like' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const videoId = searchParams.get('videoId');

    if (!userId || !videoId) {
      return NextResponse.json(
        { error: 'userId and videoId are required' },
        { status: 400 }
      );
    }

    await prisma.like.delete({
      where: {
        userId_videoId: {
          userId,
          videoId,
        },
      },
    });

    // Update video like/dislike counts
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: { likes: true },
    });

    if (video) {
      const likeCount = video.likes.filter((l: any) => l.isLike).length;
      const dislikeCount = video.likes.filter((l: any) => !l.isLike).length;

      await prisma.video.update({
        where: { id: videoId },
        data: {
          likeCount,
          dislikeCount,
        },
      });
    }

    return NextResponse.json({ message: 'Like removed successfully' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Like not found' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Failed to remove like' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}