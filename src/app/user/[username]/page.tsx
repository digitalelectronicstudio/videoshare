'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VideoCard } from '@/components/VideoCard';
import { ProfileBanner } from '@/components/ProfileBanner';
import { VerificationBadge } from '@/components/VerificationBadge';
import { VerificationRequestModal } from '@/components/VerificationRequestModal';
import { SubscriptionButton } from '@/components/SubscriptionButton';
import { 
  Users, 
  Video, 
  Calendar, 
  MapPin, 
  Globe, 
  Settings,
  Play,
  Heart,
  Eye,
  Shield,
  Crown
} from 'lucide-react';

interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  bio?: string;
  avatar?: string;
  banner?: string;
  location?: string;
  website?: string;
  createdAt: string;
  isVerified?: boolean;
  verificationTier?: string;
  _count: {
    videos: number;
    subscribers: number;
    subscriptions: number;
  };
}

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  duration: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  _count: {
    views: number;
    likes: number;
    comments: number;
  };
}

export default function UserProfilePage(): JSX.Element {
  const params = useParams();
  const username = params?.username as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<string>('videos');

  useEffect(() => {
    const fetchCurrentUser = async (): Promise<void> => {
      try {
        const response = await fetch('/api/users');
        if (response.ok) {
          const currentUserData = await response.json();
          setCurrentUser(currentUserData);
        }
      } catch (error) {
        console.error('Error fetching current user:', error);
      }
    };

    fetchCurrentUser();
  }, []);

  const handleVideoPlay = (videoId: string): void => {
    window.open(`/watch/${videoId}`, '_blank');
  };

  const fetchUserData = async (): Promise<void> => {
    if (!username) return;
    
    try {
      setLoading(true);
      
      // Fetch user profile and videos in parallel
      const [userResponse, videosResponse] = await Promise.all([
        fetch(`/api/users?username=${username}`),
        fetch(`/api/videos?userId=${username}`)
      ]);
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        setUser(userData);
      }
      
      if (videosResponse.ok) {
        const videosData = await videosResponse.json();
        setVideos(videosData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [username]);



  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">User not found</h1>
          <p className="text-gray-600">The user you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === user.id;
  const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long'
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Profile Header with Banner */}
        <Card className="mb-8 overflow-hidden">
          <ProfileBanner 
            user={user}
            isOwnProfile={isOwnProfile}
            onEditProfile={() => window.location.href = '/settings'}
          >
            <SubscriptionButton 
              targetUserId={user.id}
              targetUsername={user.username}
            />
          </ProfileBanner>
          
          <CardContent className="pt-0 pb-6 px-6">
            <div className="space-y-4">

              {/* Stats */}
              <div className="flex flex-wrap gap-6 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Video className="w-4 h-4" />
                  <span className="font-medium">{user._count.videos}</span>
                  <span>videos</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  <span className="font-medium">{user._count.subscribers}</span>
                  <span>subscribers</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  <span className="font-medium">{user._count.subscriptions}</span>
                  <span>following</span>
                </div>
              </div>

              {/* Additional Info */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {joinDate}</span>
                </div>
                {user.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{user.location}</span>
                  </div>
                )}
                {user.website && (
                  <div className="flex items-center gap-1">
                    <Globe className="w-4 h-4" />
                    <a 
                      href={user.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="videos" className="flex items-center gap-2">
              <Play className="w-4 h-4" />
              Videos
            </TabsTrigger>
            <TabsTrigger value="liked" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Liked Videos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="videos">
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    showChannelInfo={false}
                    onPlay={handleVideoPlay}
                    currentUserId={currentUser?.id || null}
                    onVideoDeleted={fetchUserData}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {isOwnProfile ? 'No videos yet' : `${user.displayName} hasn't uploaded any videos yet`}
                    </h3>
                    <p className="text-gray-600">
                      {isOwnProfile ? 'Upload your first video to get started!' : 'Check back later for new content.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="liked">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Liked videos are private
                  </h3>
                  <p className="text-gray-600">
                    Liked videos are only visible to the user who liked them.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Verification Request Modal */}
      {isOwnProfile && currentUser && (
        <VerificationRequestModal
          isOpen={showVerificationModal}
          onClose={() => setShowVerificationModal(false)}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}