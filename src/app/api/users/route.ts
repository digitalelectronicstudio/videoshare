import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const CreateUserSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3),
  displayName: z.string().min(1),
  avatar: z.string().optional(),
  banner: z.string().optional(),
  bio: z.string().optional(),
});

const UpdateUserSchema = z.object({
  displayName: z.string().min(1).optional(),
  bio: z.string().optional(),
  location: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  avatar: z.string().optional(),
  banner: z.string().optional(),
  email: z.string().email().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).optional(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = CreateUserSchema.parse(body);

    const user = await prisma.user.create({
      data: validatedData,
      include: {
        _count: {
          select: {
            videos: true,
            subscribers: true,
            subscriptions: true,
          },
        },
      },
    });

    return NextResponse.json(user);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email or username already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    const email = searchParams.get('email');

    console.log('GET users request - username:', username, 'email:', email);

    if (username) {
      const user = await prisma.user.findUnique({
        where: { username },
        include: {
          _count: {
            select: {
              videos: true,
              subscribers: true,
              subscriptions: true,
            },
          },
        },
      });
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      return NextResponse.json(user);
    }

    if (email) {
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          _count: {
            select: {
              videos: true,
              subscribers: true,
              subscriptions: true,
            },
          },
        },
      });
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      return NextResponse.json(user);
    }

    // If no specific user requested, return the first user (for demo purposes)
    // or create one if none exists
    let users = await prisma.user.findMany({
      include: {
        _count: {
          select: {
            videos: true,
            subscribers: true,
            subscriptions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    if (!users.length) {
      console.log('No users found in GET, creating demo user...');
      // Create a demo user if none exists
      const demoUser = await prisma.user.create({
        data: {
          email: 'demo@videoshare.com',
          username: 'demouser',
          displayName: 'Demo User',
        },
        include: {
          _count: {
            select: {
              videos: true,
              subscribers: true,
              subscriptions: true,
            },
          },
        },
      });
      return NextResponse.json(demoUser);
    }

    return NextResponse.json(users[0]);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    console.log('Update request body:', body);
    
    const validatedData = UpdateUserSchema.parse(body);
    console.log('Validated data:', validatedData);
    
    // For demo purposes, we'll create a user if none exists or use the first one
    let currentUserId: string;
    
    const users = await prisma.user.findMany({ take: 1 });
    if (!users.length) {
      console.log('No users found, creating demo user...');
      // Create a demo user if none exists
      const demoUser = await prisma.user.create({
        data: {
          email: 'demo@videoshare.com',
          username: 'demouser',
          displayName: 'Demo User',
        }
      });
      currentUserId = demoUser.id;
    } else {
      currentUserId = users[0].id;
    }
    
    console.log('Using user ID:', currentUserId);
    
    // Handle password update separately
    if (validatedData.currentPassword && validatedData.newPassword) {
      // In a real app, you'd verify the current password here
      // For now, we'll just simulate password update
      delete validatedData.currentPassword;
      delete validatedData.newPassword;
      // Note: Password hashing should be implemented here
    }
    
    // Remove empty strings and convert to null for optional fields
    const updateData: any = {};
    Object.entries(validatedData).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        updateData[key] = value;
      } else if (value === '') {
        updateData[key] = null;
      }
    });
    
    const updatedUser = await prisma.user.update({
      where: { id: currentUserId },
      data: updateData,
      include: {
        _count: {
          select: {
            videos: true,
            subscribers: true,
            subscriptions: true,
          },
        },
      },
    });
    
    return NextResponse.json(updatedUser);
  } catch (error: any) {
    console.error('Update user error:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      );
    }
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid data provided' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}