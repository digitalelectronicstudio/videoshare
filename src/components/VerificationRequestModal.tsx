'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Loader2, 
  CheckCircle, 
  Star, 
  Briefcase, 
  Trophy, 
  Users, 
  Video, 
  Eye,
  AlertCircle,
  Crown,
  Target
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

const verificationSchema = z.object({
  requestType: z.enum(['creator', 'official', 'partner']),
  reason: z.string().min(50, 'Please provide at least 50 characters explaining why you want verification'),
  additionalInfo: z.string().optional(),
});

type VerificationFormData = z.infer<typeof verificationSchema>;

interface VerificationRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
}

interface UserStats {
  achievements: number;
  subscribers: number;
  videos: number;
  totalViews: number;
}

interface VerificationRequirements {
  type: string;
  label: string;
  description: string;
  icon: any;
  color: string;
  requirements: {
    achievements: number;
    subscribers: number;
    videos: number;
    totalViews: number;
  };
}

export function VerificationRequestModal({ 
  isOpen, 
  onClose, 
  currentUser 
}: VerificationRequestModalProps): JSX.Element {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [userStats, setUserStats] = useState<UserStats>({
    achievements: 0,
    subscribers: 0,
    videos: 0,
    totalViews: 0
  });
  const [existingRequest, setExistingRequest] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<string>('creator');

  const form = useForm<VerificationFormData>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      requestType: 'creator'
    }
  });

  // Verification requirements for different tiers
  const verificationTypes: VerificationRequirements[] = [
    {
      type: 'creator',
      label: 'Verified Creator',
      description: 'For content creators with consistent engagement',
      icon: Star,
      color: 'text-yellow-600',
      requirements: {
        achievements: 5,
        subscribers: 100,
        videos: 10,
        totalViews: 1000
      }
    },
    {
      type: 'official',
      label: 'Official Account',
      description: 'For brands, organizations, and public figures',
      icon: CheckCircle,
      color: 'text-blue-600',
      requirements: {
        achievements: 3,
        subscribers: 500,
        videos: 5,
        totalViews: 5000
      }
    },
    {
      type: 'partner',
      label: 'Partner Account',
      description: 'For official VideoShare partners and collaborators',
      icon: Briefcase,
      color: 'text-green-600',
      requirements: {
        achievements: 8,
        subscribers: 1000,
        videos: 25,
        totalViews: 10000
      }
    }
  ];

  // Fetch user stats and existing verification request
  useEffect(() => {
    if (isOpen && currentUser) {
      fetchUserStats();
      fetchExistingRequest();
    }
  }, [isOpen, currentUser]);

  const fetchUserStats = async (): Promise<void> => {
    try {
      const [achievementsRes, analyticsRes] = await Promise.all([
        fetch(`/api/achievements?userId=${currentUser.id}`),
        fetch(`/api/analytics?userId=${currentUser.id}`)
      ]);

      if (achievementsRes.ok) {
        const achievementsData = await achievementsRes.json();
        setUserStats(prev => ({ ...prev, achievements: achievementsData.achievements?.length || 0 }));
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setUserStats(prev => ({
          ...prev,
          subscribers: analyticsData.subscribers || 0,
          videos: analyticsData.totalVideos || 0,
          totalViews: analyticsData.totalViews || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchExistingRequest = async (): Promise<void> => {
    try {
      const response = await fetch(`/api/verification?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.request) {
          setExistingRequest(data.request);
        }
      }
    } catch (error) {
      console.error('Error fetching verification request:', error);
    }
  };

  const handleSubmit = async (data: VerificationFormData): Promise<void> => {
    setIsLoading(true);
    
    try {
      const requestData = {
        ...data,
        userId: currentUser.id,
        achievementCount: userStats.achievements,
        subscriberCount: userStats.subscribers,
        videoCount: userStats.videos,
        totalViews: userStats.totalViews
      };

      const response = await fetch('/api/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit verification request');
      }

      const result = await response.json();
      setExistingRequest(result);
      
      toast.success('🎉 Verification Request Submitted!', {
        description: 'Your verification request has been submitted for review. We\'ll notify you of the status soon!'
      });

      form.reset();
      onClose();
    } catch (error: any) {
      toast.error('Failed to submit verification request', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getEligibilityStatus = (requirements: VerificationRequirements['requirements']) => {
    const checks = {
      achievements: userStats.achievements >= requirements.achievements,
      subscribers: userStats.subscribers >= requirements.subscribers,
      videos: userStats.videos >= requirements.videos,
      totalViews: userStats.totalViews >= requirements.totalViews
    };

    const passedCount = Object.values(checks).filter(Boolean).length;
    const totalCount = Object.keys(checks).length;
    const isEligible = passedCount === totalCount;

    return { checks, passedCount, totalCount, isEligible };
  };

  if (existingRequest && existingRequest.status === 'pending') {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              Verification Request Pending
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription className="text-blue-800">
                Your verification request for <strong>{existingRequest.requestType}</strong> status is currently under review.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Request Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Submitted:</span>
                  <span>{new Date(existingRequest.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge variant="outline">{existingRequest.requestType}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Under Review</Badge>
                </div>
              </CardContent>
            </Card>

            <div className="text-center pt-4">
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-600" />
            Request Account Verification
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="requirements" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="requirements">Requirements</TabsTrigger>
            <TabsTrigger value="application">Application</TabsTrigger>
          </TabsList>

          <TabsContent value="requirements" className="space-y-4">
            <div className="space-y-4">
              <Alert>
                <Trophy className="w-4 h-4" />
                <AlertDescription>
                  Choose the verification type that best matches your account. Each type has different requirements.
                </AlertDescription>
              </Alert>

              {verificationTypes.map((type) => {
                const { checks, passedCount, totalCount, isEligible } = getEligibilityStatus(type.requirements);
                const Icon = type.icon;
                
                return (
                  <Card key={type.type} className={`border-2 transition-colors ${
                    selectedType === type.type ? 'border-primary' : 'border-border'
                  }`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className={`flex items-center gap-2 ${type.color}`}>
                          <Icon className="w-5 h-5" />
                          {type.label}
                        </CardTitle>
                        {isEligible ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Eligible
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            {passedCount}/{totalCount} Requirements
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className={`flex items-center gap-2 ${checks.achievements ? 'text-green-600' : 'text-red-600'}`}>
                          <Trophy className="w-4 h-4" />
                          <span>{userStats.achievements}/{type.requirements.achievements} Achievements</span>
                          {checks.achievements && <CheckCircle className="w-3 h-3" />}
                        </div>
                        <div className={`flex items-center gap-2 ${checks.subscribers ? 'text-green-600' : 'text-red-600'}`}>
                          <Users className="w-4 h-4" />
                          <span>{userStats.subscribers}/{type.requirements.subscribers} Subscribers</span>
                          {checks.subscribers && <CheckCircle className="w-3 h-3" />}
                        </div>
                        <div className={`flex items-center gap-2 ${checks.videos ? 'text-green-600' : 'text-red-600'}`}>
                          <Video className="w-4 h-4" />
                          <span>{userStats.videos}/{type.requirements.videos} Videos</span>
                          {checks.videos && <CheckCircle className="w-3 h-3" />}
                        </div>
                        <div className={`flex items-center gap-2 ${checks.totalViews ? 'text-green-600' : 'text-red-600'}`}>
                          <Eye className="w-4 h-4" />
                          <span>{userStats.totalViews}/{type.requirements.totalViews} Views</span>
                          {checks.totalViews && <CheckCircle className="w-3 h-3" />}
                        </div>
                      </div>
                      
                      <Progress value={(passedCount / totalCount) * 100} className="w-full" />
                      
                      <Button
                        variant={selectedType === type.type ? "default" : "outline"}
                        className="w-full"
                        disabled={!isEligible}
                        onClick={() => setSelectedType(type.type)}
                      >
                        {selectedType === type.type ? 'Selected' : isEligible ? 'Select This Type' : 'Requirements Not Met'}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="application" className="space-y-4">
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="requestType">Verification Type</Label>
                <select
                  {...form.register('requestType')}
                  className="w-full p-2 border border-input rounded-md bg-background"
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    form.setValue('requestType', e.target.value as any);
                  }}
                >
                  {verificationTypes.map((type) => (
                    <option key={type.type} value={type.type}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">
                  Why do you want to be verified? <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="reason"
                  placeholder="Please explain why you should be verified (minimum 50 characters)..."
                  className="min-h-24"
                  {...form.register('reason')}
                />
                {form.formState.errors.reason && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.reason.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Additional Information</Label>
                <Textarea
                  id="additionalInfo"
                  placeholder="Any additional information that might help your application..."
                  className="min-h-20"
                  {...form.register('additionalInfo')}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}