import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const ViewSchema = z.object({
  userId: z.string().optional(),
  videoId: z.string(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = ViewSchema.parse(body);

    // Create view record
    const view = await prisma.view.create({
      data: validatedData,
    });

    // Update video view count
    await prisma.video.update({
      where: { id: validatedData.videoId },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    return NextResponse.json(view);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to record view' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}