'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { VideoPlayer } from '@/components/VideoPlayer';
import { SubscriptionButton } from '@/components/SubscriptionButton';
import { CommentSection } from '@/components/CommentSection';
import { VideoCard } from '@/components/VideoCard';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Share, 
  Eye, 
  ArrowLeft,
  Loader2,
  Calendar,
  Video,
  MoreVertical,
  Trash2,
  Link as LinkIcon,
  Check
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound } from '@/contexts/SoundContext';
import { useVideo } from '@/contexts/VideoContext';
import { YouTubeBadge } from '@/components/YouTubeBadge';
import { toast } from 'sonner';
import { addToVideoHistory } from '@/lib/video-history';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';

interface VideoData {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    bio?: string;
    _count: {
      subscribers: number;
      videos: number;
    };
  };
  comments: any[];
  _count: {
    comments: number;
    likes: number;
    views: number;
  };
}

export default function WatchPage(): JSX.Element {
  const params = useParams();
  const router = useRouter();
  const videoId = params?.id as string;
  const { t } = useLanguage();
  const { playSelect, playSuccess, playError } = useSound();
  const { 
    setCurrentVideo, 
    setShowMiniPlayer, 
    setIsOnWatchPage, 
    updateVideoState,
    seekToTime,
    playCommand,
    volumeCommand,
    muteCommand
  } = useVideo();
  
  const [video, setVideo] = useState<VideoData | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userLike, setUserLike] = useState<boolean | null>(null);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSharing, setIsSharing] = useState<boolean>(false);

  const isCreator = currentUser && video && currentUser.id === video.user.id;

  // Load current user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  // Load video data
  useEffect(() => {
    if (!videoId) return;

    const loadVideoData = async (): Promise<void> => {
      try {
        setIsLoading(true);

        // Load video details and related videos in parallel
        const [videoResponse, relatedResponse] = await Promise.all([
          fetch(`/api/videos/${videoId}`),
          fetch('/api/videos?limit=8')
        ]);

        if (videoResponse.ok) {
          const videoData = await videoResponse.json();
          setVideo(videoData);
        }

        if (relatedResponse.ok) {
          const relatedData = await relatedResponse.json();
          // Filter out current video from related videos
          setRelatedVideos(relatedData.filter((v: any) => v.id !== videoId));
        }
      } catch (error) {
        console.error('Failed to load video:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideoData();
  }, [videoId]);

  // Setup video for mini player and track in history
  useEffect(() => {
    setIsOnWatchPage(true);
    
    if (video) {
      // Setup video in context for mini player
      setCurrentVideo({
        id: video.id,
        title: video.title,
        videoUrl: video.videoUrl,
        thumbnailUrl: video.thumbnailUrl,
        user: {
          displayName: video.user.displayName,
          username: video.user.username,
          avatar: video.user.avatar,
        },
        duration: video.duration || 0,
        currentTime: 0,
        isPlaying: false,
        volume: 1,
        isMuted: false,
      });
      setShowMiniPlayer(true);
      
      // Add video to watch history
      addToVideoHistory({
        id: video.id,
        title: video.title,
        videoUrl: video.videoUrl,
        thumbnailUrl: video.thumbnailUrl,
        duration: video.duration,
        user: {
          displayName: video.user.displayName,
          username: video.user.username,
          avatar: video.user.avatar,
        },
      });
    }

    return () => {
      setIsOnWatchPage(false);
    };
  }, [video, setCurrentVideo, setShowMiniPlayer, setIsOnWatchPage]);

  // Check subscription status
  useEffect(() => {
    if (!currentUser || !video) return;

    const checkSubscription = async (): Promise<void> => {
      try {
        const response = await fetch(`/api/subscriptions?subscriberId=${currentUser.id}`);
        if (response.ok) {
          const subscriptions = await response.json();
          const isSubbed = subscriptions.some((sub: any) => sub.userId === video.user.id);
          setIsSubscribed(isSubbed);
        }
      } catch (error) {
        console.error('Failed to check subscription:', error);
      }
    };

    checkSubscription();
  }, [currentUser, video]);

  const handleViewRecorded = async (): Promise<void> => {
    if (!videoId) return;

    try {
      await fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId,
          userId: currentUser?.id,
        }),
      });
      
      // Update local view count
      if (video) {
        setVideo({
          ...video,
          viewCount: video.viewCount + 1,
        });
      }
    } catch (error) {
      console.error('Failed to record view:', error);
    }
  };





  const handleLike = async (isLike: boolean): Promise<void> => {
    if (!currentUser || !video) return;

    try {
      // If clicking the same reaction, remove it
      if (userLike === isLike) {
        await fetch(`/api/likes?userId=${currentUser.id}&videoId=${video.id}`, {
          method: 'DELETE',
        });
        setUserLike(null);
      } else {
        // Add or update reaction
        await fetch('/api/likes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            videoId: video.id,
            isLike,
          }),
        });
        setUserLike(isLike);
      }

      // Refresh video data to get updated counts
      const response = await fetch(`/api/videos/${videoId}`);
      if (response.ok) {
        const updatedVideo = await response.json();
        setVideo(updatedVideo);
      }
    } catch (error) {
      console.error('Failed to update like:', error);
    }
  };

  const handleShare = async (): Promise<void> => {
    if (isSharing) return; // Prevent multiple clicks
    
    setIsSharing(true);
    await playSelect(); // PlayStation-style click sound
    
    try {
      const videoUrl = window.location.href;
      
      // Enhanced clipboard API with fallback
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(videoUrl);
      } else {
        // Fallback for older browsers or non-HTTPS
        const textArea = document.createElement('textarea');
        textArea.value = videoUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      
      // Success feedback
      await playSuccess();
      toast.success(t('share.linkCopied'), {
        description: t('share.linkCopiedDesc'),
        icon: <Check className="w-4 h-4" />,
        duration: 3000,
      });
    } catch (error) {
      console.error('Failed to copy link:', error);
      await playError();
      toast.error(t('share.copyFailed'), {
        description: t('share.copyFailedDesc'),
        duration: 5000,
      });
    } finally {
      setIsSharing(false);
    }
  };

  const handleDeleteVideo = async (): Promise<void> => {
    if (!currentUser || !video) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/videos/${video.id}?userId=${currentUser.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setShowDeleteDialog(false);
        alert('Video deleted successfully!');
        router.push('/');
      } else {
        const errorData = await response.json();
        alert(`Failed to delete video: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error deleting video:', error);
      alert('Failed to delete video. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading video...</p>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Video Not Found</h2>
          <p className="text-gray-600 mb-6">The video you're looking for doesn't exist or has been removed.</p>
          <Link href="/">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <Link href="/" className="inline-flex items-center text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Videos
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Video Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <VideoPlayer
              videoUrl={video.videoUrl}
              title={video.title}
              autoPlay={true}
              onViewRecorded={handleViewRecorded}
              onVideoStart={() => {
                setShowMiniPlayer(true);
              }}
              onTimeUpdate={(currentTime, duration) => {
                updateVideoState({ currentTime, duration });
              }}
              onPlayStateChange={(isPlaying) => {
                updateVideoState({ isPlaying });
              }}
              onVolumeChange={(volume, isMuted) => {
                updateVideoState({ volume, isMuted });
              }}
              seekTo={seekToTime || undefined}
              playCommand={playCommand || undefined}
              volumeCommand={volumeCommand || undefined}
              muteCommand={muteCommand || undefined}
              markers={[
                { time: 10, label: 'Introduction', type: 'chapter' },
                { time: 60, label: 'Main Content', type: 'chapter' },
                { time: 120, label: 'Key Features', type: 'highlight' },
                { time: 180, label: 'Important Point', type: 'highlight' },
                { time: 240, label: 'User Bookmark', type: 'bookmark' },
                { time: 300, label: 'Tutorial Section', type: 'chapter' },
                { time: 420, label: 'Advanced Tips', type: 'highlight' },
                { time: 480, label: 'Conclusion', type: 'chapter' }
              ]}
              showThumbnails={true}
            />

            {/* Video Info */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900 flex-1">{video.title}</h1>
                <YouTubeBadge videoUrl={video.videoUrl} variant="full" />
              </div>
              
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    <span>{video.viewCount.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    variant={userLike === true ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleLike(true)}
                    disabled={!currentUser}
                    className={userLike === true ? 'bg-green-600 hover:bg-green-700' : ''}
                  >
                    <ThumbsUp className="w-4 h-4 mr-2" />
                    {video.likeCount}
                  </Button>

                  <Button
                    variant={userLike === false ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleLike(false)}
                    disabled={!currentUser}
                    className={userLike === false ? 'bg-red-600 hover:bg-red-700' : ''}
                  >
                    <ThumbsDown className="w-4 h-4 mr-2" />
                    {video.dislikeCount}
                  </Button>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleShare}
                    disabled={isSharing}
                    className={`transition-all duration-200 ${isSharing 
                      ? 'bg-green-50 border-green-200 text-green-700' 
                      : 'hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700'
                    }`}
                    title={t('share.shareVideo')}
                  >
                    {isSharing ? (
                      <Check className="w-4 h-4 mr-2 animate-pulse" />
                    ) : (
                      <LinkIcon className="w-4 h-4 mr-2" />
                    )}
                    {isSharing ? t('share.linkCopied').split(' ')[0] : t('share.copyLink')}
                  </Button>

                  {/* Creator Options */}
                  {isCreator && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setShowDeleteDialog(true)}
                          className="text-red-600 hover:text-red-700 focus:text-red-700"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Video
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </div>

            {/* Creator Info */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <Link href={`/user/${video.user.username}`}>
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={video.user.avatar} />
                        <AvatarFallback className="bg-blue-100 text-blue-600">
                          {video.user.displayName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Link>
                    <div className="flex-1">
                      <Link href={`/user/${video.user.username}`}>
                        <h3 className="font-semibold text-gray-900 hover:text-blue-600">
                          {video.user.displayName}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-500">@{video.user.username}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                        <span>{video.user._count.subscribers} subscribers</span>
                        <span>{video.user._count.videos} videos</span>
                      </div>
                    </div>
                  </div>
                  
                  <SubscriptionButton
                    userId={video.user.id}
                    currentUserId={currentUser?.id || null}
                    isSubscribed={isSubscribed}
                    subscriberCount={video.user._count.subscribers}
                    onSubscriptionChange={setIsSubscribed}
                  />
                </div>

                {video.user.bio && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-gray-700">{video.user.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Video Description */}
            {video.description && (
              <Card className="bg-white">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{video.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Comments */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <CommentSection videoId={video.id} currentUser={currentUser} />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Related Videos */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Related Videos</h2>
              <Badge variant="secondary">{relatedVideos.length} videos</Badge>
            </div>

            <div className="space-y-4">
              {relatedVideos.slice(0, 6).map((relatedVideo) => (
                <div key={relatedVideo.id} className="lg:block">
                  <VideoCard video={relatedVideo} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Video</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{video?.title}"? This action cannot be undone.
              All comments, likes, and views will also be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteVideo}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete Video'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}