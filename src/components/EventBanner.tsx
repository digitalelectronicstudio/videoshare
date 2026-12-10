'use client';

import React, { useEffect, useState } from 'react';
import { X, Calendar, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  link?: string | null;
  startDate: string;
  endDate?: string | null;
  priority: number;
}

export default function EventBanner(): React.ReactElement {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchEvents();
    
    // Listen for event updates from admin panel
    const handleEventsUpdated = (): void => {
      console.log('[EventBanner] Refreshing events due to admin update');
      fetchEvents();
    };
    
    window.addEventListener('eventsUpdated', handleEventsUpdated);
    
    return () => {
      window.removeEventListener('eventsUpdated', handleEventsUpdated);
    };
  }, []);

  const fetchEvents = async (): Promise<void> => {
    try {
      console.log('[EventBanner] 🔄 Fetching events from API...');
      const response = await fetch('/api/events?_=' + Date.now()); // Cache buster
      const data = await response.json();
      
      console.log('[EventBanner] ✅ API Response:', { 
        success: data.success, 
        count: data.count || data.events?.length || 0,
        error: data.error,
        eventsArray: data.events
      });
      
      if (!data.success) {
        console.error('[EventBanner] ❌ API returned error:', data.error);
        if (data.error && data.error.includes('table')) {
          console.error('[EventBanner] 💡 Database table not found. Event feature needs database migration.');
        }
        setEvents([]);
        setIsVisible(false);
        return;
      }
      
      if (data.events && Array.isArray(data.events) && data.events.length > 0) {
        console.log('[EventBanner] 🎉 Displaying', data.events.length, 'event(s)');
        console.log('[EventBanner] 📋 Events array:', data.events.map((e: Event) => ({
          id: e.id,
          title: e.title,
          isActive: e.startDate,
          startDate: e.startDate
        })));
        setEvents(data.events);
        setCurrentIndex(0); // Reset to first event
        setIsVisible(true);
      } else {
        console.log('[EventBanner] ℹ️ No active events to display (count:', data.count, ')');
        setEvents([]);
        setIsVisible(false);
      }
    } catch (error) {
      console.error('[EventBanner] ❌ Error fetching events:', error);
      setEvents([]);
      setIsVisible(false);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = (): void => {
    setIsVisible(false);
  };

  const handleNext = (): void => {
    setCurrentIndex((prev: number) => (prev + 1) % events.length);
  };

  const handlePrev = (): void => {
    setCurrentIndex((prev: number) => (prev - 1 + events.length) % events.length);
  };

  const handleEventClick = (): void => {
    const currentEvent = events[currentIndex];
    if (currentEvent?.link) {
      window.open(currentEvent.link, '_blank');
    }
  };

  if (loading || !isVisible || events.length === 0) {
    return <></>;
  }

  const currentEvent = events[currentIndex];

  return (
    <Card className="relative overflow-hidden border-2 mb-6 group hover:shadow-xl transition-all duration-300">
      {/* Background gradient based on theme */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-cyan-500/10 dark:from-purple-500/20 dark:via-pink-500/20 dark:to-cyan-500/20" />
      
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 z-10 hover:bg-black/20 dark:hover:bg-white/20"
        onClick={handleClose}
      >
        <X className="h-4 w-4" />
      </Button>

      {/* Navigation arrows (if multiple events) */}
      {events.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/20 dark:hover:bg-white/20"
            onClick={handlePrev}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-12 top-1/2 -translate-y-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/20 dark:hover:bg-white/20"
            onClick={handleNext}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </>
      )}

      <div 
        className={`relative flex flex-col md:flex-row items-center gap-4 p-6 ${
          currentEvent?.link ? 'cursor-pointer' : ''
        }`}
        onClick={currentEvent?.link ? handleEventClick : undefined}
      >
        {/* Event image */}
        {currentEvent?.imageUrl && (
          <div className="w-full md:w-48 h-32 flex-shrink-0 rounded-lg overflow-hidden">
            <img
              src={currentEvent.imageUrl}
              alt={currentEvent.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        )}

        {/* Event content */}
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <Calendar className="h-5 w-5 text-purple-500" />
            <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
              {currentEvent?.title}
            </h3>
            {currentEvent?.link && (
              <ExternalLink className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            )}
          </div>
          
          <p className="text-gray-700 dark:text-gray-300 mb-2">
            {currentEvent?.description}
          </p>

          {/* Event dates */}
          <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span>
              Starts: {new Date(currentEvent?.startDate || '').toLocaleDateString()}
            </span>
            {currentEvent?.endDate && (
              <span>
                Ends: {new Date(currentEvent.endDate).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Event counter */}
          {events.length > 1 && (
            <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Event {currentIndex + 1} of {events.length}
            </div>
          )}
        </div>

        {/* Interactive indicators */}
        {events.length > 1 && (
          <div className="flex gap-2 absolute bottom-2 left-1/2 -translate-x-1/2">
            {events.map((_, index: number) => (
              <button
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-purple-500 w-6'
                    : 'bg-gray-300 dark:bg-gray-600'
                }`}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
