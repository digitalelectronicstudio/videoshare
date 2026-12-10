'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { 
  User, 
  Bell, 
  Shield, 
  Eye, 
  Trash2, 
  Save,
  Upload,
  Globe,
  Lock,
  Mail,
  Key,
  AlertTriangle,
  Info,
  Code,
  Heart,
  Star,
  Zap,
  Volume2
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { SoundSettings } from '@/components/SoundSettings';
import { LanguageSwitch } from '@/components/LanguageSwitch';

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
}

interface NotificationSettings {
  emailNotifications: boolean;
  newSubscriber: boolean;
  newComment: boolean;
  newLike: boolean;
  videoProcessed: boolean;
}

interface PrivacySettings {
  profileVisible: boolean;
  subscriptionsVisible: boolean;
  likesVisible: boolean;
}

export default function SettingsPage(): JSX.Element {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('profile');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    bio: '',
    location: '',
    website: '',
    avatar: '',
    banner: ''
  });

  const [accountForm, setAccountForm] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    newSubscriber: true,
    newComment: true,
    newLike: false,
    videoProcessed: true
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>({
    profileVisible: true,
    subscriptionsVisible: true,
    likesVisible: false
  });

  useEffect(() => {
    const fetchUser = async (): Promise<void> => {
      try {
        const response = await fetch('/api/users');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          setProfileForm({
            displayName: userData.displayName || '',
            bio: userData.bio || '',
            location: userData.location || '',
            website: userData.website || '',
            avatar: userData.avatar || '',
            banner: userData.banner || ''
          });
          setAccountForm(prev => ({
            ...prev,
            email: userData.email || ''
          }));
          
          // Notify user about loaded profile data
          if (userData.avatar || userData.banner) {
            const hasAvatar = userData.avatar ? 'profile picture' : '';
            const hasBanner = userData.banner ? 'banner' : '';
            const items = [hasAvatar, hasBanner].filter(Boolean);
            
            if (items.length > 0) {
              toast.success(
                `Profile loaded with your saved ${items.join(' and ')}!`, 
                {
                  description: 'Your previous profile images are ready to edit.',
                  duration: 4000,
                }
              );
            }
          }
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        setMessage({ type: 'error', text: 'Failed to load user data' });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const showMessage = (type: 'success' | 'error', text: string): void => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleProfileUpdate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);

    try {
      console.log('Submitting profile update with data:', {
        displayName: profileForm.displayName,
        bio: profileForm.bio,
        location: profileForm.location,
        website: profileForm.website,
        avatar: profileForm.avatar,
        banner: profileForm.banner
      });

      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: profileForm.displayName,
          bio: profileForm.bio,
          location: profileForm.location,
          website: profileForm.website,
          avatar: profileForm.avatar,
          banner: profileForm.banner
        })
      });

      console.log('Profile update response status:', response.status);

      if (response.ok) {
        const updatedUser = await response.json();
        console.log('Profile updated successfully:', updatedUser);
        setUser(updatedUser);
        
        // Show success toast
        toast.success('Profile updated successfully!', {
          description: 'Your profile changes have been saved.',
          duration: 3000,
        });
        
        showMessage('success', 'Profile updated successfully!');
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Profile update failed:', errorData);
        
        // Show error toast
        toast.error('Failed to update profile', {
          description: errorData.error || 'An unexpected error occurred.',
          duration: 4000,
        });
        
        showMessage('error', `Failed to update profile: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showMessage('error', `Failed to update profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    
    if (accountForm.newPassword !== accountForm.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }

    if (accountForm.newPassword.length < 6) {
      showMessage('error', 'Password must be at least 6 characters long');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: accountForm.currentPassword,
          newPassword: accountForm.newPassword
        })
      });

      if (response.ok) {
        setAccountForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        showMessage('success', 'Password updated successfully!');
      } else {
        const errorData = await response.json();
        showMessage('error', errorData.error || 'Failed to update password');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      showMessage('error', 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you'd upload to a service like Cloudinary or AWS S3
      // For now, we'll just show a placeholder
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setProfileForm(prev => ({ ...prev, avatar: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you'd upload to a service like Cloudinary or AWS S3
      // For now, we'll just show a placeholder
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setProfileForm(prev => ({ ...prev, banner: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBanner = (): void => {
    setProfileForm(prev => ({ ...prev, banner: '' }));
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading settings...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">Please sign in to access settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

          {message && (
            <Alert className={`mb-6 ${message.type === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className={message.type === 'error' ? 'text-red-800' : 'text-green-800'}>
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="account" className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                Account
              </TabsTrigger>
              <TabsTrigger value="language" className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Language
              </TabsTrigger>
              <TabsTrigger value="sound" className="flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Sound
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="privacy" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Privacy
              </TabsTrigger>
              <TabsTrigger value="about" className="flex items-center gap-2">
                <Info className="w-4 h-4" />
                About
              </TabsTrigger>
            </TabsList>

            {/* Profile Settings */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    {/* Banner */}
                    <div className="space-y-4">
                      <Label>{t('settings.changeBanner')}</Label>
                      
                      {/* Banner Preview */}
                      <div className="relative">
                        <div 
                          className="w-full h-32 sm:h-40 rounded-lg border-2 border-dashed border-gray-300 relative overflow-hidden bg-gray-50"
                          style={{
                            background: profileForm.banner 
                              ? `url(${profileForm.banner})` 
                              : 'linear-gradient(135deg, rgb(99, 102, 241) 0%, rgb(168, 85, 247) 25%, rgb(236, 72, 153) 50%, rgb(239, 68, 68) 75%, rgb(245, 101, 101) 100%)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                          }}
                        >
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-white/80 text-sm mb-2">
                                {profileForm.banner ? 'Current Banner' : 'Default Banner'}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Banner Loaded Indicator */}
                        {profileForm.banner && (
                          <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1 text-xs flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            <span className="hidden sm:inline">Saved</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Banner Controls */}
                      <div className="flex gap-2">
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => bannerInputRef.current?.click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {profileForm.banner ? 'Change Banner' : t('settings.bannerUpload')}
                        </Button>
                        {profileForm.banner && (
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={handleRemoveBanner}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t('settings.removeBanner')}
                          </Button>
                        )}
                        <input
                          ref={bannerInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleBannerUpload}
                          className="hidden"
                        />
                      </div>
                      
                      <div className="text-sm space-y-1">
                        <p className="text-gray-600">
                          {t('settings.bannerInfo')}
                        </p>
                        {profileForm.banner && (
                          <p className="text-green-600 flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            Current banner loaded and saved
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Avatar */}
                    <div className="space-y-4">
                      <Label>Profile Picture</Label>
                      
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <Avatar className="w-24 h-24 ring-2 ring-gray-200">
                            <AvatarImage src={profileForm.avatar} />
                            <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">
                              {profileForm.displayName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          {profileForm.avatar && (
                            <div className="absolute -bottom-2 -right-2 bg-green-500 text-white rounded-full p-1">
                              <Eye className="w-3 h-3" />
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <Button 
                              type="button" 
                              variant="outline"
                              onClick={() => avatarInputRef.current?.click()}
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              {profileForm.avatar ? 'Change Avatar' : 'Upload Avatar'}
                            </Button>
                            {profileForm.avatar && (
                              <Button 
                                type="button" 
                                variant="outline"
                                onClick={() => setProfileForm(prev => ({ ...prev, avatar: '' }))}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Remove
                              </Button>
                            )}
                          </div>
                          
                          <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                          
                          <div className="text-sm">
                            <p className="text-gray-600">JPG, PNG, or GIF. Max size 5MB.</p>
                            {profileForm.avatar && (
                              <p className="text-green-600 flex items-center gap-1 mt-1">
                                <Eye className="w-3 h-3" />
                                Current profile picture loaded
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input
                          id="displayName"
                          value={profileForm.displayName}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, displayName: e.target.value }))}
                          placeholder="Your display name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={profileForm.location}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="Your location"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={profileForm.website}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, website: e.target.value }))}
                        placeholder="https://your-website.com"
                        type="url"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                        placeholder="Tell us about yourself..."
                        rows={4}
                        maxLength={500}
                      />
                      <p className="text-sm text-gray-600">
                        {profileForm.bio.length}/500 characters
                      </p>
                    </div>

                    <Button type="submit" disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Language Settings */}
            <TabsContent value="language">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Language & Region
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Interface Language</h4>
                    <p className="text-sm text-gray-600">
                      Choose your preferred language for the VideoShare interface
                    </p>
                    
                    <div className="bg-muted/50 rounded-lg p-6">
                      <div className="flex items-center justify-center">
                        <LanguageSwitch />
                      </div>
                      <p className="text-center text-sm text-muted-foreground mt-4">
                        Language changes are applied immediately across the platform
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">Available Languages</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3 p-4 border rounded-lg">
                        <div className="text-2xl">🇺🇸</div>
                        <div>
                          <p className="font-medium">English</p>
                          <p className="text-sm text-muted-foreground">Default</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 p-4 border rounded-lg">
                        <div className="text-2xl">🇮🇩</div>
                        <div>
                          <p className="font-medium">Bahasa Indonesia</p>
                          <p className="text-sm text-muted-foreground">Indonesian</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 p-4 border rounded-lg">
                        <div className="text-2xl">🇩🇪</div>
                        <div>
                          <p className="font-medium">Deutsch</p>
                          <p className="text-sm text-muted-foreground">German</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">Regional Settings</h4>
                    <p className="text-sm text-gray-600">
                      These settings affect date, time, and number formatting
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dateFormat">Date Format</Label>
                        <Input
                          id="dateFormat"
                          value="MM/DD/YYYY"
                          disabled
                          className="bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">
                          Automatically set based on language
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="timeFormat">Time Format</Label>
                        <Input
                          id="timeFormat"
                          value="12-hour"
                          disabled
                          className="bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">
                          Automatically set based on language
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-900 dark:text-blue-100">
                          Language Preferences
                        </p>
                        <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                          Your language preference is saved automatically and will be remembered 
                          across all your devices when you sign in.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Sound Settings Tab */}
            <TabsContent value="sound">
              <SoundSettings />
            </TabsContent>

            {/* Account Settings */}
            <TabsContent value="account">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <div className="flex items-center gap-2">
                        <Input value={user.username} disabled />
                        <Badge variant="secondary">Cannot be changed</Badge>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={accountForm.email}
                        onChange={(e) => setAccountForm(prev => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePasswordUpdate} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <Input
                          id="currentPassword"
                          type="password"
                          value={accountForm.currentPassword}
                          onChange={(e) => setAccountForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          value={accountForm.newPassword}
                          onChange={(e) => setAccountForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={accountForm.confirmPassword}
                          onChange={(e) => setAccountForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        />
                      </div>

                      <Button type="submit" disabled={saving}>
                        <Save className="w-4 h-4 mr-2" />
                        {saving ? 'Updating...' : 'Update Password'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Notification Settings */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-gray-600">
                        Receive notifications via email
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, emailNotifications: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">Activity Notifications</h4>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>New Subscribers</Label>
                        <p className="text-sm text-gray-600">
                          When someone subscribes to your channel
                        </p>
                      </div>
                      <Switch
                        checked={notifications.newSubscriber}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, newSubscriber: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>New Comments</Label>
                        <p className="text-sm text-gray-600">
                          When someone comments on your videos
                        </p>
                      </div>
                      <Switch
                        checked={notifications.newComment}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, newComment: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>New Likes</Label>
                        <p className="text-sm text-gray-600">
                          When someone likes your videos
                        </p>
                      </div>
                      <Switch
                        checked={notifications.newLike}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, newLike: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Video Processing</Label>
                        <p className="text-sm text-gray-600">
                          When your uploaded videos are ready
                        </p>
                      </div>
                      <Switch
                        checked={notifications.videoProcessed}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, videoProcessed: checked }))
                        }
                      />
                    </div>
                  </div>

                  <Button>
                    <Save className="w-4 h-4 mr-2" />
                    Save Notification Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Privacy Settings */}
            <TabsContent value="privacy">
              <Card>
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Public Profile</Label>
                      <p className="text-sm text-gray-600">
                        Allow others to view your profile
                      </p>
                    </div>
                    <Switch
                      checked={privacy.profileVisible}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, profileVisible: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Show Subscriptions</Label>
                      <p className="text-sm text-gray-600">
                        Display your subscriptions publicly
                      </p>
                    </div>
                    <Switch
                      checked={privacy.subscriptionsVisible}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, subscriptionsVisible: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label>Show Liked Videos</Label>
                      <p className="text-sm text-gray-600">
                        Display your liked videos publicly
                      </p>
                    </div>
                    <Switch
                      checked={privacy.likesVisible}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, likesVisible: checked }))
                      }
                    />
                  </div>

                  <Button>
                    <Save className="w-4 h-4 mr-2" />
                    Save Privacy Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* About Section */}
            <TabsContent value="about">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Info className="w-5 h-5" />
                      About VideoShare
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center py-8">
                      <div className="text-6xl mb-4">🎬</div>
                      <h2 className="text-2xl font-bold mb-2">VideoShare</h2>
                      <p className="text-muted-foreground mb-4">
                        Professional Video Social Platform
                      </p>
                      <Badge variant="secondary" className="text-sm">
                        Version 1.0.0
                      </Badge>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Heart className="w-5 h-5 text-red-500" />
                        Created by F Developer
                      </h3>
                      
                      <div className="bg-muted/50 rounded-lg p-6 space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            F
                          </div>
                          <div>
                            <p className="font-semibold text-lg">F Developer</p>
                            <p className="text-muted-foreground">Platform Creator & Lead Developer</p>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          VideoShare is crafted with passion and attention to detail by F Developer. 
                          This platform represents a commitment to providing users with a professional, 
                          feature-rich video sharing experience that rivals industry leaders.
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        Platform Features
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h4 className="font-medium flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-500" />
                            Core Features
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                            <li>• Video Upload & Streaming</li>
                            <li>• User Authentication & Profiles</li>
                            <li>• Subscription System</li>
                            <li>• Comments & Likes</li>
                            <li>• Search & Discovery</li>
                            <li>• Trending Content</li>
                          </ul>
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="font-medium flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-500" />
                            Advanced Features
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                            <li>• Floating Video Player</li>
                            <li>• Light/Dark Theme System</li>
                            <li>• Mobile-Responsive Design</li>
                            <li>• Real-time Notifications</li>
                            <li>• Privacy Controls</li>
                            <li>• Professional Analytics</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Code className="w-5 h-5" />
                        Technology Stack
                      </h3>
                      
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">Next.js 14</Badge>
                        <Badge variant="outline">TypeScript</Badge>
                        <Badge variant="outline">React</Badge>
                        <Badge variant="outline">Tailwind CSS</Badge>
                        <Badge variant="outline">Prisma</Badge>
                        <Badge variant="outline">PostgreSQL</Badge>
                        <Badge variant="outline">shadcn/ui</Badge>
                        <Badge variant="outline">Lucide Icons</Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">
                        Built with modern web technologies for optimal performance, 
                        scalability, and user experience.
                      </p>
                    </div>

                    <Separator />

                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">
                        © 2024 VideoShare by F Developer. All rights reserved.
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Built with passion for the video sharing community.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}