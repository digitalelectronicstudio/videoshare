import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const prisma = new PrismaClient();

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    
    // Extract form fields
    const videoFile = formData.get('videoFile') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const thumbnailUrl = formData.get('thumbnailUrl') as string;
    const duration = parseInt(formData.get('duration') as string);
    const userId = formData.get('userId') as string;
    const isFileUpload = formData.get('isFileUpload') === 'true';
    const isShort = formData.get('isShort') === 'true';

    // Validate required fields
    if (!videoFile || !title || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: videoFile, title, or userId' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!videoFile.type.startsWith('video/')) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a video file.' },
        { status: 400 }
      );
    }

    // Validate file size (100MB limit for regular, 50MB for shorts)
    const maxSize = isShort ? 50 * 1024 * 1024 : 100 * 1024 * 1024;
    if (videoFile.size > maxSize) {
      return NextResponse.json(
        { error: `File size must be less than ${isShort ? '50MB for Shorts' : '100MB'}` },
        { status: 400 }
      );
    }

    // Validate shorts duration (max 60 seconds)
    if (isShort && duration > 60) {
      return NextResponse.json(
        { error: 'Shorts must be 60 seconds or less' },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'videos');
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (error) {
      // Directory might already exist, that's okay
    }

    // Generate unique filename
    const timestamp = Date.now();
    const originalName = videoFile.name.replace(/[^a-zA-Z0-9.-]/g, '_'); // Sanitize filename
    const fileName = `${timestamp}_${originalName}`;
    const filePath = join(uploadDir, fileName);

    // Save file to disk
    const bytes = await videoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Create video URL (accessible via /uploads/videos/filename)
    const videoUrl = `/uploads/videos/${fileName}`;

    // Save video metadata to database
    const video = await prisma.video.create({
      data: {
        title,
        description: description || '',
        videoUrl,
        thumbnailUrl: thumbnailUrl || '',
        duration: duration || 0,
        userId,
        isFileUpload,
        isShort,
        // Add some metadata about the file
        fileSize: videoFile.size,
        originalFileName: videoFile.name,
        mimeType: videoFile.type,
      },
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

    return NextResponse.json({
      success: true,
      message: 'Video uploaded successfully',
      video,
    });

  } catch (error: any) {
    console.error('Video upload error:', error);
    
    // Handle specific database errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A video with this title already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to upload video. Please try again.' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}