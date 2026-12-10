'use client';

import type React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Settings, Camera } from 'lucide-react';

interface ProfileBannerProps {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    banner?: string;
    bio?: string;
  };
  isOwnProfile: boolean;
  onEditProfile?: () => void;
  children?: React.ReactNode;
}

export function ProfileBanner({ 
  user, 
  isOwnProfile, 
  onEditProfile, 
  children 
}: ProfileBannerProps): JSX.Element {
  const defaultBanner = `linear-gradient(135deg, 
    rgb(99, 102, 241) 0%, 
    rgb(168, 85, 247) 25%, 
    rgb(236, 72, 153) 50%, 
    rgb(239, 68, 68) 75%, 
    rgb(245, 101, 101) 100%)`;

  return (
    <div className="relative">
      {/* Banner Background */}
      <div 
        className="w-full h-48 sm:h-56 md:h-64 lg:h-72 relative overflow-hidden rounded-t-lg"
        style={{
          background: user.banner ? `url(${user.banner})` : defaultBanner,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Banner Overlay for Better Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Edit Banner Button (Own Profile Only) */}
        {isOwnProfile && (
          <Button
            onClick={onEditProfile}
            variant="secondary"
            size="sm"
            className="absolute top-4 right-4 bg-black/50 border-white/20 text-white hover:bg-black/70 backdrop-blur-sm"
          >
            <Camera className="w-4 h-4 mr-2" />
            Edit Banner
          </Button>
        )}
      </div>

      {/* Profile Info Overlay */}
      <div className="relative px-6 pb-6">
        {/* Avatar positioned to overlap banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-16 sm:-mt-20">
          <Avatar className="w-32 h-32 sm:w-40 sm:h-40 border-4 border-white shadow-xl bg-white">
            <AvatarImage src={user.avatar} />
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-4xl sm:text-5xl font-bold">
              {user.displayName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* Profile Actions */}
          <div className="flex-1 min-w-0 sm:mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 truncate">
                  {user.displayName}
                </h1>
                <p className="text-gray-600 mb-2 text-sm sm:text-base">@{user.username}</p>
                
                {user.bio && (
                  <p className="text-gray-700 text-sm sm:text-base max-w-2xl line-clamp-2 sm:line-clamp-none">
                    {user.bio}
                  </p>
                )}
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2 flex-shrink-0">
                {isOwnProfile ? (
                  <Button 
                    onClick={onEditProfile}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </Button>
                ) : (
                  children
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}