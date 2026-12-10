import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

// Achievement checking and awarding logic
export async function checkAndAwardAchievements(userId: string): Promise<string[]> {
  const newAchievements: string[] = [];
  
  try {
    // Get user's current achievements
    const existingAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true }
    });
    const existingKeys = existingAchievements.map(ua => ua.achievement.key);
    
    // Get user stats
    const userStats = await getUserStats(userId);
    
    // Define achievement rules
    const achievementRules = [
      // Upload Milestones
      { key: 'first_upload', threshold: 1, stat: userStats.videoCount },
      { key: 'video_creator', threshold: 5, stat: userStats.videoCount },
      { key: 'content_producer', threshold: 10, stat: userStats.videoCount },
      { key: 'video_veteran', threshold: 25, stat: userStats.videoCount },
      { key: 'content_master', threshold: 50, stat: userStats.videoCount },
      
      // View Milestones
      { key: 'first_viewer', threshold: 1, stat: userStats.totalViews },
      { key: 'popular', threshold: 100, stat: userStats.totalViews },
      { key: 'viral_starter', threshold: 1000, stat: userStats.totalViews },
      { key: 'trending_creator', threshold: 10000, stat: userStats.totalViews },
      { key: 'view_magnet', threshold: 100000, stat: userStats.totalViews },
      
      // Subscriber Milestones
      { key: 'first_fan', threshold: 1, stat: userStats.subscriberCount },
      { key: 'growing_channel', threshold: 10, stat: userStats.subscriberCount },
      { key: 'rising_star', threshold: 50, stat: userStats.subscriberCount },
      { key: 'popular_creator', threshold: 100, stat: userStats.subscriberCount },
      { key: 'influencer', threshold: 500, stat: userStats.subscriberCount },
      { key: 'content_king', threshold: 1000, stat: userStats.subscriberCount },
      
      // Engagement Milestones
      { key: 'first_like', threshold: 1, stat: userStats.totalLikes },
      { key: 'well_liked', threshold: 100, stat: userStats.totalLikes },
      { key: 'crowd_pleaser', threshold: 500, stat: userStats.totalLikes },
      { key: 'super_popular', threshold: 1000, stat: userStats.totalLikes },
    ];
    
    // Check each rule
    for (const rule of achievementRules) {
      if (rule.stat >= rule.threshold && !existingKeys.includes(rule.key)) {
        // Award achievement
        const achievement = await prisma.achievement.findUnique({
          where: { key: rule.key }
        });
        
        if (achievement) {
          await prisma.userAchievement.create({
            data: {
              userId,
              achievementId: achievement.id
            }
          });
          newAchievements.push(achievement.title);
        }
      }
    }
    
    return newAchievements;
  } catch (error) {
    console.error('Error checking achievements:', error);
    return [];
  }
}

async function getUserStats(userId: string) {
  const [videoCount, totalViews, subscriberCount, totalLikes] = await Promise.all([
    // Video count
    prisma.video.count({ where: { userId } }),
    
    // Total views across all videos
    prisma.view.count({
      where: { video: { userId } }
    }),
    
    // Subscriber count
    prisma.subscription.count({ where: { userId } }),
    
    // Total likes across all videos
    prisma.like.count({
      where: { 
        video: { userId },
        isLike: true
      }
    })
  ]);
  
  return { videoCount, totalViews, subscriberCount, totalLikes };
}

// GET /api/achievements - Get user's achievements
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }
    
    // Get user achievements with achievement details
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: 'desc' }
    });
    
    // Get all available achievements
    const allAchievements = await prisma.achievement.findMany({
      orderBy: [{ category: 'asc' }, { threshold: 'asc' }]
    });
    
    // Get user stats for progress calculation
    const userStats = await getUserStats(userId);
    
    // Calculate progress for locked achievements
    const achievementsWithProgress = allAchievements.map(achievement => {
      const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
      let progress = 0;
      let currentStat = 0;
      
      // Determine current stat based on achievement key
      if (achievement.key.includes('upload') || achievement.key.includes('video') || achievement.key.includes('content')) {
        currentStat = userStats.videoCount;
      } else if (achievement.key.includes('view') || achievement.key.includes('viral') || achievement.key.includes('popular')) {
        currentStat = userStats.totalViews;
      } else if (achievement.key.includes('fan') || achievement.key.includes('channel') || achievement.key.includes('star') || achievement.key.includes('creator') || achievement.key.includes('influencer') || achievement.key.includes('king')) {
        currentStat = userStats.subscriberCount;
      } else if (achievement.key.includes('like') || achievement.key.includes('crowd')) {
        currentStat = userStats.totalLikes;
      }
      
      progress = Math.min((currentStat / achievement.threshold) * 100, 100);
      
      return {
        ...achievement,
        unlocked: !!userAchievement,
        unlockedAt: userAchievement?.unlockedAt || null,
        progress: Math.round(progress),
        currentStat,
      };
    });
    
    return NextResponse.json({
      achievements: achievementsWithProgress,
      stats: userStats,
      totalPoints: userAchievements.reduce((sum, ua) => sum + ua.achievement.points, 0),
      unlockedCount: userAchievements.length,
      totalCount: allAchievements.length
    });
    
  } catch (error) {
    console.error('Error fetching achievements:', error);
    return NextResponse.json({ error: 'Failed to fetch achievements' }, { status: 500 });
  }
}

// POST /api/achievements/check - Check and award new achievements for user
export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }
    
    const newAchievements = await checkAndAwardAchievements(userId);
    
    return NextResponse.json({ 
      newAchievements,
      count: newAchievements.length 
    });
    
  } catch (error) {
    console.error('Error checking achievements:', error);
    return NextResponse.json({ error: 'Failed to check achievements' }, { status: 500 });
  }
}