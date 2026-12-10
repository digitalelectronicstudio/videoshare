import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ADMIN_PASSWORD = '26032011';

// GET - Fetch events (all for admin, only active for public)
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const adminMode = searchParams.get('admin') === 'true';
    const password = searchParams.get('password');

    console.log('[Events API GET] Request received:', { adminMode, hasPassword: !!password });

    // First check if table exists
    try {
      await prisma.$queryRaw`SELECT 1 FROM "events" LIMIT 1`;
    } catch (tableError) {
      console.error('[Events API GET] ❌ Event table does not exist!', tableError);
      return NextResponse.json({
        success: false,
        error: 'Event table not found. Database migration needed.',
        events: [],
        count: 0
      });
    }

    const now = new Date();
    
    // Build query based on admin mode
    let whereClause: Record<string, unknown> = {};
    
    if (adminMode && password === ADMIN_PASSWORD) {
      // Admin sees ALL events
      console.log('[Events API GET] 🔓 Admin mode - fetching all events');
    } else {
      // Public sees only active, started, non-expired events
      whereClause = {
        isActive: true,
        startDate: { lte: now },
        OR: [
          { endDate: null },
          { endDate: { gte: now } }
        ]
      };
      console.log('[Events API GET] 🌍 Public mode - fetching active events only');
    }

    console.log('[Events API GET] WHERE clause:', JSON.stringify(whereClause, null, 2));

    const events = await prisma.event.findMany({
      where: whereClause,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    console.log(`[Events API GET] ✅ Fetched ${events.length} event(s)`);
    
    if (events.length > 0) {
      console.log('[Events API GET] 📋 First event details:', {
        id: events[0].id,
        title: events[0].title,
        isActive: events[0].isActive,
        startDate: events[0].startDate.toISOString(),
        endDate: events[0].endDate?.toISOString() || 'null',
        priority: events[0].priority
      });
    } else {
      console.log('[Events API GET] ℹ️ No events found matching criteria');
    }

    return NextResponse.json({
      success: true,
      events,
      count: events.length
    });
  } catch (error: unknown) {
    console.error('[Events API GET] ❌ Critical error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch events',
        details: error instanceof Error ? error.message : 'Unknown error',
        events: [],
        count: 0
      },
      { status: 500 }
    );
  }
}

// POST - Create new event (requires password)
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { password, title, description, imageUrl, link, startDate, endDate, priority } = body;

    // Verify admin password
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: 'Title and description are required' },
        { status: 400 }
      );
    }

    const eventData = {
      title,
      description,
      imageUrl: imageUrl || null,
      link: link || null,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate && endDate !== '' ? new Date(endDate) : null,
      priority: priority || 0,
      isActive: body.isActive !== undefined ? body.isActive : true
    };

    console.log('[Events API POST] Creating event with data:', eventData);

    const event = await prisma.event.create({
      data: eventData
    });

    console.log('[Events API POST] ✅ Event created successfully:', { 
      id: event.id, 
      title: event.title, 
      isActive: event.isActive,
      startDate: event.startDate,
      endDate: event.endDate
    });

    return NextResponse.json({
      success: true,
      event
    });
  } catch (error: unknown) {
    console.error('Error creating event:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to create event',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PUT - Update event (requires password)
export async function PUT(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { password, id, title, description, imageUrl, link, startDate, endDate, priority, isActive } = body;

    // Verify admin password
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Validate required fields
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Event ID is required' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl || null;
    if (link !== undefined) updateData.link = link || null;
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = endDate && endDate !== '' ? new Date(endDate) : null;
    if (priority !== undefined) updateData.priority = priority;
    if (isActive !== undefined) updateData.isActive = isActive;

    const event = await prisma.event.update({
      where: { id },
      data: updateData
    });

    console.log('[Events API] Updated event:', { id: event.id, title: event.title, isActive: event.isActive });

    return NextResponse.json({
      success: true,
      event
    });
  } catch (error: unknown) {
    console.error('Error updating event:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update event',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete event (requires password)
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const password = searchParams.get('password');
    const id = searchParams.get('id');

    // Verify admin password
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Validate required fields
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Event ID is required' },
        { status: 400 }
      );
    }

    await prisma.event.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error: unknown) {
    console.error('Error deleting event:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to delete event',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
