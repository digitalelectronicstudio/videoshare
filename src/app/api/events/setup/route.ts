import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Setup route to ensure Event table exists
export async function GET(): Promise<NextResponse> {
  try {
    console.log('[Events Setup] Checking if Event table exists...');
    
    // Try to create a test query
    const count = await prisma.event.count();
    
    console.log(`[Events Setup] ✅ Event table exists with ${count} events`);
    
    return NextResponse.json({
      success: true,
      message: `Event table exists with ${count} events`,
      tableExists: true,
      eventCount: count
    });
  } catch (error: unknown) {
    console.error('[Events Setup] ❌ Error:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Event table may not exist. Please run: npx prisma generate && npx prisma db push',
      tableExists: false,
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
