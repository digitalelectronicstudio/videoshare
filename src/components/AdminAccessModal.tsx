'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, AlertCircle, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface AdminAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ADMIN_PASSWORD = '26032011';

export function AdminAccessModal({ isOpen, onClose }: AdminAccessModalProps): JSX.Element {
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate a slight delay for security appearance
    await new Promise(resolve => setTimeout(resolve, 500));

    if (password === ADMIN_PASSWORD) {
      toast.success('🔓 Admin access granted', {
        description: 'Redirecting to event management...',
      });
      
      // Store admin session
      sessionStorage.setItem('admin_authenticated', 'true');
      sessionStorage.setItem('admin_timestamp', Date.now().toString());
      
      // Close modal and navigate
      onClose();
      setPassword('');
      
      // Navigate to admin panel
      setTimeout(() => {
        router.push('/admin/events');
      }, 500);
    } else {
      setError('Invalid password. Access denied.');
      toast.error('❌ Access Denied', {
        description: 'Invalid password. Please try again.',
      });
      setPassword('');
    }

    setIsLoading(false);
  };

  const handleClose = (): void => {
    setPassword('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-[2px]">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-background">
              <Shield className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Admin Access Required
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Enter the admin password to access the event management panel.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="admin-password" className="text-sm font-medium">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="admin-password"
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="pl-10"
                disabled={isLoading}
                autoFocus
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !password}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Verifying...
                </div>
              ) : (
                'Access Admin Panel'
              )}
            </Button>
          </div>
        </form>

        <div className="mt-4 rounded-lg border border-dashed border-purple-500/30 bg-purple-500/5 p-3">
          <p className="text-xs text-center text-muted-foreground">
            🔒 Secure Admin Access • Password Protected
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
