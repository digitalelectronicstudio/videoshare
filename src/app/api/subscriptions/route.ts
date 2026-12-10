import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const SubscriptionSchema = z.object({
  subscriberId: z.string(),
  userId: z.string(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = SubscriptionSchema.parse(body);

    // Prevent self-subscription
    if (validatedData.subscriberId === validatedData.userId) {
      return NextResponse.json(
        { error: 'Cannot subscribe to yourself' },
        { status: 400 }
      );
    }

    const subscription = await prisma.subscription.create({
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
      },
    });

    return NextResponse.json(subscription);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Already subscribed' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const subscriberId = searchParams.get('subscriberId');
    const userId = searchParams.get('userId');

    if (!subscriberId || !userId) {
      return NextResponse.json(
        { error: 'subscriberId and userId are required' },
        { status: 400 }
      );
    }

    await prisma.subscription.delete({
      where: {
        subscriberId_userId: {
          subscriberId,
          userId,
        },
      },
    });

    return NextResponse.json({ message: 'Unsubscribed successfully' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Failed to unsubscribe' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const subscriberId = searchParams.get('subscriberId');
    const userId = searchParams.get('userId');

    if (subscriberId) {
      // Get all subscriptions for a subscriber
      const subscriptions = await prisma.subscription.findMany({
        where: { subscriberId },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
              _count: {
                select: {
                  subscribers: true,
                  videos: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(subscriptions);
    }

    if (userId) {
      // Get all subscribers for a user
      const subscribers = await prisma.subscription.findMany({
        where: { userId },
        include: {
          subscriber: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(subscribers);
    }

    return NextResponse.json(
      { error: 'subscriberId or userId is required' },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}