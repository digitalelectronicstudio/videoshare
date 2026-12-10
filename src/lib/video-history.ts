export interface VideoHistoryItem {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  viewedAt: Date;
  user: {
    displayName: string;
    username: string;
    avatar?: string;
  };
}

const HISTORY_KEY = 'video-watch-history';
const MAX_HISTORY_ITEMS = 20;

export function addToVideoHistory(video: Omit<VideoHistoryItem, 'viewedAt'>): void {
  try {
    const history = getVideoHistory();
    
    // Remove any existing entry for this video
    const filteredHistory = history.filter(item => item.id !== video.id);
    
    // Add new entry at the beginning
    const newHistory: VideoHistoryItem[] = [
      { ...video, viewedAt: new Date() },
      ...filteredHistory
    ].slice(0, MAX_HISTORY_ITEMS);
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    
    // Dispatch custom event to notify listeners
    window.dispatchEvent(new CustomEvent('videoHistoryUpdated', { 
      detail: newHistory 
    }));
  } catch (error) {
    console.error('Failed to add video to history:', error);
  }
}

export function getVideoHistory(): VideoHistoryItem[] {
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    if (!historyJson) return [];
    
    const history = JSON.parse(historyJson) as VideoHistoryItem[];
    
    // Convert date strings back to Date objects
    return history.map(item => ({
      ...item,
      viewedAt: new Date(item.viewedAt)
    }));
  } catch (error) {
    console.error('Failed to get video history:', error);
    return [];
  }
}

export function clearVideoHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new CustomEvent('videoHistoryUpdated', { 
      detail: [] 
    }));
  } catch (error) {
    console.error('Failed to clear video history:', error);
  }
}

export function removeFromVideoHistory(videoId: string): void {
  try {
    const history = getVideoHistory();
    const newHistory = history.filter(item => item.id !== videoId);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    
    window.dispatchEvent(new CustomEvent('videoHistoryUpdated', { 
      detail: newHistory 
    }));
  } catch (error) {
    console.error('Failed to remove video from history:', error);
  }
}
