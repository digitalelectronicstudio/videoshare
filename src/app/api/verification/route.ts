import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const VerificationRequestSchema = z.object({
  userId: z.string().min(1),
  requestType: z.enum(['creator', 'official', 'partner']),
  reason: z.string().min(50),
  additionalInfo: z.string().optional(),
  achievementCount: z.number().min(0),
  subscriberCount: z.number().min(0),
  videoCount: z.number().min(0),
  totalViews: z.number().min(0),
});

const AdminActionSchema = z.object({
  requestId: z.string().min(1),
  action: z.enum(['approve', 'reject', 'under_review']),
  adminNotes: z.string().optional(),
  verificationTier: z.string().optional(),
});

// GET - Fetch verification requests or user's verification status
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const isAdmin = searchParams.get('admin') === 'true';

    if (isAdmin) {
      // Admin: Get all pending verification requests
      const requests = await prisma.verificationRequest.findMany({
        where: { status: { in: ['pending', 'under_review'] } },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
              _count: {
                select: {
                  videos: true,
                  subscribers: true,
                  achievements: true,
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ requests });
    }

    if (userId) {
      // Get user's verification request status
      const request = await prisma.verificationRequest.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ request });
    }

    return NextResponse.json({ error: 'User ID required' }, { status: 400 });
  } catch (error: any) {
    console.error('Error fetching verification requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch verification requests' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Submit verification request
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = VerificationRequestSchema.parse(body);

    // Check if user already has a pending request
    const existingRequest = await prisma.verificationRequest.findFirst({
      where: {
        userId: validatedData.userId,
        status: { in: ['pending', 'under_review'] }
      }
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'You already have a pending verification request' },
        { status: 400 }
      );
    }

    // Check if user is already verified
    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId }
    });

    if (user?.isVerified) {
      return NextResponse.json(
        { error: 'Your account is already verified' },
        { status: 400 }
      );
    }

    // Validate requirements based on request type
    const requirements = {
      creator: { achievements: 5, subscribers: 100, videos: 10, totalViews: 1000 },
      official: { achievements: 3, subscribers: 500, videos: 5, totalViews: 5000 },
      partner: { achievements: 8, subscribers: 1000, videos: 25, totalViews: 10000 }
    };

    const typeRequirements = requirements[validatedData.requestType];
    
    const meetsRequirements = 
      validatedData.achievementCount >= typeRequirements.achievements &&
      validatedData.subscriberCount >= typeRequirements.subscribers &&
      validatedData.videoCount >= typeRequirements.videos &&
      validatedData.totalViews >= typeRequirements.totalViews;

    if (!meetsRequirements) {
      return NextResponse.json(
        { error: 'You do not meet the minimum requirements for this verification type' },
        { status: 400 }
      );
    }

    // Create verification request
    const verificationRequest = await prisma.verificationRequest.create({
      data: validatedData
    });

    return NextResponse.json(verificationRequest);
  } catch (error: any) {
    console.error('Error creating verification request:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create verification request' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Admin actions on verification requests
export async function PUT(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = AdminActionSchema.parse(body);

    const verificationRequest = await prisma.verificationRequest.findUnique({
      where: { id: validatedData.requestId },
      include: { user: true }
    });

    if (!verificationRequest) {
      return NextResponse.json(
        { error: 'Verification request not found' },
        { status: 404 }
      );
    }

    if (validatedData.action === 'approve') {
      // Update user as verified
      await prisma.user.update({
        where: { id: verificationRequest.userId },
        data: {
          isVerified: true,
          verificationTier: validatedData.verificationTier || verificationRequest.requestType,
          verifiedAt: new Date(),
          verificationRequestStatus: 'approved'
        }
      });

      // Update verification request
      await prisma.verificationRequest.update({
        where: { id: validatedData.requestId },
        data: {
          status: 'approved',
          adminNotes: validatedData.adminNotes,
          reviewedAt: new Date(),
          reviewedBy: 'admin' // In a real app, this would be the admin's ID
        }
      });

      return NextResponse.json({ 
        message: 'Verification request approved successfully',
        user: verificationRequest.user 
      });
    } else if (validatedData.action === 'reject') {
      // Update verification request as rejected
      await prisma.verificationRequest.update({
        where: { id: validatedData.requestId },
        data: {
          status: 'rejected',
          adminNotes: validatedData.adminNotes,
          reviewedAt: new Date(),
          reviewedBy: 'admin'
        }
      });

      // Update user verification status
      await prisma.user.update({
        where: { id: verificationRequest.userId },
        data: {
          verificationRequestStatus: 'rejected'
        }
      });

      return NextResponse.json({ 
        message: 'Verification request rejected',
        user: verificationRequest.user 
      });
    } else if (validatedData.action === 'under_review') {
      // Update verification request as under review
      await prisma.verificationRequest.update({
        where: { id: validatedData.requestId },
        data: {
          status: 'under_review',
          adminNotes: validatedData.adminNotes,
          reviewedAt: new Date(),
          reviewedBy: 'admin'
        }
      });

      return NextResponse.json({ 
        message: 'Verification request marked as under review' 
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Error updating verification request:', error);
    return NextResponse.json(
      { error: 'Failed to update verification request' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}