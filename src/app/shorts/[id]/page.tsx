'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CommentSection } from '@/components/CommentSection';
import { VerificationBadge } from '@/components/VerificationBadge';
import { toast } from 'sonner';
import {
  Heart,
  Share2,
  Bookmark,
  ChevronLeft,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface Short {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: number | null;
  viewCount: number;
  likeCount: number;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar: string | null;
    isVerified?: boolean;
    verificationTier?: string | null;
  };
  _count: {
    comments: number;
    likes: number;
  };
  isLiked?: boolean;
  isSaved?: boolean;
  isFollowing?: boolean;
}

export default function ShortDetailPage(): JSX.Element {
  const params = useParams();
  const router = useRouter();
  const shortId = params.id as string;

  const [short, setShort] = useState<Short | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
    fetchShort();
  }, [shortId]);

  const fetchShort = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/videos/${shortId}`);
      if (response.ok) {
        const data = await response.json();
        setShort(data);
      } else {
        toast.error('Short not found');
        router.push('/shorts');
      }
    } catch (error) {
      toast.error('Failed to load short');
      router.push('/shorts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async (): Promise<void> => {
    if (!currentUser || !short) {
      toast.error('Please sign in to like shorts');
      return;
    }

    try {
      const response = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: short.id,
          userId: currentUser.id,
          isLike: !short.isLiked,
        }),
      });

      if (response.ok) {
        setShort((prev) =>
          prev
            ? {
                ...prev,
                isLiked: !prev.isLiked,
                likeCount: prev.isLiked ? prev.likeCount - 1 : prev.likeCount + 1,
              }
            : prev
        );
      }
    } catch (error) {
      toast.error('Failed to like short');
    }
  };

  const handleShare = async (): Promise<void> => {
    if (!short) return;

    const shareData = {
      title: short.title,
      text: `Check out this short by @${short.user.username}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Shared successfully!');
      } catch (error) {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (isLoading || !short) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <Play className="w-16 h-16 text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/shorts')}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Short</h1>
          <div className="w-10" />
        </div>
      </div>

      <div className="container mx-auto max-w-2xl px-4 py-8">
        {/* Video Player */}
        <div className="relative aspect-[9/16] bg-black rounded-lg overflow-hidden mb-6">
          <video
            src={short.videoUrl}
            className="w-full h-full object-cover"
            controls
            autoPlay
            loop
            muted={isMuted}
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/70"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </Button>
        </div>

        {/* Creator Info */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              className="w-12 h-12 cursor-pointer"
              onClick={() => router.push(`/user/${short.user.username}`)}
            >
              <AvatarImage src={short.user.avatar || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                {short.user.displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-1">
                <span
                  className="font-semibold cursor-pointer hover:underline"
                  onClick={() => router.push(`/user/${short.user.username}`)}
                >
                  {short.user.displayName}
                </span>
                <VerificationBadge
                  isVerified={short.user.isVerified}
                  verificationTier={short.user.verificationTier}
                  size="sm"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                @{short.user.username}
              </p>
            </div>
          </div>
          {!short.isFollowing && currentUser && (
            <Button size="sm">Follow</Button>
          )}
        </div>

        {/* Engagement Buttons */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={handleLike}
          >
            <Heart
              className={`w-4 h-4 ${
                short.isLiked ? 'fill-red-500 text-red-500' : ''
              }`}
            />
            <span>{short.likeCount}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4" />
            Share
          </Button>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Bookmark
              className={`w-4 h-4 ${short.isSaved ? 'fill-current' : ''}`}
            />
            Save
          </Button>
        </div>

        {/* Description */}
        {short.description && (
          <div className="mb-6">
            <p className="text-foreground">{short.description}</p>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground mb-8">
          <span>{short.viewCount.toLocaleString()} views</span>
          <span>{short._count.comments} comments</span>
        </div>

        {/* Comments Section */}
        <div id="comments">
          <CommentSection videoId={short.id} currentUser={currentUser} />
        </div>
      </div>
    </div>
  );
}
