'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { UserPlus, UserMinus, Loader2 } from 'lucide-react';

interface SubscriptionButtonProps {
  userId: string;
  currentUserId: string | null;
  isSubscribed: boolean;
  subscriberCount: number;
  onSubscriptionChange: (isSubscribed: boolean) => void;
}

export function SubscriptionButton({
  userId,
  currentUserId,
  isSubscribed,
  subscriberCount,
  onSubscriptionChange,
}: SubscriptionButtonProps): JSX.Element {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [localIsSubscribed, setLocalIsSubscribed] = useState<boolean>(isSubscribed);
  const [localSubscriberCount, setLocalSubscriberCount] = useState<number>(subscriberCount);

  const handleSubscriptionToggle = async (): Promise<void> => {
    if (!currentUserId || currentUserId === userId) return;

    setIsLoading(true);

    try {
      if (localIsSubscribed) {
        // Unsubscribe
        const response = await fetch(
          `/api/subscriptions?subscriberId=${currentUserId}&userId=${userId}`,
          { method: 'DELETE' }
        );

        if (!response.ok) {
          throw new Error('Failed to unsubscribe');
        }

        setLocalIsSubscribed(false);
        setLocalSubscriberCount(prev => prev - 1);
        onSubscriptionChange(false);
      } else {
        // Subscribe
        const response = await fetch('/api/subscriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscriberId: currentUserId,
            userId,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to subscribe');
        }

        setLocalIsSubscribed(true);
        setLocalSubscriberCount(prev => prev + 1);
        onSubscriptionChange(true);
      }
    } catch (error: any) {
      console.error('Subscription error:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show button if user is not logged in or it's their own profile
  if (!currentUserId || currentUserId === userId) {
    return (
      <div className="text-sm text-gray-600">
        {localSubscriberCount} {localSubscriberCount === 1 ? 'subscriber' : 'subscribers'}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Button
        onClick={handleSubscriptionToggle}
        disabled={isLoading}
        variant={localIsSubscribed ? 'outline' : 'default'}
        size="sm"
        className={
          localIsSubscribed
            ? 'border-red-300 text-red-600 hover:bg-red-50'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : localIsSubscribed ? (
          <>
            <UserMinus className="w-4 h-4 mr-2" />
            Unsubscribe
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4 mr-2" />
            Subscribe
          </>
        )}
      </Button>

      <div className="text-sm text-gray-600">
        {localSubscriberCount} {localSubscriberCount === 1 ? 'subscriber' : 'subscribers'}
      </div>
    </div>
  );
}