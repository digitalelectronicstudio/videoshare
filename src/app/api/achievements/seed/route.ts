import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Seed achievements data
export async function POST() {
  try {
    const achievements = [
      // Upload Milestones
      {
        key: 'first_upload',
        title: 'First Upload',
        description: 'Upload your first video to the platform',
        icon: '🎬',
        category: 'upload',
        threshold: 1,
        points: 10,
        rarity: 'common'
      },
      {
        key: 'video_creator',
        title: 'Video Creator',
        description: 'Upload 5 videos and start building your content library',
        icon: '📹',
        category: 'upload',
        threshold: 5,
        points: 25,
        rarity: 'common'
      },
      {
        key: 'content_producer',
        title: 'Content Producer',
        description: 'Upload 10 videos and establish your presence',
        icon: '🎥',
        category: 'upload',
        threshold: 10,
        points: 50,
        rarity: 'rare'
      },
      {
        key: 'video_veteran',
        title: 'Video Veteran',
        description: 'Upload 25 videos and become a seasoned creator',
        icon: '🏆',
        category: 'upload',
        threshold: 25,
        points: 100,
        rarity: 'epic'
      },
      {
        key: 'content_master',
        title: 'Content Master',
        description: 'Upload 50 videos and master the art of content creation',
        icon: '👑',
        category: 'upload',
        threshold: 50,
        points: 200,
        rarity: 'legendary'
      },
      
      // View Milestones
      {
        key: 'first_viewer',
        title: 'First Viewer',
        description: 'Get your first video view',
        icon: '👁️',
        category: 'views',
        threshold: 1,
        points: 5,
        rarity: 'common'
      },
      {
        key: 'popular',
        title: 'Popular',
        description: 'Reach 100 total views across all your videos',
        icon: '📈',
        category: 'views',
        threshold: 100,
        points: 20,
        rarity: 'common'
      },
      {
        key: 'viral_starter',
        title: 'Viral Starter',
        description: 'Reach 1,000 total views and start trending',
        icon: '🚀',
        category: 'views',
        threshold: 1000,
        points: 75,
        rarity: 'rare'
      },
      {
        key: 'trending_creator',
        title: 'Trending Creator',
        description: 'Reach 10,000 total views and become a trending creator',
        icon: '🔥',
        category: 'views',
        threshold: 10000,
        points: 150,
        rarity: 'epic'
      },
      {
        key: 'view_magnet',
        title: 'View Magnet',
        description: 'Reach 100,000 total views and attract massive audiences',
        icon: '🧲',
        category: 'views',
        threshold: 100000,
        points: 300,
        rarity: 'legendary'
      },
      
      // Subscriber Milestones
      {
        key: 'first_fan',
        title: 'First Fan',
        description: 'Get your first subscriber',
        icon: '❤️',
        category: 'subscribers',
        threshold: 1,
        points: 15,
        rarity: 'common'
      },
      {
        key: 'growing_channel',
        title: 'Growing Channel',
        description: 'Reach 10 subscribers and grow your community',
        icon: '🌱',
        category: 'subscribers',
        threshold: 10,
        points: 30,
        rarity: 'common'
      },
      {
        key: 'rising_star',
        title: 'Rising Star',
        description: 'Reach 50 subscribers and become a rising star',
        icon: '⭐',
        category: 'subscribers',
        threshold: 50,
        points: 75,
        rarity: 'rare'
      },
      {
        key: 'popular_creator',
        title: 'Popular Creator',
        description: 'Reach 100 subscribers and join the popular creators',
        icon: '🌟',
        category: 'subscribers',
        threshold: 100,
        points: 125,
        rarity: 'epic'
      },
      {
        key: 'influencer',
        title: 'Influencer',
        description: 'Reach 500 subscribers and become an influencer',
        icon: '💎',
        category: 'subscribers',
        threshold: 500,
        points: 250,
        rarity: 'epic'
      },
      {
        key: 'content_king',
        title: 'Content King',
        description: 'Reach 1,000 subscribers and rule the platform',
        icon: '👑',
        category: 'subscribers',
        threshold: 1000,
        points: 500,
        rarity: 'legendary'
      },
      
      // Engagement Milestones
      {
        key: 'first_like',
        title: 'First Like',
        description: 'Receive your first like on a video',
        icon: '👍',
        category: 'engagement',
        threshold: 1,
        points: 5,
        rarity: 'common'
      },
      {
        key: 'well_liked',
        title: 'Well Liked',
        description: 'Receive 100 total likes across all your videos',
        icon: '💝',
        category: 'engagement',
        threshold: 100,
        points: 40,
        rarity: 'rare'
      },
      {
        key: 'crowd_pleaser',
        title: 'Crowd Pleaser',
        description: 'Receive 500 total likes and please the crowd',
        icon: '🎭',
        category: 'engagement',
        threshold: 500,
        points: 100,
        rarity: 'epic'
      },
      {
        key: 'super_popular',
        title: 'Super Popular',
        description: 'Receive 1,000 total likes and become super popular',
        icon: '🌈',
        category: 'engagement',
        threshold: 1000,
        points: 200,
        rarity: 'legendary'
      }
    ];
    
    // Create achievements (ignore duplicates)
    for (const achievement of achievements) {
      await prisma.achievement.upsert({
        where: { key: achievement.key },
        update: achievement,
        create: achievement
      });
    }
    
    return NextResponse.json({ 
      message: 'Achievements seeded successfully',
      count: achievements.length 
    });
    
  } catch (error) {
    console.error('Error seeding achievements:', error);
    return NextResponse.json({ error: 'Failed to seed achievements' }, { status: 500 });
  }
}