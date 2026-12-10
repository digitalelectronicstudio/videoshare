import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST - Create the official F developer account
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    console.log('Setting up F developer account...');

    // Check if F developer account already exists
    const existingDeveloper = await prisma.user.findUnique({
      where: { username: 'fdeveloper' }
    });

    if (existingDeveloper) {
      console.log('F developer account already exists');
      return NextResponse.json({
        message: 'F developer account already exists',
        user: existingDeveloper
      });
    }

    // Create the F developer account as verified
    const fDeveloper = await prisma.user.create({
      data: {
        email: 'fdeveloper@videoshare.com',
        username: 'fdeveloper',
        displayName: 'F Developer',
        bio: '🛠️ Official VideoShare platform developer and creator. Building the future of video sharing!',
        avatar: '/api/placeholder/128/128?text=F', // Placeholder avatar
        banner: '/api/placeholder/1200/300?text=Official+Developer', // Placeholder banner
        isVerified: true,
        verificationTier: 'developer',
        verifiedAt: new Date(),
        verificationRequestStatus: 'approved',
        website: 'https://videoshare.com'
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

    console.log('F developer account created successfully:', fDeveloper);

    // Create some sample achievement records for the developer
    try {
      // Get available achievements
      const achievements = await prisma.achievement.findMany({
        take: 10 // Give developer multiple achievements
      });

      if (achievements.length > 0) {
        const userAchievements = achievements.map(achievement => ({
          userId: fDeveloper.id,
          achievementId: achievement.id,
          unlockedAt: new Date()
        }));

        await prisma.userAchievement.createMany({
          data: userAchievements,
          skipDuplicates: true
        });

        console.log('Added achievements to F developer account');
      }
    } catch (achievementError) {
      console.log('Note: Could not add achievements (may not be seeded yet)');
    }

    // Create a welcome video from the developer
    try {
      const welcomeVideo = await prisma.video.create({
        data: {
          title: '🎉 Welcome to VideoShare - Platform Introduction',
          description: `Welcome to VideoShare, the ultimate video sharing platform! 

I'm F Developer, the creator of this amazing platform. Here's what you can expect:

✨ Features:
• Upload and share your videos with the world
• Professional timeline controls with chapter markers
• Achievement system to unlock rewards
• Account verification for creators and brands
• Multi-language support (English, Indonesian, German)
• Dark/Light theme customization
• Advanced analytics for content creators
• Mobile-responsive design

🏆 Get Verified:
Build your presence by uploading videos, gaining subscribers, and unlocking achievements. Once you meet the requirements, you can apply for account verification!

🚀 Start Creating:
Upload your first video, customize your profile, and join our growing community of creators.

Thank you for being part of VideoShare's journey!

#VideoShare #Welcome #Platform #Developer`,
          videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          thumbnailUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
          duration: 596, // 9:56
          viewCount: 1000,
          likeCount: 150,
          userId: fDeveloper.id,
          isFileUpload: false
        }
      });

      console.log('Created welcome video from F developer');
    } catch (videoError) {
      console.log('Note: Could not create welcome video:', videoError);
    }

    return NextResponse.json({
      message: 'F developer account created successfully',
      user: fDeveloper,
      note: 'The official VideoShare developer account is now set up and verified'
    });
  } catch (error: any) {
    console.error('Error setting up F developer account:', error);
    return NextResponse.json(
      { error: 'Failed to set up F developer account' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}