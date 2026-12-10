import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST - Setup verification system with F developer account and sample data
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    console.log('Setting up verification system...');

    // First, set up the F developer account
    let fDeveloper = await prisma.user.findUnique({
      where: { username: 'fdeveloper' }
    });

    if (!fDeveloper) {
      console.log('Creating F developer account...');
      fDeveloper = await prisma.user.create({
        data: {
          email: 'fdeveloper@videoshare.com',
          username: 'fdeveloper',
          displayName: 'F Developer',
          bio: '🛠️ Official VideoShare platform developer and creator. Building the future of video sharing! Get verified by achieving milestones and applying through your profile.',
          avatar: '/api/placeholder/128/128?text=F', // Placeholder avatar
          banner: '/api/placeholder/1200/300?text=Official+Developer', // Placeholder banner
          isVerified: true,
          verificationTier: 'developer',
          verifiedAt: new Date(),
          verificationRequestStatus: 'approved',
          website: 'https://videoshare.com',
          location: 'Global'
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

      console.log('F developer account created successfully');

      // Create a welcome video about verification
      try {
        const verificationVideo = await prisma.video.create({
          data: {
            title: '🏆 How to Get Verified on VideoShare - Complete Guide',
            description: `Want that coveted verification badge? Here's your complete guide to getting verified on VideoShare! 

🎯 **Verification Tiers Available:**
• **Verified Creator** ⭐ - For content creators with consistent engagement
• **Official Account** ✅ - For brands, organizations, and public figures  
• **Partner Account** 💼 - For official VideoShare partners and collaborators
• **Developer** 🛠️ - For platform developers and official team members

📋 **How to Apply:**
1. Build your profile with quality content
2. Unlock achievements by being active
3. Gain subscribers and video views
4. Visit your profile and click "Get Verified"
5. Choose your verification tier
6. Fill out the application with your achievements

🏅 **Requirements Vary by Tier:**
**Creator**: 5 achievements, 100 subscribers, 10 videos, 1K views
**Official**: 3 achievements, 500 subscribers, 5 videos, 5K views  
**Partner**: 8 achievements, 1K subscribers, 25 videos, 10K views

💡 **Pro Tips:**
• Upload consistently to gain views
• Engage with the community
• Complete achievement challenges
• Provide detailed verification reasons
• Be authentic - fake applications are rejected

🚀 **Benefits of Verification:**
• Verification badge next to your name
• Increased credibility and trust
• Stand out in search results
• Access to creator features (coming soon)
• Priority support

Ready to get verified? Start building your presence today!

#Verification #VideoShare #Creator #GetVerified #Achievement`,
            videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            thumbnailUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
            duration: 653, // 10:53
            viewCount: 5000,
            likeCount: 450,
            userId: fDeveloper.id,
            isFileUpload: false
          }
        });

        console.log('Created verification guide video');
      } catch (videoError) {
        console.log('Note: Could not create verification video:', videoError);
      }

      // Create some sample achievements for the developer
      try {
        const achievements = await prisma.achievement.findMany({ take: 15 });

        if (achievements.length > 0) {
          const userAchievements = achievements.map(achievement => ({
            userId: fDeveloper.id,
            achievementId: achievement.id,
            unlockedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random dates in last 30 days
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
    } else {
      console.log('F developer account already exists');
      
      // Update existing developer account to be verified
      if (!fDeveloper.isVerified) {
        await prisma.user.update({
          where: { id: fDeveloper.id },
          data: {
            isVerified: true,
            verificationTier: 'developer',
            verifiedAt: new Date(),
            verificationRequestStatus: 'approved'
          }
        });
        console.log('Updated F developer account to be verified');
      }
    }

    // Create some sample users with different verification statuses for testing
    const sampleUsers = [
      {
        email: 'creator@example.com',
        username: 'veritedcreator',
        displayName: 'Verified Creator',
        bio: '🎬 Content creator specializing in tech reviews and tutorials. Passionate about sharing knowledge!',
        isVerified: true,
        verificationTier: 'creator',
        verifiedAt: new Date(),
        verificationRequestStatus: 'approved'
      },
      {
        email: 'brand@example.com',
        username: 'officialbrand',
        displayName: 'Official Brand',
        bio: '🏢 Official account for TechCorp. Latest product updates, news, and customer support.',
        isVerified: true,
        verificationTier: 'official',
        verifiedAt: new Date(),
        verificationRequestStatus: 'approved'
      },
      {
        email: 'partner@example.com',
        username: 'partneraccount',
        displayName: 'Partner Account',
        bio: '🤝 Official VideoShare partner. Helping creators succeed with exclusive tools and insights.',
        isVerified: true,
        verificationTier: 'partner',
        verifiedAt: new Date(),
        verificationRequestStatus: 'approved'
      }
    ];

    let createdUsers = 0;
    for (const userData of sampleUsers) {
      try {
        const existingUser = await prisma.user.findUnique({
          where: { username: userData.username }
        });

        if (!existingUser) {
          await prisma.user.create({ data: userData });
          createdUsers++;
        }
      } catch (error) {
        console.log(`User ${userData.username} may already exist, skipping...`);
      }
    }

    if (createdUsers > 0) {
      console.log(`Created ${createdUsers} sample verified users`);
    }

    return NextResponse.json({
      message: 'Verification system setup completed successfully',
      fDeveloper,
      createdUsers,
      note: 'The F developer account is now set up as verified, and sample verified users have been created for testing'
    });
  } catch (error: any) {
    console.error('Error setting up verification system:', error);
    return NextResponse.json(
      { error: 'Failed to setup verification system' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}