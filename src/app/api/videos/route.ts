import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const CreateVideoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  videoUrl: z.string().min(1), // Allow any string, not just URLs for demo purposes
  thumbnailUrl: z.string().optional(),
  duration: z.number().min(0).optional(),
  userId: z.string(),
  isFileUpload: z.boolean().optional(),
  isShort: z.boolean().optional(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = CreateVideoSchema.parse(body);

    const video = await prisma.video.create({
      data: validatedData,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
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
    });

    return NextResponse.json(video);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to create video' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const trending = searchParams.get('trending');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    let orderBy: any = { createdAt: 'desc' };
    
    if (trending === 'true') {
      orderBy = [
        { viewCount: 'desc' },
        { likeCount: 'desc' },
        { createdAt: 'desc' },
      ];
    }

    let whereClause = {};
    
    if (userId) {
      // First try to find user by ID, then by username
      const userById = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      });
      
      if (userById) {
        whereClause = { userId: userId };
      } else {
        // Try finding by username
        const userByUsername = await prisma.user.findUnique({
          where: { username: userId },
          select: { id: true },
        });
        
        if (userByUsername) {
          whereClause = { userId: userByUsername.id };
        } else {
          // No user found, return empty array
          return NextResponse.json([]);
        }
      }
    }

    const videos = await prisma.video.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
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
      skip,
      take: limit,
    });

    return NextResponse.json(videos);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch videos' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}