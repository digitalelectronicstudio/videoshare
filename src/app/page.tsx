'use client'
import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { VideoCard } from '@/components/VideoCard';
import { VideoUploadModal } from '@/components/VideoUploadModal';
import { AuthModal } from '@/components/AuthModal';
import { CreatorDashboard } from '@/components/CreatorDashboard';
import EventBanner from '@/components/EventBanner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Video, TrendingUp, Users } from 'lucide-react';
import { seedAchievements } from '@/lib/achievements';
import { useLanguage } from '@/contexts/LanguageContext';

import { sdk } from '@farcaster/miniapp-sdk'
import { useAddMiniApp } from "@/hooks/useAddMiniApp";
import { useQuickAuth } from "@/hooks/useQuickAuth";
import { useIsInFarcaster } from "@/hooks/useIsInFarcaster";

interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
}

interface Video {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  _count: {
    comments: number;
  };
}

export default function HomePage() {
    const { addMiniApp } = useAddMiniApp();
    const isInFarcaster = useIsInFarcaster()
    useQuickAuth(isInFarcaster)
    useEffect(() => {
      const tryAddMiniApp = async () => {
        try {
          await addMiniApp()
        } catch (error) {
          console.error('Failed to add mini app:', error)
        }

      }

    

      tryAddMiniApp()
    }, [addMiniApp])
  useEffect(() => {
    const initializeFarcaster = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 100))
        
        if (document.readyState !== 'complete') {
          await new Promise(resolve => {
            if (document.readyState === 'complete') {
              resolve(void 0)
            } else {
              window.addEventListener('load', () => resolve(void 0), { once: true })
            }
          })
        }
        
        await sdk.actions.ready()
        console.log('Farcaster SDK initialized successfully - app fully loaded')
      } catch (error) {
        console.error('Failed to initialize Farcaster SDK:', error)
        setTimeout(async () => {
          try {
            await sdk.actions.ready()
            console.log('Farcaster SDK initialized on retry')
          } catch (retryError) {
            console.error('Farcaster SDK retry failed:', retryError)
          }
        }, 1000)
      }
    }

    initializeFarcaster()
  }, [])
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [trendingVideos, setTrendingVideos] = useState<Video[]>([]);
  const [subscriptionVideos, setSubscriptionVideos] = useState<Video[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    
    // Seed achievements when app loads
    seedAchievements();
    
    fetchVideos();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchSubscriptionVideos();
    }
  }, [currentUser]);

  const fetchVideos = async (): Promise<void> => {
    try {
      setLoading(true);
      
      // Fetch latest videos
      const [latestResponse, trendingResponse] = await Promise.all([
        fetch('/api/videos').catch(err => {
          console.error('Failed to fetch latest videos:', err);
          return { ok: false, json: () => Promise.resolve([]) };
        }),
        fetch('/api/videos?trending=true').catch(err => {
          console.error('Failed to fetch trending videos:', err);
          return { ok: false, json: () => Promise.resolve([]) };
        })
      ]);
      
      if (latestResponse.ok) {
        const latestData = await latestResponse.json();
        setVideos(Array.isArray(latestData) ? latestData : []);
      } else {
        setVideos([]);
      }
      
      if (trendingResponse.ok) {
        const trendingData = await trendingResponse.json();
        setTrendingVideos(Array.isArray(trendingData) ? trendingData : []);
      } else {
        setTrendingVideos([]);
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error);
      setVideos([]);
      setTrendingVideos([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptionVideos = async (): Promise<void> => {
    if (!currentUser) return;
    
    try {
      const response = await fetch(`/api/subscriptions?subscriberId=${currentUser.id}`).catch(err => {
        console.error('Failed to fetch subscriptions:', err);
        return { ok: false, json: () => Promise.resolve([]) };
      });
      
      if (response.ok) {
        const subscriptions = await response.json();
        if (Array.isArray(subscriptions) && subscriptions.length > 0) {
          const videoPromises = subscriptions.map(sub => 
            fetch(`/api/videos?userId=${sub.userId}`).catch(err => {
              console.error(`Failed to fetch videos for user ${sub.userId}:`, err);
              return { ok: false, json: () => Promise.resolve([]) };
            })
          );
          const videoResponses = await Promise.all(videoPromises);
          const allVideos: Video[] = [];
          
          for (const videoResponse of videoResponses) {
            if (videoResponse.ok) {
              const videos = await videoResponse.json();
              if (Array.isArray(videos)) {
                allVideos.push(...videos);
              }
            }
          }
          
          // Sort by creation date
          allVideos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setSubscriptionVideos(allVideos);
        } else {
          setSubscriptionVideos([]);
        }
      } else {
        setSubscriptionVideos([]);
      }
    } catch (error) {
      console.error('Failed to fetch subscription videos:', error);
      setSubscriptionVideos([]);
    }
  };

  const handleLogin = (user: User): void => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setIsAuthModalOpen(false);
    fetchSubscriptionVideos();
  };

  const handleLogout = (): void => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setSubscriptionVideos([]);
  };

  const handleVideoUploaded = (newVideo: Video): void => {
    setVideos(prev => [newVideo, ...prev]);
    fetchVideos(); // Refresh to get updated counts
  };

  const handleVideoDeleted = (deletedVideoId: string): void => {
    setVideos(prev => prev.filter(video => video.id !== deletedVideoId));
    setTrendingVideos(prev => prev.filter(video => video.id !== deletedVideoId));
    setSubscriptionVideos(prev => prev.filter(video => video.id !== deletedVideoId));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          currentUser={currentUser}
          onAuthClick={() => setIsAuthModalOpen(true)}
          onUploadClick={() => setIsUploadModalOpen(true)}
          onLogout={handleLogout}
        />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        currentUser={currentUser}
        onAuthClick={() => setIsAuthModalOpen(true)}
        onUploadClick={() => setIsUploadModalOpen(true)}
        onLogout={handleLogout}
      />
      
      <main className="container mx-auto px-4 py-8">
        {/* Creator Dashboard - Shows analytics for logged-in users */}
        {currentUser && (
          <CreatorDashboard 
            user={currentUser} 
            onUploadClick={() => setIsUploadModalOpen(true)} 
          />
        )}

        {/* Event Banner - Shows active platform events */}
        <EventBanner />

        <Tabs defaultValue="home" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="home" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              {t('header.home')}
            </TabsTrigger>
            <TabsTrigger value="trending" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              {t('header.trending')}
            </TabsTrigger>
            {currentUser && (
              <TabsTrigger value="subscriptions" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {t('header.subscriptions')}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="home" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">📺 {t('home.latestVideos')}</h2>
                <span className="text-sm text-muted-foreground">
                  {videos.length} {t('home.videos')}
                </span>
              </div>
              
              {videos.length === 0 ? (
                <Alert>
                  <Video className="h-4 w-4" />
                  <AlertDescription>
                    {t('home.noVideos')}
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {videos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      currentUserId={currentUser?.id}
                      onVideoDeleted={handleVideoDeleted}
                      showChannelInfo={true}
                    />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="trending" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">🔥 {t('home.trendingVideos')}</h2>
                <span className="text-sm text-muted-foreground">
                  {trendingVideos.length} {t('home.trendingCount')}
                </span>
              </div>
              
              {trendingVideos.length === 0 ? (
                <Alert>
                  <TrendingUp className="h-4 w-4" />
                  <AlertDescription>
                    {t('home.noTrending')}
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {trendingVideos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      currentUserId={currentUser?.id}
                      onVideoDeleted={handleVideoDeleted}
                      showChannelInfo={true}
                    />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {currentUser && (
            <TabsContent value="subscriptions" className="mt-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">📺 {t('home.subscriptions')}</h2>
                  <span className="text-sm text-muted-foreground">
                    {subscriptionVideos.length} {t('home.subscriptionCount')}
                  </span>
                </div>
                
                {subscriptionVideos.length === 0 ? (
                  <Alert>
                    <Users className="h-4 w-4" />
                    <AlertDescription>
                      {t('home.noSubscriptions')}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {subscriptionVideos.map((video) => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        currentUserId={currentUser?.id}
                        onVideoDeleted={handleVideoDeleted}
                        showChannelInfo={true}
                      />
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleLogin}
      />

      {currentUser && (
        <VideoUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUploadSuccess={handleVideoUploaded}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}