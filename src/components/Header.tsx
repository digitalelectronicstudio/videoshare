'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/theme-toggle';
import { VideoGuideModal } from '@/components/VideoGuideModal';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { ShinyLogo } from '@/components/ShinyLogo';
import { VerificationBadge } from '@/components/VerificationBadge';
import { AdminAccessModal } from '@/components/AdminAccessModal';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Search, 
  Upload, 
  User, 
  Settings, 
  LogOut, 
  Video,
  TrendingUp,
  Users,
  Home,
  HelpCircle,
  Trophy,
  PlayCircle
} from 'lucide-react';

interface HeaderProps {
  currentUser: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    isVerified?: boolean;
    verificationTier?: string;
  } | null;
  onAuthClick: () => void;
  onUploadClick: () => void;
  onLogout: () => void;
}

export function Header({ 
  currentUser, 
  onAuthClick, 
  onUploadClick, 
  onLogout 
}: HeaderProps): JSX.Element {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [isSearchExpanded, setIsSearchExpanded] = useState<boolean>(false);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleSearch = (e: React.FormEvent): void => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search page with query
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const handleSearchFocus = (): void => {
    setIsSearchFocused(true);
    setIsSearchExpanded(true);
  };

  const handleSearchBlur = (): void => {
    // Delay to allow click events to register
    setTimeout(() => {
      setIsSearchFocused(false);
      setIsTyping(false);
      if (!searchQuery) {
        setIsSearchExpanded(false);
      }
    }, 150);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Typing indicator logic
    setIsTyping(true);
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
    
    const newTimeout = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
    
    setTypingTimeout(newTimeout);
  };

  // Admin access - long press detection on logo
  const handleLogoPress = (): void => {
    // Start progress animation
    let progress = 0;
    progressIntervalRef.current = setInterval(() => {
      progress += 5;
      setHoldProgress(progress);
    }, 100); // Update every 100ms for smooth animation

    // Set timer for 2 seconds
    holdTimerRef.current = setTimeout(() => {
      setIsAdminModalOpen(true);
      setHoldProgress(0);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    }, 2000);
  };

  const handleLogoRelease = (): void => {
    // Cancel if released before 2 seconds
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    setHoldProgress(0);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [typingTimeout]);

  // Dynamic class names for animations
  const searchContainerClasses = `search-gradient-border search-gradient-glow search-pulse ${
    isSearchFocused || searchQuery.length > 0 ? 'active' : ''
  }`;
  
  const searchInputClasses = `px-6 py-4 w-full text-lg font-medium border-r-0 rounded-r-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-14 bg-background/50 backdrop-blur-sm search-input-highlight ${
    isSearchFocused || searchQuery.length > 0 ? 'active' : ''
  } ${
    isTyping ? 'typing-gradient' : ''
  }`;
  
  const searchButtonClasses = `h-14 px-8 rounded-l-none border-l-0 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all duration-200 search-button-gradient ${
    isSearchFocused || searchQuery.length > 0 ? 'active' : ''
  }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo with Shiny Animation + Secret Admin Access */}
          <div 
            className="relative select-none cursor-pointer"
            onMouseDown={handleLogoPress}
            onMouseUp={handleLogoRelease}
            onMouseLeave={handleLogoRelease}
            onTouchStart={handleLogoPress}
            onTouchEnd={handleLogoRelease}
            onTouchCancel={handleLogoRelease}
          >
            <Link href="/">
              <ShinyLogo variant="header" />
            </Link>
            
            {/* Hold Progress Indicator */}
            {holdProgress > 0 && (
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 transition-all duration-100"
                  style={{ width: `${holdProgress}%` }}
                />
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className={`hidden md:flex items-center space-x-6 transition-all duration-300 ${
            isSearchExpanded ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0'
          }`}>
            <Link 
              href="/" 
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Home className="w-4 h-4" />
              {t('header.home')}
            </Link>
            <Link 
              href="/shorts" 
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Shorts
            </Link>
          </nav>

          {/* Search Bar - Enhanced with Zoom Animation */}
          <form onSubmit={handleSearch} className={`hidden md:flex flex-1 mx-12 transition-all duration-500 ease-out ${
            isSearchExpanded ? 'max-w-6xl scale-105' : 'max-w-4xl scale-100'
          }`}>
            <div className={`relative w-full flex transform transition-all duration-500 ${searchContainerClasses}`}>
              <Input
                ref={searchInputRef}
                type="search"
                placeholder={t('header.search.placeholder')}
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
                className={searchInputClasses}
              />
              <Button
                type="submit"
                variant="outline"
                className={searchButtonClasses}
              >
                <Search className={`w-6 h-6 text-muted-foreground transition-all duration-300 ${
                  isSearchFocused || searchQuery.length > 0 ? 'text-primary scale-110' : ''
                }`} />
              </Button>
              
              {/* Search Enhancement Indicator */}
              {(isSearchFocused || searchQuery.length > 0) && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" />
              )}
            </div>
          </form>

          {/* User Actions */}
          <div className={`flex items-center space-x-3 transition-all duration-300 ${
            isSearchExpanded ? 'opacity-0 translate-x-4 pointer-events-none md:opacity-100 md:translate-x-0 md:pointer-events-auto' : 'opacity-100 translate-x-0'
          }`}>
            {/* Help Guide Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsGuideOpen(true)}
              className="text-muted-foreground hover:text-foreground hidden md:flex"
              title={t('header.guideTitle')}
            >
              <HelpCircle className="w-4 h-4" />
              <span className="ml-2 hidden lg:inline">{t('header.guide')}</span>
            </Button>
            
            {/* Language Switch */}
            <LanguageSwitch />
            
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {currentUser ? (
              <>
                {/* Upload Button */}
                <Button
                  onClick={onUploadClick}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  size="sm"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {t('header.upload')}
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={currentUser.avatar} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {currentUser.displayName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        <div className="flex items-center gap-1">
                          <p className="font-medium text-foreground">{currentUser.displayName}</p>
                          <VerificationBadge 
                            isVerified={currentUser.isVerified}
                            verificationTier={currentUser.verificationTier}
                            size="sm"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">@{currentUser.username}</p>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/user/${currentUser.username}`} className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        {t('header.profile')}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/achievements" className="cursor-pointer">
                        <Trophy className="mr-2 h-4 w-4" />
                        {t('header.achievements')}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        {t('header.settings')}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onLogout} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      {t('header.signOut')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                onClick={onAuthClick}
                variant="outline"
              >
                {t('header.signIn')}
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation - Shows Shorts Link */}
        <div className="md:hidden flex items-center justify-around border-t border-b py-2 mb-2">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
          >
            <Home className="w-4 h-4" />
            <span className="text-sm">{t('header.home')}</span>
          </Link>
          <Link 
            href="/shorts" 
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
          >
            <PlayCircle className="w-4 h-4" />
            <span className="text-sm">Shorts</span>
          </Link>
        </div>

        {/* Mobile Search Bar - Enhanced with Gradient Animations */}
        <form onSubmit={handleSearch} className="md:hidden pb-4 px-2">
          <div className={`relative flex ${searchContainerClasses}`}>
            <Input
              type="search"
              placeholder={t('header.search.placeholder')}
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
              className={searchInputClasses.replace('px-6', 'px-5').replace('px-8', 'px-6')}
            />
            <Button
              type="submit"
              variant="outline"
              className={searchButtonClasses.replace('px-8', 'px-6')}
            >
              <Search className={`w-6 h-6 text-muted-foreground transition-all duration-300 ${
                isSearchFocused || searchQuery.length > 0 ? 'text-primary scale-110' : ''
              }`} />
            </Button>
            
            {/* Mobile Search Enhancement Indicator */}
            {(isSearchFocused || searchQuery.length > 0) && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" />
            )}
          </div>
        </form>
      </div>
      
      {/* Video Guide Modal */}
      <VideoGuideModal 
        isOpen={isGuideOpen} 
        onClose={() => setIsGuideOpen(false)} 
      />
      
      {/* Admin Access Modal */}
      <AdminAccessModal 
        isOpen={isAdminModalOpen} 
        onClose={() => setIsAdminModalOpen(false)} 
      />
    </header>
  );
}