'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Lock, Plus, Edit, Trash2, Calendar, Image, Link as LinkIcon, Eye, EyeOff } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  link?: string | null;
  startDate: string;
  endDate?: string | null;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminEventsPage(): React.ReactElement {
  const [password, setPassword] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    link: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    priority: 0,
    isActive: true
  });

  useEffect(() => {
    // Check if already authenticated via session storage
    const storedAuth = sessionStorage.getItem('adminAuthenticated');
    const storedPassword = sessionStorage.getItem('adminPassword');
    if (storedAuth === 'true' && storedPassword) {
      setPassword(storedPassword);
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchEvents();
    }
  }, [isAuthenticated]);

  const handleLogin = (): void => {
    if (password === '26032011') {
      setIsAuthenticated(true);
      sessionStorage.setItem('adminAuthenticated', 'true');
      sessionStorage.setItem('adminPassword', password);
      toast.success('Access granted!');
    } else {
      toast.error('Invalid password');
    }
  };

  const fetchEvents = async (): Promise<void> => {
    try {
      // Fetch ALL events (including inactive and expired) for admin
      const response = await fetch(`/api/events?admin=true&password=${encodeURIComponent(password)}`);
      const data = await response.json();
      
      if (data.success) {
        console.log('[Admin] ✅ Fetched', data.events.length, 'event(s) for admin panel');
        setEvents(data.events || []);
      } else {
        console.error('[Admin] Failed to fetch events:', data.error);
        toast.error(data.error || 'Failed to fetch events');
      }
    } catch (error) {
      console.error('[Admin] Error fetching events:', error);
      toast.error('Failed to fetch events');
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = '/api/events';
      const method = editingEvent ? 'PUT' : 'POST';
      
      const payload = {
        password,
        ...formData,
        ...(editingEvent && { id: editingEvent.id })
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        console.log('[Admin] ✅ Event saved successfully:', data.event);
        toast.success(editingEvent ? '✅ Event updated successfully!' : '✅ Event created successfully!');
        
        // Notify EventBanner to refresh BEFORE fetching admin list
        console.log('[Admin] 📢 Dispatching eventsUpdated event to homepage...');
        window.dispatchEvent(new CustomEvent('eventsUpdated'));
        
        await fetchEvents(); // Refresh admin event list
        resetForm();
      } else {
        console.error('[Admin] Failed to save event:', data.error);
        toast.error(data.error || 'Failed to save event');
      }
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error('Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId: string): Promise<void> => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`/api/events?id=${eventId}&password=${password}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        console.log('[Admin] ✅ Event deleted successfully');
        toast.success('✅ Event deleted successfully!');
        
        // Notify EventBanner to refresh
        console.log('[Admin] 📢 Dispatching eventsUpdated event to homepage...');
        window.dispatchEvent(new CustomEvent('eventsUpdated'));
        
        await fetchEvents();
      } else {
        console.error('[Admin] Failed to delete event:', data.error);
        toast.error(data.error || 'Failed to delete event');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  const handleEdit = (event: Event): void => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      imageUrl: event.imageUrl || '',
      link: event.link || '',
      startDate: new Date(event.startDate).toISOString().split('T')[0],
      endDate: event.endDate ? new Date(event.endDate).toISOString().split('T')[0] : '',
      priority: event.priority,
      isActive: event.isActive
    });
  };

  const resetForm = (): void => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      link: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      priority: 0,
      isActive: true
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Admin Access Required</CardTitle>
            <CardDescription>
              Enter the admin password to manage events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                    onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleLogin()}
                    placeholder="Enter admin password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button onClick={handleLogin} className="w-full">
                Access Admin Panel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent mb-2">
          Event Management
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Create and manage platform events
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {editingEvent ? <Edit className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </CardTitle>
            <CardDescription>
              {editingEvent ? 'Update event details' : 'Add a new event to the platform'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Summer Sale 2024"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Join us for an amazing summer sale with up to 50% off!"
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl" className="flex items-center gap-2">
                  <Image className="h-4 w-4" />
                  Image URL
                </Label>
                <Input
                  id="imageUrl"
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  placeholder="https://example.com/event-image.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="link" className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Event Link
                </Label>
                <Input
                  id="link"
                  type="url"
                  value={formData.link}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setFormData({ ...formData, link: e.target.value })
                  }
                  placeholder="https://example.com/event-page"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Start Date
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority (higher = shown first)</Label>
                <Input
                  id="priority"
                  type="number"
                  value={formData.priority}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })
                  }
                  min="0"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked: boolean) => 
                    setFormData({ ...formData, isActive: checked })
                  }
                />
                <Label htmlFor="isActive">Active</Label>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
                </Button>
                {editingEvent && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Events List */}
        <Card>
          <CardHeader>
            <CardTitle>All Events ({events.length})</CardTitle>
            <CardDescription>
              Manage existing events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {events.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No events yet. Create your first event!
                </div>
              ) : (
                events.map((event: Event) => (
                  <Card key={event.id} className="relative">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{event.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                            {event.description}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(event)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(event.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`text-xs px-2 py-1 rounded ${
                          event.isActive 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        }`}>
                          {event.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                          Priority: {event.priority}
                        </span>
                        {event.imageUrl && (
                          <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            Has Image
                          </span>
                        )}
                        {event.link && (
                          <span className="text-xs px-2 py-1 rounded bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300">
                            Has Link
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {new Date(event.startDate).toLocaleDateString()}
                        {event.endDate && ` - ${new Date(event.endDate).toLocaleDateString()}`}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
